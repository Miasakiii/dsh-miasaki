// @miasaki/dsh-dual-model — Host half.
//
// 会话级「主模型 + 辅助模型」：只要其中一个支持图片，就可以上传图片。
//
// 本插件做三件事：
//   1. 提供可选服务 `dualModelVisionRoute` —— DSH 本体补丁（patches/dsh-api-session-controller/）
//      通过它把「带图消息的准入判定」委托给本插件。未装插件时该服务不存在，
//      本体走原生分支，**零退化**。
//   2. 会话级手动切换（2026-11-15 方案 B）：`/dual-model/api/switch` 调官方
//      `agent.model.select()` 把本会话切到辅助模型或切回主模型。
//      **不再**监听 `agent/request` 改路由 —— DSH 0.2.2 对该事件的返回值有硬校验
//      （provider/model 必须与步骤固定的 selection 一致，否则抛错）。
//   3. 为右下角控件提供 `/dual-model/api/*` JSON 路由（能力目录 + 配置读写 + 切换）。
//
// 为什么放弃「自动按图路由」（0.2.1 时代的实现）：
//   0.2.2 的步骤模型在 `prepareStep` 开头就固定（`model.current()`），在 `agent/pre-step`
//   里 select 只影响下一步；而 `session` 级提前 select 会让每次切换都追加一条用户可见的
//   `[model changed: …]` 提示并击穿 KV 缓存。会话级手动切换是零噪声、可持续的方案。
//
// 设计文档：design/2026-09-10-dual-model-design.md、design/CHANGELOG.md 2026-11-15 条

import { homedir } from 'node:os'
import { join } from 'node:path'
import { normalizeRoute } from './lib/routing.js'
import { decideAdmission } from './lib/admission.js'
import { createCapabilityIndex, resolveRouteCapability } from './lib/capability.js'
import { DualModelStore, DEFAULT_CONFIG } from './lib/store.js'
import { watchSettingsInvalidation } from './lib/invalidation.js'

export const name = 'dual-model'
export const inject = ['webServer']

/** 补丁读取的服务名 —— 与 patches/dsh-api-session-controller/patch.mjs 共用的契约。 */
const SERVICE_KEY = 'dualModelVisionRoute'
const API_PREFIX = '/dual-model/api'
const MAX_BODY_BYTES = 64 * 1024

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

function sendJson(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

async function readJson(req) {
  const chunks = []
  let length = 0
  for await (const chunk of req) {
    length += chunk.length
    if (length > MAX_BODY_BYTES) throw new Error('request body too large')
    chunks.push(chunk)
  }
  if (length === 0) return {}
  const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('body must be a JSON object')
  return parsed
}

// ---------------------------------------------------------------------------
// 浏览器信任围栏（2026-10-20，ff54a）
// ---------------------------------------------------------------------------
//
// `/dual-model/api/*` 是 webServer 上自注册的 prefix 路由，**不经过**内核 `/api`
// 的准入链。此前唯一门禁是 `fenceOk()`（回环 Host + Origin 全权相等），因此任意
// 本机进程伪造 `Host: 127.0.0.1:<port>` 且不带 Origin 即可静默改本插件配置。
// 现在照 `dsh-miasaki-free-model/lib/trust.js` 的范式改成两层：
//
//   ① composition 挂了 `connection` 服务时，用它给出的准入判定
//      （`requestRejection`，与内核 `/api` 同级：信任围栏 + 浏览器鉴权 cookie）；
//      **必须逐请求读取** —— 该服务可能比本插件晚 provide，apply 期快照会让围栏
//      在整轮进程里永久退化成第 ② 层。
//   ② 没有该服务时，用结构化复刻：只允许回环 Host、拒绝跨站 fetch、
//      Origin/Referer 存在时 hostname 必须与 Host 相同，且 **Origin 显式带端口时
//      必须等于 Host 端口**（SPEC §2 端口判据；Host 无端口时按 Origin 的 scheme
//      取默认 80/443；Origin 不带端口 = 部分 Chromium 会剥掉非默认回环端口，
//      沿用 hostname 判定，避免误拒）。
//
// 两层都是纵深防御而非鉴权本身：真正的鉴权由 connection 服务的 cookie 完成。

/** 同机浏览器可以合法使用的 Host 名（去端口后比较；IPv6 保留方括号，与 URL.hostname 同形）。 */
const TRUSTED_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])

