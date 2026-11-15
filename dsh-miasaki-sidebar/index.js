import { spawn } from 'node:child_process'
import { randomBytes, randomUUID } from 'node:crypto'
import { readFile, stat } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { isAbsolute, resolve } from 'node:path'

// `package.json` is the single source of truth for the reported version. The
// health route is the deployment contract for "did the host load the new
// bundle?" (README §验证), and a hand-copied constant silently drifted at the
// 0.6.0 migration: it kept answering 0.5.1-miasaki.1 while package.json was
// already 0.6.0-miasaki.0, which made a stale host look current.
const PLUGIN_VERSION = createRequire(import.meta.url)('./package.json').version

const execFileP = (...args) => new Promise((resolve, reject) => {
  const [cmd, params, opts] = args
  const timeout = typeof opts?.timeout === 'number' && opts.timeout > 0 ? opts.timeout : Infinity
  const child = spawn(cmd, params, { ...opts, windowsHide: true })
  let stdout = ''
  let stderr = ''
  let timer = null
  if (timeout !== Infinity) timer = setTimeout(() => { child.kill('SIGTERM'); reject(new Error('command timed out')) }, timeout)
  child.stdout.on('data', d => stdout += d)
  child.stderr.on('data', d => stderr += d)
  child.on('error', err => { if (timer) clearTimeout(timer); reject(err) })
  child.on('close', code => {
    if (timer) clearTimeout(timer)
    if (code === 0) resolve({ stdout, stderr })
    else {
      const err = new Error(stderr || `exit ${code}`)
      err.code = code
      err.stdout = stdout
      err.stderr = stderr
      reject(err)
    }
  })
})
export const name = 'sidebar'
export const inject = ['webServer']

/** Host/host:port fence for the /sidebar API (mirrors the canvas plugin): the DSH /api browser-trust fence does not cover plugin routes. */
function trustedHostSet(config) {
  return new Set(['localhost', '127.0.0.1', ...[...(config?.trustedHosts ?? [])].map(host => String(host).trim().toLowerCase()).filter(Boolean)])
}

/**
 * The three-layer browser-trust fence, shared by the HTTP routes and the WS
 * upgrade (2026-09-12: extracted so /sidebar/ws/terminal runs the exact same
 * checks). Layers: ① Host must be loopback or a configured trustedHosts entry;
 * ② the browser's own `sec-fetch-site: cross-site` verdict is refused; ③ a
 * present Origin must name our hostname (hostname, not authority — some
 * Chromium builds strip a non-default loopback port; `null` = opaque, refused).
 * These are DNS-rebinding / cross-site defense in depth, NOT authentication —
 * the embedded terminal adds a one-shot token on top (WS enjoys no same-origin
 * protection of its own, xterm.js security guide).
 */
