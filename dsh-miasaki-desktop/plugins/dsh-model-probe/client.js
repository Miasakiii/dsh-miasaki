// dsh-model-probe — Client half.
//
// 在官方「模型」设置页的**底部扩展区**（`settings.models.footer`）注册一块
// 「连通性测试」区域：列出本机可测的 provider/model（来自 host 的
// `/model-probe-api/models`），每行可单独「测试」，也可「全部测试」。测试走 host 的
// 两段式探测（`/model-probe-api/probe`：零消耗握手判鉴权 + 1-token 生成确认），
// 结果按六分类 + 若干明确失败码展示。
//
// 为什么用 footer 槽而不是单开一栏设置页（2026-11-15 用户点名后调整）：
//   2026-11-15 第二段首次实现时我把它做成独立 `settings.section` 页（理由是不改官方文件、
//   免疫 DSH 升级），但漏查了官方插槽：0.2.2 的「模型」页本就暴露
//   `settings.models.footer`（provider 行与添加控件之后的扩展区，`replaceRisk: none`）——
//   把测试入口放回「模型」页内更符合直觉，且同样**不触碰官方文件**。
//   不用 `settings.models.provider-card`（逐卡片槽）：该槽 occupant 出错会影响卡片渲染
//   （本仓 free-model 线有整树白屏前车之鉴），且它会 dispatch 到「添加草稿卡」，语义不对应。
//
// 形态纪律（与 appearance / dual-model 两条线一致）：
//   - client bundle 由 `window.__ModuleLoader__.load` 装载：**没有** `host.call`，
//     通信走同源 JSON 路由（`/model-probe-api/*`，host 侧已有信任围栏）；
//   - 只 `require('react')` 与官方 seed 模块 `@deepseek-ai/dsh-client-ui-primitives`；
//   - 控件用官方 Button，排版照官方设置页规格（组标题 16/24/500、行 0.5px 分隔线 +
//     16px 行距、说明 12/18）；自有样式走 `.mp-*` 前缀，不依赖官方哈希类名。
window.__ModuleLoader__.load({
  id: 'dsh-model-probe',
  factory: (require) => {
    const module = { exports: {} }
    const react = require('react')
    const primitives = require('@deepseek-ai/dsh-client-ui-primitives')
    const { Button } = primitives

    const MODELS_API = '/model-probe-api/models'
    const PROBE_API = '/model-probe-api/probe'
    const BOOT_FLAG = '__DSH_MODEL_PROBE_BOOTED__'

    // ---------------------------------------------------------------------
    // 样式：对齐官方设置页（0.5px 分隔线 + 16px 行距、14/22 标题、12/18 说明），
    // 配色只走 --dsw-* 令牌（皮肤/明暗自动解析）。
    // 区域位于官方「模型」页底部，宽度由官方页决定 —— 这里只给上边距与自有排版。
    // ---------------------------------------------------------------------
    const PANEL_CSS = [
      '.mp-section{margin-top:16px;color:var(--dsw-alias-label-primary);flex-direction:column;display:flex}',
      '.mp-title{margin:0 0 4px;font-size:16px;font-weight:500;line-height:24px}',
      '.mp-intro{color:var(--dsw-alias-label-tertiary);margin:0 0 12px;font-size:12px;line-height:18px}',
      '.mp-toolbar{display:flex;align-items:center;gap:8px;margin:0 0 8px}',
      '.mp-count{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}',
      '.mp-group{margin:0 0 16px}',
      '.mp-groupTitle{margin:0;padding:8px 0;font-size:16px;font-weight:500;line-height:24px}',
      '.mp-row{display:flex;align-items:center;gap:8px;min-height:40px;padding:8px 0;border-top:.5px solid var(--dsw-alias-border-l2)}',
      '.mp-rowName{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}',
      '.mp-model{color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.mp-modelId{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.mp-badge{flex:none;font-size:11px;line-height:16px;padding:1px 6px;border-radius:999px;white-space:nowrap;border:.5px solid var(--dsw-alias-border-l3);color:var(--dsw-alias-label-tertiary)}',
      '.mp-badge.is-ok{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 45%,transparent)}',
      '.mp-badge.is-bad{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,transparent)}',
      '.mp-badge.is-busy{color:var(--dsw-alias-state-business-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 45%,transparent)}',
      '.mp-result{flex:none;max-width:280px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.mp-result.is-ok{color:var(--dsw-alias-state-success-primary)}',
      '.mp-result.is-bad{color:var(--dsw-alias-state-error-primary)}',
      '.mp-empty{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px;padding:8px 0}',
      '.mp-retry{display:flex;align-items:center;gap:8px;padding:8px 0}',
      '.mp-retryText{color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px;word-break:break-word}',
    ].join('')

    // ---------------------------------------------------------------------
    // 数据
    // ---------------------------------------------------------------------
    async function requestJson(path, init) {
      const options = Object.assign({ headers: { 'content-type': 'application/json' } }, init)
      if (options.body !== undefined && typeof options.body !== 'string') options.body = JSON.stringify(options.body)
      const response = await fetch(path, options)
      let payload = null
      try {
        payload = await response.json()
      } catch {
        payload = null
      }
      if (!response.ok) {
        throw new Error((payload && (payload.error || payload.message)) || `HTTP ${response.status}`)
      }
      if (payload !== null && payload.ok === false) {
        throw new Error(payload.error || 'host 拒绝请求')
      }
      return payload
    }

    // 结果码 → 徽标文案（host classifyStatus 的稳定分类；文案由前端翻译）
    const KIND_LABEL = {
      ok: '可用',
      unauthorized: '鉴权失败',
      'model-missing': '模型不存在',
      quota: '额度不足',
      'rate-limited': '限流',
      timeout: '超时',
      unreachable: '无法连接',
      'bad-request': '请求无效',
      'server-error': '服务端错误',
      unsupported: '不支持的协议',
      'no-credential': '缺少密钥',
      'no-endpoint': '缺少端点',
      'no-model': '缺少模型',
    }

    function kindLabel(kind) {
      if (typeof kind !== 'string') return '未知'
      return KIND_LABEL[kind] ?? kind
    }

    function resultText(result) {
      if (result === null || result === undefined) return ''
      const label = kindLabel(result.kind)
      const latency = typeof result.latencyMs === 'number' ? ` · ${result.latencyMs}ms` : ''
      const detail = typeof result.detail === 'string' && result.detail.length > 0 ? ` · ${result.detail}` : ''
      return `${label}${latency}${detail}`
    }

    function visionBadge(image) {
      if (image === true) return react.createElement('span', { key: 'b', className: 'mp-badge is-ok' }, '看图')
      if (image === false) return react.createElement('span', { key: 'b', className: 'mp-badge' }, '纯文本')
      return react.createElement('span', { key: 'b', className: 'mp-badge' }, '未知')
    }

    // ---------------------------------------------------------------------
    // 页面
    // ---------------------------------------------------------------------
    function ModelConnectivitySection() {
      const [models, setModels] = react.useState(null)
      const [error, setError] = react.useState(null)
      const [pending, setPending] = react.useState({}) // key → true
      const [results, setResults] = react.useState({}) // key → result
      const [busyAll, setBusyAll] = react.useState(false)

      const load = react.useCallback(() => {
        let cancelled = false
        requestJson(MODELS_API)
          .then((payload) => {
            if (cancelled) return
            const rows = payload && Array.isArray(payload.models) ? payload.models : []
            setModels(rows)
            setError(null)
          })
          .catch((cause) => {
            if (cancelled) return
            setModels([])
            setError(cause.message)
          })
        return () => { cancelled = true }
      }, [])

      react.useEffect(() => load(), [load])

      const probe = react.useCallback(async (row) => {
        const key = `${row.provider}\u0000${row.model}`
        setPending((current) => Object.assign({}, current, { [key]: true }))
        try {
          const payload = await requestJson(PROBE_API, { method: 'POST', body: { provider: row.provider, model: row.model } })
          const result = payload && payload.result ? payload.result : null
          setResults((current) => Object.assign({}, current, { [key]: result }))
        } catch (cause) {
          setResults((current) => Object.assign({}, current, {
            [key]: { ok: false, kind: 'request-failed', detail: cause.message },
          }))
        } finally {
          setPending((current) => {
            const next = Object.assign({}, current)
            delete next[key]
            return next
          })
        }
      }, [])

      const probeAll = react.useCallback(async () => {
        if (models === null || models.length === 0) return
        setBusyAll(true)
        try {
          for (const row of models) await probe(row)
        } finally {
          setBusyAll(false)
        }
      }, [models, probe])

      const children = []
      children.push(react.createElement('h3', { key: 'title', className: 'mp-title' }, '连通性测试'))
      children.push(react.createElement('p', { key: 'intro', className: 'mp-intro' },
        '对本机已注册的模型发两段式探测：先做一次零消耗握手判定鉴权，鉴权通过后再发一次 1-token 生成确认。结果只在这里展示，不写入任何配置。'))

      if (models === null && error === null) {
        children.push(react.createElement('div', { key: 'loading', className: 'mp-empty' }, '正在读取模型清单…'))
      } else if (error !== null) {
        children.push(react.createElement('div', { key: 'retry', className: 'mp-retry' },
          react.createElement('span', { key: 'text', className: 'mp-retryText' }, `读取模型清单失败：${error}`),
          react.createElement(Button, { key: 'btn', size: 'sm', onClick: load }, '重试'),
        ))
      } else if (models.length === 0) {
        children.push(react.createElement('div', { key: 'empty', className: 'mp-empty' },
          '没有可测的模型 —— 请先在「设置 → 模型」里配置带端点的平台。'))
      } else {
        const tested = Object.keys(results).length
        children.push(react.createElement('div', { key: 'toolbar', className: 'mp-toolbar' },
          react.createElement(Button, {
            key: 'all',
            size: 'sm',
            disabled: busyAll || Object.keys(pending).length > 0,
            onClick: probeAll,
          }, busyAll ? '测试中…' : '全部测试'),
          react.createElement('span', { key: 'count', className: 'mp-count' }, `共 ${models.length} 个模型 / 已测 ${tested}`),
        ))

        // 按 provider 分组渲染
        const groups = new Map()
        for (const row of models) {
          const key = String(row.provider ?? '')
          if (!groups.has(key)) groups.set(key, { name: String(row.providerName ?? row.provider ?? ''), rows: [] })
          groups.get(key).rows.push(row)
        }
        let index = 0
        for (const [provider, group] of groups) {
          const rows = group.rows.map((row) => {
            const key = `${row.provider}\u0000${row.model}`
            const result = results[key] ?? null
            const isPending = pending[key] === true
            const ok = result !== null && result.ok === true
            const className = isPending ? 'mp-result is-busy' : result === null ? 'mp-result' : ok ? 'mp-result is-ok' : 'mp-result is-bad'
            const badgeClass = isPending ? 'mp-badge is-busy' : result === null ? 'mp-result' : ok ? 'mp-badge is-ok' : 'mp-badge is-bad'
            return react.createElement('div', { key: `${provider}\u0000${row.model}\u0000${index++}`, className: 'mp-row' },
              react.createElement('div', { key: 'name', className: 'mp-rowName' },
                react.createElement('span', { key: 'label', className: 'mp-model' }, String(row.name ?? row.model ?? '')),
                react.createElement('span', { key: 'id', className: 'mp-modelId' }, String(row.model ?? '')),
              ),
              visionBadge(row.image),
              react.createElement('span', { key: 'result', className: className, title: result === null ? '' : resultText(result) },
                isPending ? '测试中…' : result === null ? '未测试' : resultText(result)),
              react.createElement(Button, {
                key: 'probe',
                size: 'sm',
                disabled: isPending || busyAll,
                onClick: () => probe(row),
              }, isPending ? '…' : '测试'),
            )
          })
          children.push(react.createElement('div', { key: `group-${provider}`, className: 'mp-group' },
            react.createElement('h3', { key: 'title', className: 'mp-groupTitle' }, group.name),
            ...rows,
          ))
        }
      }

      return react.createElement('section', { className: 'mp-section' }, children)
    }

    module.exports.inject = ['slots']

    module.exports.apply = (ctx) => {
      // 幂等守卫：DSH HMR / 重复 apply 不得叠加第二个 section。
      if (window[BOOT_FLAG] === true) return
      window[BOOT_FLAG] = true

      ctx.effect(() => {
        const style = document.createElement('style')
        style.setAttribute('data-model-probe', 'section')
        style.textContent = PANEL_CSS
        document.head.appendChild(style)
        return () => { style.remove() }
      }, 'model-probe: section styles')

      ctx.slots.inject('settings.models.footer', () => ctx.slots.register(
        { name: 'settings.models.footer', id: 'model-connectivity', order: 100 },
        ModelConnectivitySection,
      ))

      ctx.effect(() => () => { window[BOOT_FLAG] = false }, 'model-probe: boot flag')
    }

    return module.exports
  },
})