/**
 * 取 Host / Origin / Referer 的 hostname、端口与 scheme。
 * Host 头不带 scheme，Origin/Referer 带；补一个再解析，两种形状共用一条路径。
 * @param {string} value - 原始头值。
 * @returns {{hostname: string, port: string, protocol: string} | null} 解析不出返回 null。
 */
function authorityOf(value) {
  if (typeof value !== 'string' || value.trim() === '') return null
  const raw = value.trim()
  try {
    const url = new URL(raw.includes('://') ? raw : `http://${raw}`)
    return { hostname: url.hostname.toLowerCase(), port: url.port, protocol: url.protocol }
  } catch {
    return null
  }
}

/**
 * 结构化围栏：不依赖任何服务，只看请求头。导出是为了单测能直接打它。
 * @param {object} headers - 请求头（`req.headers`）。
 * @returns {{ok: true} | {ok: false, status: number, error: string}} 判定结果。
 */
export function structuralFence(headers) {
  const host = authorityOf(headers?.host)
  if (host === null || !TRUSTED_HOSTNAMES.has(host.hostname)) {
    return { ok: false, status: 403, error: '不被信任的 Host' }
  }
  if (String(headers['sec-fetch-site'] ?? '').toLowerCase() === 'cross-site') {
    return { ok: false, status: 403, error: '跨站请求被拒绝' }
  }
  for (const name of ['origin', 'referer']) {
    const raw = headers[name]
    if (typeof raw !== 'string' || raw.trim() === '') continue
    const source = authorityOf(raw)
    // `Origin: null`（opaque origin）解析出的 hostname 不会命中，同样被拒。
    if (source === null || source.hostname !== host.hostname) {
      return { ok: false, status: 403, error: '跨站来源被拒绝' }
    }
    if (name === 'origin' && source.port !== '') {
      const hostPort = host.port === '' ? (source.protocol === 'https:' ? '443' : '80') : host.port
      if (source.port !== hostPort) return { ok: false, status: 403, error: '跨端口来源被拒绝' }
    }
  }
  return { ok: true }
}

/**
 * 判定一个请求是否放行：`connection` 在场时以它的判定为准，缺席时退回结构围栏。
 * @param {object} headers - 请求头（`req.headers`）。
 * @param {object | undefined} connection - **当次** `ctx.get('connection')` 的结果。
 * @returns {{ok: true} | {ok: false, status: number, error: string}} 判定结果。
 */
export function trustFence(headers, connection) {
  if (connection !== undefined && connection !== null && typeof connection.requestRejection === 'function') {
    try {
      const rejection = connection.requestRejection({ headers })
      if (rejection === 401) return { ok: false, status: 401, error: '未通过浏览器鉴权' }
      if (rejection === 403) return { ok: false, status: 403, error: '请求来源不被信任' }
      if (rejection === undefined) return { ok: true }
    } catch {
      // connection 抛错属 composition 缺陷：退回结构层，而不是让每个请求 500。
    }
  }
  return structuralFence(headers)
}

// ---------------------------------------------------------------------------
// Plugin
// ---------------------------------------------------------------------------

/**
 * @param {object} ctx - 插件上下文。
 * @param {object} [config] - cordis.patch.yml 提供的配置。
 */
