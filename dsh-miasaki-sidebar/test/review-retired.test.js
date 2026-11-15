import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import * as host from '../index.js'

/**
 * 审查 tab 退役闸门（2026-11-15，用户拍板「右侧边栏审查功能可以下了，用官方的」）。
 *
 * 官方 `changes-review`（`@deepseek-ai/dsh-client-ui-deliverables` 在 builtin 档注册，
 * 随 `dsh-web-app` 提供）接管「看本轮改了什么」之后，自研审查整体退役：
 *   · client 半：`review` tab 类型、四视图 store、目录分组列表、diff 阅读器、
 *     60s TTL 轮询全部删除；
 *   · host 半：`/sidebar/api/review/*` 四个路由、git 数据面（status/diff/checklist）
 *     与 `ChecklistStore` 全部删除。
 *
 * 本文件是**防回潮**闸门：断言退役后的形状，而不是再测一遍已删除的逻辑。
 * 若哪天有人「顺手把审查挂回来」，这里必须红灯 —— 因为官方已经有了，
 * 两个审查入口并存正是这次退役要消除的重复。
 */
const HERE = dirname(fileURLToPath(import.meta.url))
const CLIENT_PATH = join(HERE, '..', 'client.js')
const HOST_PATH = join(HERE, '..', 'index.js')

/** 剥掉整行注释 / 块注释行，避免历史记录里的词被当成代码断言。 */
function codeOf(source) {
  return source
    .split('\n')
    .filter(line => !/^\s*(\/\/|\*|\/\*|<!--)/.test(line))
    .join('\n')
}

test('client 半：不再注册 review tab，只保留辅助对话', () => {
  const source = readFileSync(CLIENT_PATH, 'utf8')
  const code = codeOf(source)

  assert.doesNotMatch(code, /id: '@miasaki\/dsh-sidebar\/review'/, 'review tab 类型必须已注销')
  assert.doesNotMatch(code, /kind: 'review'/, 'kind: review 不得回潮（官方用的是 changes-review）')
  assert.doesNotMatch(code, /ReviewTab|DiffViewer|reviewView\.|useReviewView|REVIEW_VIEWS/, '审查 UI / 视图 store 必须已删除')

  // 正向：唯一剩下的 tab 类型与它的 guide 入口仍在。
  assert.match(code, /kind: 'sidechat'/, '辅助对话 tab 必须保留')
  assert.match(code, /id: '@miasaki\/dsh-sidebar\/sidechat'/, '辅助对话类型 id 必须保留')
  assert.match(code, /guide: \[rightBarGuideEntry\(/, 'guide 入口必须仍走 rightBarGuideEntry')
})

test('client 半：审查数据面请求与审查样式类已清空', () => {
  const code = codeOf(readFileSync(CLIENT_PATH, 'utf8'))
  assert.doesNotMatch(code, /\/sidebar\/api\/review\//, '客户端不得再请求已退役的 review 路由')
  assert.doesNotMatch(code, /fetchSidebar/, '审查专用的 fetch 封装必须已删除')
  for (const cls of [
    'dsh-sidebar-review',
    'dsh-sidebar-filelist',
    'dsh-sidebar-diffhead',
    'dsh-sidebar-dline',
    'dsh-sidebar-viewbtn',
    'dsh-sidebar-emptyhint',
  ]) {
    assert.equal(code.includes(cls), false, `审查样式类残留：${cls}`)
  }
  // 终端与侧线的样式不得被误删。
  assert.match(code, /dsh-sidebar-sidechat/, '侧线样式必须保留')
  assert.match(code, /miasaki-bottomterm/, '底部终端样式必须保留')
})

test('host 半：review 路由与数据面符号已退役', () => {
  const code = codeOf(readFileSync(HOST_PATH, 'utf8'))
  assert.doesNotMatch(code, /path === '\/sidebar\/api\/review\//, 'review 路由必须已删除')
  for (const symbol of ['GIT_BIN', 'REVIEW_VIEWS', 'reviewStatus', 'diffForView', 'parseUnifiedDiff', 'verifyDocSync', 'ChecklistStore']) {
    assert.equal(symbol in host, false, `host 不得再导出审查符号：${symbol}`)
    assert.equal(code.includes(`export function ${symbol}`), false, `源码里不得再有 ${symbol}`)
    assert.equal(code.includes(`export const ${symbol}`), false, `源码里不得再有 ${symbol}`)
  }
  // 终端面必须原样保留（退役只动审查）。
  for (const symbol of ['createApi', 'TerminalHub', 'terminalOptions', 'fenceRequest']) {
    assert.equal(symbol in host, true, `终端/围栏符号必须保留：${symbol}`)
  }
})

test('host 半：不再依赖 git 子进程或 checklist 落盘', () => {
  const code = codeOf(readFileSync(HOST_PATH, 'utf8'))
  assert.doesNotMatch(code, /GIT_BIN|runGit|execFileP\(GIT_/, '不得再有 git 子进程调用')
  assert.doesNotMatch(code, /ChecklistStore|checklists/, '不得再有审查清单存储')
  assert.doesNotMatch(code, /dataFile/, 'dataFile 配置随 checklist 一起退役（apply/createApi 都不得引用）')
})