export function fenceRequest(headers, trusted) {
  const hostname = (typeof headers.host === 'string' ? headers.host : '').replace(/:\d+$/, '').toLowerCase()
  if (!trusted.has(hostname)) return { ok: false, status: 403, error: '不被信任的 Host' }
  if (headers['sec-fetch-site'] === 'cross-site') return { ok: false, status: 403, error: '跨站请求被拒绝' }
  const origin = headers.origin
  if (typeof origin === 'string' && origin !== '') {
    let originHostname = null
    try { originHostname = new URL(origin).hostname.toLowerCase() } catch { originHostname = null }
    if (originHostname === null || originHostname !== hostname) return { ok: false, status: 403, error: '跨站来源被拒绝' }
  }
  return { ok: true }
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

/** Validate a client-supplied cwd: absolute, resolvable, a real directory. spawn args never touch a shell, so the only injection surface is a bogus path. */
export function resolveWorkdir(raw) {
  if (typeof raw !== 'string' || raw.trim() === '') throw new InputError('需要工作区的绝对路径')
  const cwd = raw.trim()
  // Absolute-ness must be judged BEFORE resolve(): resolve() turns a relative
  // path into an absolute one against the host process cwd, so the old
  // post-resolve check was always true and a relative cwd was silently
  // reinterpreted — it either 404'd on a bogus path or, if the path happened to
  // exist under the host cwd, launched a terminal there.
  if (!isAbsolute(cwd)) throw new InputError('需要工作区的绝对路径')
  return resolve(cwd)
}

class InputError extends Error {}
class NotFoundError extends Error {}
/** Session-cap rejection: surfaced to the client as an `error` frame with code LIMIT. */
class LimitError extends Error {}

// --- Terminal launcher (design §6.1) ---------------------------------------
// Fixed shell registry: the client may only name a key from here. No
// client-supplied executable, no shell string interpolation — every launch is
// an argv array handed to spawn(), so a hostile cwd cannot become a command.
export const TERMINAL_SHELLS = [
  { id: 'wt', label: 'Windows Terminal', bin: 'wt.exe', platform: 'win32' },
  { id: 'pwsh', label: 'PowerShell 7', bin: 'pwsh.exe', platform: 'win32' },
  { id: 'powershell', label: 'Windows PowerShell', bin: 'powershell.exe', platform: 'win32' },
  { id: 'cmd', label: '命令提示符', bin: 'cmd.exe', platform: 'win32' },
  { id: 'terminal-app', label: 'Terminal.app', bin: 'open', platform: 'darwin' },
  { id: 'x-terminal', label: 'x-terminal-emulator', bin: 'x-terminal-emulator', platform: 'linux' },
]

/** Fallback order used when the requested shell is missing: design §6.1 wt → pwsh → powershell → cmd. */
export const TERMINAL_FALLBACK_ORDER = ['wt', 'pwsh', 'powershell', 'cmd']

export function shellsForPlatform(platform = process.platform) {
  return TERMINAL_SHELLS.filter(shell => shell.platform === platform)
}

/**
 * Build the argv for one launch. Returns { bin, args } — never a command
 * string. `cwd` only ever lands in a dedicated argument slot, so quoting and
 * metacharacters are the OS's problem, not a shell's.
 */
export function terminalCommand(shellId, cwd) {
  const shell = TERMINAL_SHELLS.find(entry => entry.id === shellId)
  if (shell === undefined) throw new InputError(`未知的终端类型：${String(shellId).slice(0, 40)}`)
  if (typeof cwd !== 'string' || cwd === '' || !isAbsolute(cwd)) throw new InputError('终端工作目录必须是绝对路径')
  switch (shell.id) {
    case 'wt': return { bin: shell.bin, args: ['-d', cwd] }
    // -WorkingDirectory only applies to a new pwsh session, so keep it as the
    // first arg and hold the window open with -NoExit (a launcher window that
    // exits immediately is useless).
    case 'pwsh': return { bin: shell.bin, args: ['-NoLogo', '-NoExit', '-WorkingDirectory', cwd] }
    // Windows PowerShell 5 has no -WorkingDirectory; it inherits spawn's cwd,
    // so no path argument is needed at all (one less place a path could be
    // reinterpreted). Same for cmd: /K keeps the window open, `cd` just echoes
    // the inherited directory as confirmation.
    case 'powershell': return { bin: shell.bin, args: ['-NoLogo', '-NoExit'] }
    case 'cmd': return { bin: shell.bin, args: ['/K', 'cd'] }
    case 'terminal-app': return { bin: shell.bin, args: ['-a', 'Terminal', cwd] }
    case 'x-terminal': return { bin: shell.bin, args: ['--working-directory', cwd] }
    default: throw new InputError(`未知的终端类型：${shell.id}`)
  }
}

/**
 * Probe by PATH lookup, not by executing the shell: running `wt.exe -v` or
 * `cmd /c` to test availability flashes real windows on the user's desktop.
 * `where`/`which` exits non-zero when the name is unknown.
 */
async function probeShell(shell) {
  const [probeBin, probeArgs] = process.platform === 'win32'
    ? ['where.exe', [shell.bin]]
    : ['/usr/bin/which', [shell.bin]]
  try {
    const { stdout } = await execFileP(probeBin, probeArgs, { timeout: 4000, windowsHide: true })
    return stdout.trim() !== ''
  } catch { return false }
}

/** Available terminals for the current platform, each with an `available` flag (probe result). */
export async function terminalOptions(platform = process.platform) {
  const candidates = shellsForPlatform(platform)
  const probed = await Promise.all(candidates.map(async shell => ({
    id: shell.id,
    label: shell.label,
    bin: shell.bin,
    available: platform === process.platform ? await probeShell(shell) : false,
  })))
  const fallback = probed.find(entry => entry.available)?.id ?? null
  return { platform, shells: probed, fallback }
}

/** cwd must be an existing directory; a missing/file path is a user error, not a 500. */
async function assertDirectory(cwd) {
  let info
  try { info = await stat(cwd) } catch { throw new NotFoundError(`工作目录不存在：${cwd}`) }
  if (!info.isDirectory()) throw new InputError(`不是目录：${cwd}`)
}

/**
 * Launch a system terminal at `cwd`. Detached + unref'd so the terminal
 * outlives this request and never blocks the DSH host; a spawn error surfaces
 * as a 4xx/5xx with the shell that failed, never a silent success.
 */
export async function launchTerminal({ shellId, cwd, logger }) {
  await assertDirectory(cwd)
  const { bin, args } = terminalCommand(shellId, cwd)
  return await new Promise((resolvePromise, reject) => {
    const child = spawn(bin, args, { cwd, detached: true, stdio: 'ignore', windowsHide: false })
    let settled = false
    child.on('error', error => {
      if (settled) return
      settled = true
      logger?.warn?.(`sidebar:terminal spawn ${bin}: ${error instanceof Error ? error.message : String(error)}`)
      if (error?.code === 'ENOENT') reject(new NotFoundError(`未安装或找不到 ${bin}`))
      else reject(new InputError(`终端启动失败：${error instanceof Error ? error.message : String(error)}`))
    })
    child.on('spawn', () => {
      if (settled) return
      settled = true
      child.unref()
      resolvePromise({ ok: true, shell: shellId, bin, cwd, pid: child.pid ?? null })
    })
  })
}

// --- Embedded terminal (design 2026-09-12 §4; route B — decision §6) --------
// In-panel PTY terminal: node-pty under the same argv/enum discipline as the
// launcher above, one shared session set with any number of viewers (the
// bottom panel is the product surface since the right-bar terminal retired on
// 2026-09-25; the host stays container-agnostic), scrollback replay for
// re-attach, and a one-shot token gate on the WS.

/** PTY-capable shells. wt.exe is a window CONTAINER, not a stream shell — never enters this table (launcher §6.1 discipline). */
export const PTY_SHELLS = [
  { id: 'pwsh', label: 'PowerShell 7', bin: 'pwsh.exe', platform: 'win32', args: ['-NoLogo'] },
  { id: 'powershell', label: 'Windows PowerShell', bin: 'powershell.exe', platform: 'win32', args: ['-NoLogo'] },
  { id: 'cmd', label: '命令提示符', bin: 'cmd.exe', platform: 'win32', args: [] },
  { id: 'bash', label: 'bash', bin: 'bash', platform: 'linux', args: [] },
  { id: 'zsh', label: 'zsh', bin: 'zsh', platform: 'darwin', args: [] },
]

export function ptyShellsForPlatform(platform = process.platform) {
  return PTY_SHELLS.filter(shell => shell.platform === platform)
}

/**
 * Resolve a shell to its ABSOLUTE path via where/which. T2 spike (2026-09-12):
 * conpty's dll path refuses bare names with `Error: File not found:` — the
 * host's own dsh-subprocess-local relies on its callers resolving first. PATH
 * lookup, never execution (launcher §6.1 discipline 4).
 */
export async function resolvePtyBin(shell) {
  const [probeBin, probeArgs] = process.platform === 'win32'
    ? ['where.exe', [shell.bin]]
    : ['/usr/bin/which', [shell.bin]]
  try {
    const { stdout } = await execFileP(probeBin, probeArgs, { timeout: 4000, windowsHide: true })
    const first = stdout.split('\n').map(l => l.trim()).find(l => l !== '')
    if (first) return first
  } catch { /* fall through */ }
  throw new NotFoundError(`未安装或找不到 ${shell.bin}`)
}

/** Cap for client-supplied pty dimensions — valid range, not a hint. */
export function clampPtySize(value, min, max, fallback) {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, Math.round(n)))
}