export async function apply(ctx, config) {
  const configuredDir = typeof config?.dataDir === 'string' && config.dataDir !== '' ? config.dataDir : undefined
  const dataDir = configuredDir ?? join(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'miasaki-dual-model')
  const store = new DualModelStore(dataDir)

  // 配置在内存里保持一份最新值；磁盘读取失败一律回退默认（不阻断装载）。
  let state = { ...DEFAULT_CONFIG }
  try {
    state = await store.load()
  } catch {
    state = { ...DEFAULT_CONFIG }
  }

  const capability = createCapabilityIndex(ctx)

  // ---- 1. 可选服务：本体补丁的准入委托目标 ----------------------------------
  /**
   * 本会话当前是否「已经在使用辅助模型」。
   *
   * 方案 B（2026-11-15）：准入只在当前实际模型 = 辅助模型时接管 —— 用户先点
   * 「用辅助模型」（POST /dual-model/api/switch），再发图，图片才被放行；若仍用
   * 主模型，本服务返回 undefined，本体走原生准入给出**可见的**拒绝
   * （Model "X" does not support image input），而不是放行一张没人处理的图。
   */
  function currentRouteOf(agent) {
    try {
      const current = agent?.model?.current?.()
      if (current === undefined || current === null) return undefined
      return { provider: String(current.provider), model: String(current.model) }
    } catch {
      return undefined
    }
  }

  ctx.effect(() => ctx.provide(SERVICE_KEY, {
    /**
     * 本会话当前的「图片执行路由」。
     *
     * @param {object} agent - 请求准入的 agent。
     * @returns {{provider: string, model: string} | undefined} 接管时返回路由；
     *   不接管（未启用 / 未配置 / 当前不在辅助模型）返回 undefined，本体走原生准入分支。
     */
    for(agent) {
      const assist = normalizeRoute({ provider: state.assistProvider, model: state.assistModel })
      const current = currentRouteOf(agent)
      const onAssist = assist !== undefined && current !== undefined
        && current.provider === assist.provider && current.model === assist.model
      return decideAdmission({
        enabled: state.enabled,
        assist: { provider: state.assistProvider, model: state.assistModel },
        channelReady: onAssist,
      })
    },
  }), 'dual-model: vision route service')

  // ---- 2. 会话查询（不再逐 agent 挂监听） ------------------------------------
  // 方案 B：不再有 pre-step / request 监听与 imageContext；只在 /switch 时对目标
  // agent 调一次 model.select()。findAgent() 需要这个服务句柄。
  const agents = ctx.get('agents')

  // ---- 3. 能力目录缓存失效 --------------------------------------------------
  ctx.effect(() => ctx.on('llm/adapters-updated', () => capability.invalidate()), 'dual-model: adapters invalidation')
  // 设置变更：新旧事件双轨监听（0.1.5/0.1.6 的 settings/updated 与 0.1.7+ 的
  // settings/document-updated），理由与实测依据见 lib/invalidation.js。
  ctx.effect(() => watchSettingsInvalidation(ctx, () => capability.invalidate()), 'dual-model: settings invalidation')

  // ---- 4. 右下角控件的 JSON 路由 --------------------------------------------
  /** 该会话上一次请求实际使用的路由（主模型）。 */
  function readPrimaryRoute(agent) {
    if (agent !== undefined && agent !== null) {
      try {
        const header = agent.session?.requestHeader?.()
        const cfg = header?.config
        if (cfg !== undefined && cfg !== null && cfg.provider && cfg.model) {
          return { provider: String(cfg.provider), model: String(cfg.model) }
        }
      } catch {
        /* 回退到主机默认 */
      }
    }
    const fallback = ctx.get('agentDefaultModel')
    if (fallback !== undefined) {
      try {
        const selection = fallback.currentSelection()
        return { provider: String(selection.provider), model: String(selection.model) }
      } catch {
        /* noop */
      }
    }
    return undefined
  }

  function findAgent(sessionId) {
    if (sessionId === '' || agents === undefined) return undefined
    try {
      const direct = typeof agents.get === 'function' ? agents.get(sessionId) : undefined
      if (direct !== undefined && direct !== null) return direct
      for (const agent of agents.list()) if (String(agent.id) === sessionId) return agent
    } catch {
      /* noop */
    }
    return undefined
  }

  function readImageLimits() {
    const attachments = ctx.get('attachments')
    if (attachments === undefined) return null
    try {
      const limits = attachments.imageLimits
      if (limits === null || limits === undefined) return null
      const mediaTypes = Array.isArray(limits.mediaTypes) ? limits.mediaTypes.map(String) : []
      return {
        maxImagesPerMessage: Number(limits.maxImagesPerMessage),
        maxImageBytes: Number(limits.maxImageBytes),
        mediaTypes,
      }
    } catch {
      return null
    }
  }

  /** 组装控件的完整视图：配置 + 双方能力 + 视觉候选 + 当前会话路由 + 图片归属结论。 */
  async function buildState(sessionId) {
    const assist = normalizeRoute({ provider: state.assistProvider, model: state.assistModel })
    const agent = findAgent(sessionId)
    const primary = readPrimaryRoute(agent)
    const current = currentRouteOf(agent)
    const onAssist = assist !== undefined && current !== undefined
      && current.provider === assist.provider && current.model === assist.model

    const [assistCap, primaryCap, catalog] = await Promise.all([
      assist === undefined ? Promise.resolve(undefined) : resolveRouteCapability(ctx, assist.provider, assist.model),
      primary === undefined ? Promise.resolve(undefined) : resolveRouteCapability(ctx, primary.provider, primary.model),
      capability.snapshot().catch(() => ({ providers: [], models: [] })),
    ])

    const primaryVision = primaryCap !== undefined && primaryCap.vision === true
    const assistVision = assistCap !== undefined && assistCap.vision === true

    return {
      enabled: state.enabled,
      assist: { provider: state.assistProvider, model: state.assistModel },
      primary: primary ?? null,
      // 本会话当前实际路由（方案 B 的切换状态），以及「是否已在辅助模型上」。
      current: current ?? null,
      onAssist,
      // 能否切换：会话在运行 + 双模型启用 + 辅助模型已配置 + 主模型路由已知。
      canSwitch: agent !== undefined && state.enabled === true && assist !== undefined && primary !== undefined,
      primaryVision,
      assistVision,
      assistName: assistCap?.name ?? null,
      // 图片归属结论：控件据此给出"图片将由 X 处理"或"两个模型都不支持图片"。
      imageOwner: primaryVision ? 'primary' : (assistVision ? 'assist' : 'none'),
      visionModels: catalog.models.filter(model => model.vision === true),
      providers: catalog.providers,
      imageLimits: readImageLimits(),
    }
  }

  async function api(req, res) {
    // 逐请求读取 connection：该服务可能比本插件晚 provide，apply 期快照会让围栏
    // 永久退化成结构层（见本文件「浏览器信任围栏」段）。
    const fence = trustFence(req.headers, ctx.get('connection'))
    if (!fence.ok) {
      sendJson(res, fence.status, { error: fence.error })
      return
    }
    const url = new URL(req.url ?? '/', 'http://localhost')
    const route = url.pathname.slice(API_PREFIX.length)

    if (route === '/state' && (req.method === 'GET' || req.method === undefined)) {
      sendJson(res, 200, await buildState(url.searchParams.get('sessionId') ?? ''))
      return
    }

    // 方案 B：会话级手动切换。target = 'assist' 切到辅助模型，其他值切回主模型。
    if (route === '/switch' && req.method === 'POST') {
      let body
      try {
        body = await readJson(req)
      } catch (error) {
        sendJson(res, 400, { error: error instanceof Error ? error.message : 'invalid body' })
        return
      }
      const sessionId = typeof body?.sessionId === 'string' ? body.sessionId : ''
      const target = typeof body?.target === 'string' ? body.target : ''
      const agent = findAgent(sessionId)
      if (agent === undefined || agent === null) {
        sendJson(res, 422, { error: '会话未在运行（或不存在），无法切换模型' })
        return
      }
      let model
      try {
        model = agent.model
      } catch {
        model = undefined
      }
      if (model === undefined || model === null || typeof model.select !== 'function') {
        sendJson(res, 503, { error: '当前会话没有可用的模型选择接口（agent.model 缺失）' })
        return
      }
      const assist = normalizeRoute({ provider: state.assistProvider, model: state.assistModel })
      const selection = target === 'assist' ? assist : readPrimaryRoute(agent)
      if (selection === undefined) {
        sendJson(res, 422, { error: target === 'assist' ? '辅助模型未配置' : '主模型路由未知' })
        return
      }
      try {
        model.select({ provider: selection.provider, model: selection.model })
      } catch (error) {
        sendJson(res, 500, { error: error instanceof Error ? error.message : 'select failed' })
        return
      }
      sendJson(res, 200, await buildState(sessionId))
      return
    }

    if (route === '/settings' && req.method === 'POST') {
      let patch
      try {
        patch = await readJson(req)
      } catch (error) {
        sendJson(res, 400, { error: error instanceof Error ? error.message : 'invalid body' })
        return
      }
      const next = { ...state }
      if (patch.enabled !== undefined) next.enabled = patch.enabled === true
      if (typeof patch.assistProvider === 'string') next.assistProvider = patch.assistProvider.trim()
      if (typeof patch.assistModel === 'string') next.assistModel = patch.assistModel.trim()
      try {
        state = await store.save(next)
      } catch (error) {
        sendJson(res, 500, { error: error instanceof Error ? error.message : 'persist failed' })
        return
      }
      sendJson(res, 200, await buildState(url.searchParams.get('sessionId') ?? ''))
      return
    }

    sendJson(res, 404, { error: 'not found' })
  }

  ctx.effect(() => ctx.webServer.register({ kind: 'prefix', path: API_PREFIX, handler: api }), 'dual-model: api')
}