/** Replay buffer: append-only string chunks capped at byte length, oldest dropped whole. */
export class ScrollbackRing {
  constructor(capBytes) {
    this.capBytes = capBytes
    this.chunks = []
    this.bytes = 0
    this.dropped = false
  }

  push(text) {
    this.chunks.push(text)
    this.bytes += Buffer.byteLength(text)
    while (this.bytes > this.capBytes && this.chunks.length > 1) {
      this.bytes -= Buffer.byteLength(this.chunks[0])
      this.chunks.shift()
      this.dropped = true
    }
  }

  read() {
    return this.chunks.join('')
  }
}

/**
 * Multi-session terminal hub (2026-09-19 tabs): one pty + one replay ring per
 * session, viewers keyed by socket. Input/output/resize all carry a sessionId —
 * the single-session hub's "no address" shortcut is exactly what races two
 * tabs into one pty (ssh line U2.1 same class of bug).
 *
 * Sessions are created by an attach without a known id and killed explicitly
 * (tab close). They are never reaped behind the user's back: the pty may be
 * running something they stepped away from, so an idle session with no viewer
 * only shows up in `list()` and waits for a client to re-attach or close it.
 */
export const TERMINAL_MAX_SESSIONS = 8

export class TerminalHub {
  constructor({ replayBytes = 1024 * 1024, maxSessions = TERMINAL_MAX_SESSIONS, viewers = new Map(), logger = console, resolveBin = resolvePtyBin } = {}) {
    this.replayBytes = replayBytes
    this.maxSessions = maxSessions
    this.viewers = viewers // Map<ws, { sessionId, cols, rows }> — identity is what makes tabs safe
    this.sessions = new Map() // sessionId → session
    // a1dc8（2026-10-20）：容量预留与重生串行化。两处登记都必须是**同步**的 ——
    // 检查与登记之间一旦有 await，一批并发 attach 帧会全部通过检查再一起 spawn。
    this.pendingSpawns = new Set() // 正在 spawn 的新会话 id：计入容量
    this.respawns = new Map() // sessionId → 串行链尾：并发 restart / 重生按会话排队
    this.logger = logger
    this._pty = null // lazy require('node-pty')
    // Shell → absolute path. Injectable so the single-process unit tests stay
    // shell-free: the default probes PATH through `where.exe`, i.e. a child
    // process with piped stdio, which a restricted sandbox denies (spawn EPERM)
    // even though the shell is installed. Production always uses the default.
    this._resolveBin = resolveBin
  }

  _loadPty() {
    if (this._pty !== null) return this._pty
    try {
      this._pty = createRequire(import.meta.url)('node-pty')
      return this._pty
    } catch (error) {
      throw new Error(`内嵌终端依赖加载失败（node-pty）：${error instanceof Error ? error.message : String(error)}`)
    }
  }

  get(sessionId) {
    return typeof sessionId === 'string' ? this.sessions.get(sessionId) ?? null : null
  }

  /** Per-session status for the HTTP route / status frames; unknown id → idle. */
  status(sessionId) {
    const s = this.get(sessionId)
    if (s === null) return { state: 'idle' }
    return { state: s.exited ? 'exited' : 'running', id: s.id, shell: s.shell, bin: s.bin, cwd: s.cwd, pid: s.pid, exitCode: s.exitCode }
  }

  /** Every live session: what the client restores its tab bar from after a reload. */
  list() {
    return [...this.sessions.values()].map(s => ({
      id: s.id,
      shell: s.shell,
      bin: s.bin,
      cwd: s.cwd,
      pid: s.pid,
      state: s.exited ? 'exited' : 'running',
      exitCode: s.exitCode,
      viewers: this.viewerCount(s.id),
    }))
  }

  /** Route payload: the tab set plus the cap, so the client can grey out '+'. */
  snapshot() {
    return { sessions: this.list(), limit: this.maxSessions }
  }

  viewerCount(sessionId) {
    let n = 0
    for (const binding of this.viewers.values()) if (binding.sessionId === sessionId) n++
    return n
  }

  /**
   * Attach semantics, per session (design 2026-09-19 §5.5):
   * - running session + no `restart` → returns as-is, new params ignored
   *   (a live process is never killed by a parameter change; cwd moves only
   *   show a hint in the UI). Exited sessions always respawn (the [重启] path),
   *   and `restart: true` (shell change / button) kills first.
   * - unknown / absent id → brand-new session, capped by `maxSessions`.
   *
   * a1dc8：容量判断与**预留**是同一段同步代码（`pendingSpawns`），且失败路径
   * 在 `finally` 释放 —— 否则一批并发 attach 帧会在任何会话入表前全部通过检查。
   */
  async ensureSession({ sessionId = null, shell, cwd, cols, rows, restart = false }) {
    const existing = this.get(sessionId)
    if (existing !== null) {
      if (existing.exited || restart) return await this._respawn(existing, shell, cwd, cols, rows)
      return { session: existing, spawned: false }
    }
    if (this.sessions.size + this.pendingSpawns.size >= this.maxSessions) {
      throw new LimitError(`终端标签已达上限 ${this.maxSessions} 个，请先关闭一个再新建`)
    }
    const session = {
      id: randomUUID(),
      shell: null, bin: null, cwd: null, pid: null,
      ring: null, pty: null, ptyKilled: false, exited: false, exitCode: null,
      cols: null, rows: null, createdAt: Date.now(),
    }
    this.pendingSpawns.add(session.id)
    try {
      await this._spawn(session, shell, cwd, cols, rows)
      this.sessions.set(session.id, session)
      return { session, spawned: true }
    } finally {
      // 未知 shell / 目录不存在 / node-pty 加载失败都要释放，否则名额永久泄漏。
      this.pendingSpawns.delete(session.id)
    }
  }

  /**
   * 重生一个已存在的会话（退出后 attach / `restart: true`）。
   *
   * a1dc8：并发的重生必须按 sessionId **串行化**。没有串行化时两条 `_spawn`
   * 交错，后完成的覆盖 `session.pty`，先完成的 PTY 既没被 kill、也没有引用可
   * 回收（孤儿进程），且它的 onData/onExit 会继续污染会话。串行链内先回收旧
   * PTY 再 spawn，保证任何时刻只有一条在位。
   */
  async _respawn(session, shell, cwd, cols, rows) {
    const prior = this.respawns.get(session.id) ?? Promise.resolve()
    const run = prior.then(async () => {
      // 排队期间会话可能已被 close() 摘掉：再 spawn 就是没人回收的孤儿。
      if (this.sessions.get(session.id) !== session) throw new NotFoundError('终端会话已关闭')
      this._killPty(session)
      await this._spawn(session, shell, cwd, cols, rows)
      // spawn 期间被 close() 摘掉：这条新 PTY 立刻回收，绝不留成没人持有的孤儿。
      if (this.sessions.get(session.id) !== session) {
        this._killPty(session)
        throw new NotFoundError('终端会话已关闭')
      }
      return { session, spawned: true }
    })
    const tail = run.then(() => undefined, () => undefined)
    this.respawns.set(session.id, tail)
    try {
      return await run
    } finally {
      if (this.respawns.get(session.id) === tail) this.respawns.delete(session.id)
    }
  }

  /** Spawn (or respawn in place) the pty for a session; a fresh ring every time. */
  async _spawn(session, shell, cwd, cols, rows) {
    const shellDef = ptyShellsForPlatform().find(entry => entry.id === shell)
    if (shellDef === undefined) throw new InputError(`未知的终端类型：${String(shell).slice(0, 40)}`)
    const bin = await this._resolveBin(shellDef)
    await assertDirectory(cwd)
    // a1dc8 双保险：任何路径在覆盖 session.pty 之前，先把仍存活的旧 PTY 回收。
    // `_respawn` 已在串行段内 kill 过（ptyKilled 为 true），这里只兜底其它重入路径。
    if (session.pty !== null && session.exited !== true && session.ptyKilled !== true) {
      this._killPty(session)
    }
    const pty = this._loadPty().spawn(bin, shellDef.args, {
      name: 'xterm-256color',
      cols: clampPtySize(cols, 16, 500, 80),
      rows: clampPtySize(rows, 4, 300, 24),
      cwd,
    })
    session.shell = shellDef.id
    session.bin = bin
    session.cwd = cwd
    session.pid = pty.pid
    session.pty = pty
    session.ptyKilled = false
    session.cols = clampPtySize(cols, 16, 500, 80)
    session.rows = clampPtySize(rows, 4, 300, 24)
    session.exited = false
    session.exitCode = null
    session.ring = new ScrollbackRing(this.replayBytes)
    pty.onData(data => {
      session.ring.push(data)
      this.broadcastTo(session.id, { type: 'output', data })
    })
    pty.onExit(({ exitCode }) => {
      session.exited = true
      session.exitCode = exitCode
      this.broadcastTo(session.id, { type: 'status', state: 'exited', code: exitCode })
    })
    this.logger?.info?.(`sidebar:terminal pty spawn ${bin} (pid ${pty.pid}) cwd ${cwd} session ${session.id}`)
  }

  /**
   * Bind a freshly attached socket to a session, then re-arbitrate its size.
   * A socket is only ever bound to ONE session — its `input` frames therefore
   * cannot reach another tab's pty.
   */
  bind(ws, session, cols, rows) {
    if (session === null || session === undefined) return
    let binding = this.viewers.get(ws)
    if (binding === undefined) {
      binding = { sessionId: null, cols: null, rows: null }
      this.viewers.set(ws, binding)
    }
    binding.sessionId = session.id
    binding.cols = clampPtySize(cols, 16, 500, 80)
    binding.rows = clampPtySize(rows, 4, 300, 24)
    this.arbitrate(session)
  }

  detach(ws) {
    const binding = this.viewers.get(ws)
    const sessionId = binding?.sessionId ?? null
    this.viewers.delete(ws)
    // 少了一个 viewer：剩下的最小尺寸可能变大，pty 该跟着放开（否则剩下的
    // 容器一直被最小的那一侧压着）。
    if (sessionId !== null) this.arbitrate(this.sessions.get(sessionId) ?? null)
  }

  /**
   * Size arbitration (design §5.4): a pty has ONE size but may have several
   * viewers bound at once (host stays container-agnostic). Take the minimum
   * across bound viewers so no viewer ever wraps early — the others just get
   * padding. Only issue `pty.resize` when the result actually changes (TUI churn).
   */
  arbitrate(session) {
    if (session === null || session.pty === null || session.exited) return
    let cols = null
    let rows = null
    for (const binding of this.viewers.values()) {
      if (binding.sessionId !== session.id) continue
      if (typeof binding.cols !== 'number' || typeof binding.rows !== 'number') continue
      cols = cols === null ? binding.cols : Math.min(cols, binding.cols)
      rows = rows === null ? binding.rows : Math.min(rows, binding.rows)
    }
    if (cols === null || rows === null) return
    if (cols === session.cols && rows === session.rows) return
    session.cols = cols
    session.rows = rows
    session.pty.resize(cols, rows)
  }

  /** Fan out to the viewers of ONE session; a backed-up socket drops the frame (T6: flood protection — terminal output is lossy by design). */
  broadcastTo(sessionId, frame) {
    const text = JSON.stringify({ v: 2, sessionId, ...frame })
    for (const [ws, binding] of this.viewers) {
      if (binding.sessionId !== sessionId) continue
      try {
        if (ws.bufferedAmount > 8 * 1024 * 1024) continue
        ws.send(text)
      } catch { /* closed sockets are reaped by their own close handler */ }
    }
  }

  write(ws, data) {
    const s = this.sessionOf(ws)
    if (s !== null && !s.exited) s.pty.write(data)
  }

  resize(ws, cols, rows) {
    const s = this.sessionOf(ws)
    if (s === null || s.exited) return
    const binding = this.viewers.get(ws)
    binding.cols = clampPtySize(cols, 16, 500, 80)
    binding.rows = clampPtySize(rows, 4, 300, 24)
    this.arbitrate(s)
  }

  sessionOf(ws) {
    const binding = this.viewers.get(ws)
    if (binding === undefined || binding.sessionId === null) return null
    return this.sessions.get(binding.sessionId) ?? null
  }

  /** Kill the pty only; the session object stays (ring + exited flag) for replay. */
  _killPty(session) {
    if (session.pty === null || session.exited) return
    try { session.pty.kill() } catch (error) { this.logger?.warn?.(`sidebar:terminal kill: ${error instanceof Error ? error.message : String(error)}`) }
    // 标记「已尝试回收」，供 `_spawn` 的覆盖前兜底判断（a1dc8）。
    session.ptyKilled = true
  }

  /** Close a tab: kill the pty, drop the session, unbind its viewers, tell everyone. */
  close(sessionId) {
    const session = this.get(sessionId)
    if (session === null) return false
    this._killPty(session)
    this.sessions.delete(session.id)
    // 先广播后解绑：解绑之后 broadcastTo 就找不到接收者了（关闭帧会静默丢失）。
    this.broadcastTo(session.id, { type: 'closed', reason: 'user' })
    for (const binding of this.viewers.values()) if (binding.sessionId === session.id) binding.sessionId = null
    this.logger?.info?.(`sidebar:terminal session closed ${session.id}`)
    return true
  }

  dispose() {
    for (const session of [...this.sessions.values()]) this._killPty(session)
    this.sessions.clear()
  }
}

const TERMINAL_TOKEN_TTL_MS = 60_000

/** One-shot connection tokens for the terminal WS (HTTP side signs, WS side consumes, never reusable). */
export function createTokenGate({ ttlMs = TERMINAL_TOKEN_TTL_MS } = {}) {
  const pending = new Map()
  return {
    issue() {
      const now = Date.now()
      for (const [token, exp] of pending) if (exp <= now) pending.delete(token)
      const token = randomBytes(32).toString('hex')
      pending.set(token, now + ttlMs)
      return token
    },
    consume(token) {
      const exp = typeof token === 'string' ? pending.get(token) : undefined
      pending.delete(token)
      return exp !== undefined && Date.now() <= exp
    },
  }
}

async function readJson(req, maxBytes) {
  const chunks = []
  let length = 0
  for await (const chunk of req) {
    length += chunk.length
    if (length > maxBytes) throw new InputError('请求内容过大')
    chunks.push(chunk)
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') } catch { throw new InputError('请求不是有效 JSON') }
}

/**
 * Build the `/sidebar/api` handler. Route family: terminal/* (launcher + the
 * embedded-terminal hub's HTTP surface). The retired review family (status /
 * diff / checklist, 2026-11-15) is gone — the official `changes-review` tab
 * owns turn diffs now.
 *
 * Exported so tests can drive the real routing layer — the cwd guard only
 * matters if a route actually reaches it, which unit-testing the helper alone
 * cannot prove.
 */
export function createApi({ trustedHosts = [], logger = console } = {}) {
  const trusted = trustedHostSet({ trustedHosts })
  // Embedded-terminal state lives with the API surface: the HTTP routes sign
  // tokens and read hub status, the WS upgrade (registered in apply()) drives
  // the hub. Attached to the handler function so apply() can reach both
  // without changing createApi's call shape (tests use it as a bare handler).
  const hub = new TerminalHub({ logger })
  const tokens = createTokenGate()
  const handler = async (req, res) => {
    try {
      // Browser-trust fence, layers 1–3 (see fenceRequest above; the WS upgrade
      // runs the same function before any socket is handed to the hub).
      const fence = fenceRequest(req.headers, trusted)
      if (!fence.ok) return sendJson(res, fence.status, { error: fence.error })
      // Browser CORS preflight (OPTIONS): the DSH /api prefix does not emit
      // CORS headers, so the sidebar API answers its own.
      if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'GET, POST, OPTIONS',
          'access-control-allow-headers': 'content-type, x-dsh-token',
          'access-control-max-age': '600',
        })
        res.end()
        return
      }
      const path = new URL(req.url ?? '/', 'http://dsh.local').pathname
      if (path === '/sidebar/api/health') {
        return sendJson(res, 200, { ok: true, plugin: 'sidebar', version: PLUGIN_VERSION })
      }
      // --- terminal launcher (design §6.1) ---
      if (path === '/sidebar/api/terminal/options' && req.method === 'GET') {
        return sendJson(res, 200, await terminalOptions())
      }
      if (path === '/sidebar/api/terminal/open' && req.method === 'POST') {
        const body = await readJson(req, 8 * 1024)
        const cwd = resolveWorkdir(body.cwd)
        const shellId = typeof body.shell === 'string' ? body.shell.trim() : ''
        // Enum-only: an unknown id never reaches spawn (terminalCommand throws).
        const result = await launchTerminal({ shellId, cwd, logger })
        return sendJson(res, 200, result)
      }
      // One-shot WS token for the embedded terminal (design §4.4): signed over
      // the fenced HTTP surface, consumed once at upgrade, 60s TTL.
      if (path === '/sidebar/api/terminal/token' && req.method === 'POST') {
        return sendJson(res, 200, { token: tokens.issue(), ttlMs: TERMINAL_TOKEN_TTL_MS })
      }
      // Tab set snapshot (2026-09-19): what the client rebuilds its tab bar from
      // after a reload, so a host-side pty that survived the page is never orphaned.
      if (path === '/sidebar/api/terminal/session' && req.method === 'GET') {
        return sendJson(res, 200, hub.snapshot())
      }
      // Close one session without holding a socket to it (orphan cleanup path;
      // the WS `close` frame is the in-app equivalent).
      if (path === '/sidebar/api/terminal/close' && req.method === 'POST') {
        const body = await readJson(req, 8 * 1024)
        const sessionId = typeof body.sessionId === 'string' ? body.sessionId : ''
        const closed = hub.close(sessionId)
        return sendJson(res, 200, { closed })
      }
      return sendJson(res, 404, { error: '接口不存在' })
    } catch (error) {
      if (error instanceof InputError) return sendJson(res, 400, { error: error.message })
      if (error instanceof NotFoundError) return sendJson(res, 404, { error: error.message })
      logger?.error?.(error instanceof Error ? error : new Error(String(error)))
      return sendJson(res, 500, { error: 'sidebar 数据暂时不可用' })
    }
  }
  handler.hub = hub
  handler.tokens = tokens
  handler.trusted = trusted
  return handler
}

/** Mount the sidebar host half on the existing DSH Web Server. */
export function apply(ctx, config) {
  const api = createApi({ trustedHosts: config?.trustedHosts ?? [], logger: ctx.logger })
  ctx.effect(() => ctx.webServer.register({ kind: 'prefix', path: '/sidebar/api', handler: api }), 'sidebar: api')
  wireEmbeddedTerminal(ctx, api)
}

/** Serve a dependency-resolved static file once, then from an in-memory cache (ssh line's shape). */
function cachedAsset(url, contentType) {
  let cache = null
  return async (_req, res) => {
    if (cache === null) {
      try { cache = await readFile(new URL(url, import.meta.url)) } catch { cache = false }
    }
    if (cache === false) return sendJson(res, 404, { error: '静态资源缺失（依赖未随插件安装）' })
    res.writeHead(200, { 'content-type': contentType, 'cache-control': 'no-store' })
    res.end(cache)
  }
}

/**
 * Embedded terminal wiring: xterm assets + the `/sidebar/ws/terminal` upgrade.
 * `ws` loads lazily — if the dependency did not survive the install/copy, the
 * plugin logs a warning and keeps the rest of the plugin alive (the terminal is
 * the last feature this host half serves), matching the hub's lazy node-pty load.
 */
function wireEmbeddedTerminal(ctx, api) {
  const xtermAsset = cachedAsset('./node_modules/@xterm/xterm/lib/xterm.js', 'text/javascript; charset=utf-8')
  const xtermCssAsset = cachedAsset('./node_modules/@xterm/xterm/css/xterm.css', 'text/css; charset=utf-8')
  const fitAsset = cachedAsset('./node_modules/@xterm/addon-fit/lib/addon-fit.js', 'text/javascript; charset=utf-8')
  ctx.effect(() => ctx.webServer.register({ kind: 'exact', path: '/sidebar/asset/terminal/xterm.js', handler: xtermAsset }), 'sidebar: xterm asset')
  ctx.effect(() => ctx.webServer.register({ kind: 'exact', path: '/sidebar/asset/terminal/xterm.css', handler: xtermCssAsset }), 'sidebar: xterm css asset')
  ctx.effect(() => ctx.webServer.register({ kind: 'exact', path: '/sidebar/asset/terminal/addon-fit.js', handler: fitAsset }), 'sidebar: xterm fit asset')

  let WebSocketServer
  try {
    WebSocketServer = createRequire(import.meta.url)('ws').WebSocketServer
  } catch (error) {
    ctx.logger?.warn?.(`sidebar: embedded terminal disabled — ws dependency unavailable (${error instanceof Error ? error.message : String(error)})`)
    return
  }

  const MAX_WS_FRAME_BYTES = 256 * 1024 // input/resize frames are tiny; anything bigger is abuse
  const wss = new WebSocketServer({ noServer: true })
  const hub = api.hub

  wss.on('connection', (ws, req) => {
    void req
    // One socket = one session binding (2026-09-19 tabs). Without this identity a
    // second tab's input/resize would land in the first tab's pty.
    hub.viewers.set(ws, { sessionId: null, cols: null, rows: null })
    ws.on('message', data => {
      if (data.length > MAX_WS_FRAME_BYTES) return
      let msg
      try { msg = JSON.parse(String(data)) } catch { return }
      // Frame protocol v2: a frame without `v:2` comes from a stale bundle —
      // reject it instead of maintaining a dual stack (ssh line U2.1 discipline).
      if (msg.v !== 2) {
        try {
          ws.send(JSON.stringify({
            v: 2, type: 'error', sessionId: null, code: 'VERSION_MISMATCH',
            message: '终端协议已升级，请刷新页面后重试',
          }))
        } catch { /* closed */ }
        return
      }
      const sid = typeof msg.sessionId === 'string' ? msg.sessionId : null
      if (msg.type === 'attach') {
        // attach: { sessionId?, shell, cwd, cols, rows, restart? } — spawn or
        // re-attach one session, then replay its ring.
        const cols = clampPtySize(msg.cols, 16, 500, 80)
        const rows = clampPtySize(msg.rows, 4, 300, 24)
        Promise.resolve()
          .then(() => ensureAttached(ws, msg, cols, rows))
          .catch(error => {
            const message = error instanceof InputError || error instanceof NotFoundError || error instanceof LimitError
              ? error.message
              : `内嵌终端启动失败：${error instanceof Error ? error.message : String(error)}`
            try {
              ws.send(JSON.stringify({ v: 2, type: 'error', sessionId: sid, code: 'SPAWN_FAILED', message }))
            } catch { /* closed */ }
          })
      } else if (msg.type === 'input' && typeof msg.data === 'string') {
        hub.write(ws, msg.data)
      } else if (msg.type === 'resize') {
        hub.resize(ws, msg.cols, msg.rows)
      } else if (msg.type === 'close') {
        // Tab close: kill the pty, drop the session, tell every viewer of it.
        hub.close(sid)
      }
      // `detach` needs no frame: the pty outlives viewers by design (§4.3) and
      // socket close already drops the binding. Hiding the panel or switching
      // tabs simply closes the socket.
    })
    const drop = () => { hub.detach(ws) }
    ws.on('close', drop)
    ws.on('error', drop)
  })

  async function ensureAttached(ws, msg, cols, rows) {
    const cwd = resolveWorkdir(msg.cwd)
    const { session, spawned } = await hub.ensureSession({
      sessionId: typeof msg.sessionId === 'string' ? msg.sessionId : null,
      shell: typeof msg.shell === 'string' ? msg.shell : '',
      cwd,
      cols,
      rows,
      restart: msg.restart === true,
    })
    hub.bind(ws, session, cols, rows)
    const ready = { type: 'ready', shell: session.shell, bin: session.bin, pid: session.pid, cwd: session.cwd, spawned, cols: session.cols, rows: session.rows }
    try { ws.send(JSON.stringify({ v: 2, sessionId: session.id, ...ready })) } catch { return }
    const replay = session.ring.read()
    if (replay !== '') {
      try { ws.send(JSON.stringify({ v: 2, sessionId: session.id, type: 'replay', data: replay })) } catch { return }
    }
    if (session.exited) {
      try { ws.send(JSON.stringify({ v: 2, sessionId: session.id, type: 'status', state: 'exited', code: session.exitCode })) } catch { /* closed */ }
    }
  }

  const pingTimer = setInterval(() => {
    for (const ws of hub.viewers.keys()) { try { ws.ping() } catch { hub.detach(ws) } }
  }, 30_000)

  // WS upgrade gate: browser-trust fence, then the one-shot token, then the socket.
  ctx.effect(() => ctx.webServer.registerUpgrade({
    path: '/sidebar/ws/terminal',
    handler: (req, socket, head) => {
      const fence = fenceRequest(req.headers, api.trusted)
      if (!fence.ok) { socket.write('HTTP/1.1 403 Forbidden\r\n\r\n'); socket.destroy(); return }
      let token = null
      try { token = new URL(req.url ?? '/', 'http://dsh.local').searchParams.get('token') } catch { token = null }
      if (!api.tokens.consume(token)) { socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n'); socket.destroy(); return }
      wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req))
    },
  }), 'sidebar: terminal websocket')

  ctx.effect(() => () => {
    clearInterval(pingTimer)
    for (const ws of hub.viewers.keys()) { try { ws.terminate() } catch { /* noop */ } }
    hub.viewers.clear()
    hub.dispose()
  }, 'sidebar: terminal lifecycle')
}
