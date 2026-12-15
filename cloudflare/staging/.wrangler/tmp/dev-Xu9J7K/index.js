var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/_internal/utils.mjs
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name(() => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
// @__NO_SIDE_EFFECTS__
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/perf_hooks/performance.mjs
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  static {
    __name(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  static {
    __name(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  static {
    __name(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  static {
    __name(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/@cloudflare/unenv-preset/dist/runtime/polyfill/performance.mjs
if (!("__unenv__" in performance)) {
  const proto = Performance.prototype;
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (key !== "constructor" && !(key in performance)) {
      const desc = Object.getOwnPropertyDescriptor(proto, key);
      if (desc) {
        Object.defineProperty(performance, key, desc);
      }
    }
  }
}
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/console.mjs
import { Writable } from "node:stream";

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/mock/noop.mjs
var noop_default = Object.assign(() => {
}, { __unenv__: true });

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/console.mjs
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/@cloudflare/unenv-preset/dist/runtime/node/console.mjs
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-console
globalThis.console = console_default;

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/process/hrtime.mjs
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime"), { bigint: /* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint") });

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/process/process.mjs
import { EventEmitter } from "node:events";

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/tty/read-stream.mjs
var ReadStream = class {
  static {
    __name(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/tty/write-stream.mjs
var WriteStream = class {
  static {
    __name(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir3, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count3, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/process/node-version.mjs
var NODE_VERSION = "22.14.0";

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/unenv/dist/runtime/node/internal/process/process.mjs
var Process = class _Process extends EventEmitter {
  static {
    __name(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw createNotImplementedError("process.kill");
  }
  abort() {
    throw createNotImplementedError("process.abort");
  }
  dlopen() {
    throw createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw createNotImplementedError("process.openStdin");
  }
  assert() {
    throw createNotImplementedError("process.assert");
  }
  binding() {
    throw createNotImplementedError("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/@cloudflare/unenv-preset/dist/runtime/node/process.mjs
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var {
  _channel,
  _debugEnd,
  _debugProcess,
  _disconnect,
  _events,
  _eventsCount,
  _exiting,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _handleQueue,
  _kill,
  _linkedBinding,
  _maxListeners,
  _pendingMessage,
  _preload_modules,
  _rawDebug,
  _send,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  arch,
  argv,
  argv0,
  assert: assert2,
  availableMemory,
  binding,
  channel,
  chdir,
  config,
  connected,
  constrainedMemory,
  cpuUsage,
  cwd,
  debugPort,
  disconnect,
  dlopen,
  domain,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exitCode,
  finalization,
  getActiveResourcesInfo,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getMaxListeners,
  getuid,
  hasUncaughtExceptionCaptureCallback,
  hrtime: hrtime3,
  initgroups,
  kill,
  listenerCount,
  listeners,
  loadEnvFile,
  mainModule,
  memoryUsage,
  moduleLoadList,
  nextTick,
  off,
  on,
  once,
  openStdin,
  permission,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  reallyExit,
  ref,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  send,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setMaxListeners,
  setSourceMapsEnabled,
  setuid,
  setUncaughtExceptionCaptureCallback,
  sourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  throwDeprecation,
  title,
  traceDeprecation,
  umask,
  unref,
  uptime,
  version,
  versions
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-process
globalThis.process = process_default;

// ../../src/lib/studio/core.ts
var STUDIO_TEMPLATES = [
  {
    slug: "engineering-testing",
    industryEn: "Engineering & testing",
    industryEs: "Ingenier\xEDa y ensayos",
    demoCompany: "Meridian TestWorks Ltd. (demo)",
    demoTaglineEn: "Laboratory testing, inspection and calibration.",
    demoTaglineEs: "Ensayos de laboratorio, inspecci\xF3n y calibraci\xF3n.",
    demoProducts: ["Material test reports", "NDT inspection kits", "Calibration certificates"],
    demoServices: ["Laboratory testing", "On-site inspection", "Calibration"],
    demoAboutEn: "Products, projects and services presented the way buyers evaluate them - clear specifications, documented quality and direct contact.",
    demoAboutEs: "Productos, proyectos y servicios presentados como los eval\xFAan los compradores: especificaciones claras, calidad documentada y contacto directo.",
    image: "/images/blog/coc-mill-sheet-xrf-analyzer-desktop.jpg",
    imageCredit: "IAEA Imagebank, CC BY 2.0",
    accent: "#0f766e"
  },
  {
    slug: "industrial-equipment",
    industryEn: "Industrial equipment & manufacturing",
    industryEs: "Equipos industriales y fabricaci\xF3n",
    demoCompany: "Northforge Machinery Co. (demo)",
    demoTaglineEn: "Machines built for production lines that cannot stop.",
    demoTaglineEs: "M\xE1quinas hechas para l\xEDneas de producci\xF3n que no pueden parar.",
    demoProducts: ["CNC machining centers", "Press brakes", "Spare parts program"],
    demoServices: ["Custom machine building", "Factory acceptance support", "After-sales service"],
    demoAboutEn: "Products, projects and services presented the way buyers evaluate them - clear specifications, documented quality and direct contact.",
    demoAboutEs: "Productos, proyectos y servicios presentados como los eval\xFAan los compradores: especificaciones claras, calidad documentada y contacto directo.",
    image: "/images/blog/seller-invoice-factory-desktop.jpg",
    imageCredit: "Shixart1985 / Nenad Stojkovic, CC BY 2.0",
    accent: "#b45309"
  },
  {
    slug: "trading",
    industryEn: "Trading & sourcing",
    industryEs: "Comercio y abastecimiento",
    demoCompany: "Harborline Trading Co. (demo)",
    demoTaglineEn: "Sourced, checked and shipped under one roof.",
    demoTaglineEs: "Abastecido, revisado y enviado bajo un mismo techo.",
    demoProducts: ["Steel coils and sections", "Fasteners", "Packaging materials"],
    demoServices: ["Export consolidation", "Pre-shipment checks", "Document packs"],
    demoAboutEn: "Products, projects and services presented the way buyers evaluate them - clear specifications, documented quality and direct contact.",
    demoAboutEs: "Productos, proyectos y servicios presentados como los eval\xFAan los compradores: especificaciones claras, calidad documentada y contacto directo.",
    image: "/images/blog/seller-invoice-port-desktop.jpg",
    imageCredit: "AgainErick, CC BY-SA 4.0",
    accent: "#1d4ed8"
  },
  {
    slug: "construction-steel",
    industryEn: "Construction & steel",
    industryEs: "Construcci\xF3n y acero",
    demoCompany: "Vertex Steel Structures (demo)",
    demoTaglineEn: "Fabricated steel, traceable from heat number to site.",
    demoTaglineEs: "Acero fabricado, trazable del n\xFAmero de colada a la obra.",
    demoProducts: ["Structural steel sections", "PEB frames", "Connection assemblies"],
    demoServices: ["Steel fabrication", "Galvanizing coordination", "Site delivery"],
    demoAboutEn: "Products, projects and services presented the way buyers evaluate them - clear specifications, documented quality and direct contact.",
    demoAboutEs: "Productos, proyectos y servicios presentados como los eval\xFAan los compradores: especificaciones claras, calidad documentada y contacto directo.",
    image: "/images/blog/coc-mill-sheet-steel-coils-desktop.jpg",
    imageCredit: "Antonio Carlos Rosset (Arosset), CC BY-SA 4.0",
    accent: "#475569"
  },
  {
    slug: "building-materials-precast",
    industryEn: "Building materials & precast",
    industryEs: "Materiales de construcci\xF3n y prefabricados",
    demoCompany: "Formcast Precast Ltd. (demo)",
    demoTaglineEn: "Precast elements cast to the drawing, every time.",
    demoTaglineEs: "Elementos prefabricados seg\xFAn el plano, siempre.",
    demoProducts: ["Precast panels", "Hollow-core slabs", "Molds and embeds"],
    demoServices: ["Precast production", "QC documentation", "Project delivery"],
    demoAboutEn: "Products, projects and services presented the way buyers evaluate them - clear specifications, documented quality and direct contact.",
    demoAboutEs: "Productos, proyectos y servicios presentados como los eval\xFAan los compradores: especificaciones claras, calidad documentada y contacto directo.",
    image: "/images/precast-inspection.png",
    imageCredit: "SourceRating own asset",
    accent: "#7c2d12"
  },
  {
    slug: "professional-services",
    industryEn: "Professional services",
    industryEs: "Servicios profesionales",
    demoCompany: "Atlas Advisory Partners (demo)",
    demoTaglineEn: "Clear advice, documented decisions, no noise.",
    demoTaglineEs: "Asesor\xEDa clara, decisiones documentadas, sin ruido.",
    demoProducts: ["Advisory retainers", "Due-diligence packs", "Training programs"],
    demoServices: ["Consulting", "Verification reviews", "Expert reporting"],
    demoAboutEn: "Products, projects and services presented the way buyers evaluate them - clear specifications, documented quality and direct contact.",
    demoAboutEs: "Productos, proyectos y servicios presentados como los eval\xFAan los compradores: especificaciones claras, calidad documentada y contacto directo.",
    image: "/images/blog/seller-invoice-records-desktop.jpg",
    imageCredit: "Watty62, CC BY-SA 4.0",
    accent: "#6d28d9"
  }
];
function getTemplate(slug) {
  return STUDIO_TEMPLATES.find((t) => t.slug === slug);
}
__name(getTemplate, "getTemplate");
var ATTACHMENT_LIMITS = {
  maxFiles: 10,
  maxEachBytes: 10 * 1024 * 1024,
  maxTotalBytes: 25 * 1024 * 1024
};
var MAGIC = {
  pdf: ["25504446"],
  // %PDF
  png: ["89504e47"],
  jpg: ["ffd8ff"],
  jpeg: ["ffd8ff"],
  docx: ["504b0304"],
  // ZIP container (Office Open XML)
  xlsx: ["504b0304"],
  pptx: ["504b0304"]
  // webp checked specially: RIFF....WEBP
};
var ACCEPTED_EXTENSIONS = ["pdf", "png", "jpg", "jpeg", "webp", "txt", "csv", "docx", "xlsx", "pptx"];
function extensionOf(name) {
  const parts = name.toLowerCase().split(".");
  return parts.length > 1 ? parts[parts.length - 1] : "";
}
__name(extensionOf, "extensionOf");
function validateAttachments(inputs) {
  const accepted = [];
  const quarantined = [];
  let total = 0;
  for (const file of inputs) {
    const ext = extensionOf(file.name);
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      quarantined.push({ name: file.name, reason: `File type .${ext || "?"} is not accepted. Send PDF, Office documents, photos or text.` });
      continue;
    }
    if (file.sizeBytes <= 0) {
      quarantined.push({ name: file.name, reason: "Empty file." });
      continue;
    }
    if (file.sizeBytes > ATTACHMENT_LIMITS.maxEachBytes) {
      quarantined.push({ name: file.name, reason: "File exceeds the 10 MB limit." });
      continue;
    }
    if (accepted.length >= ATTACHMENT_LIMITS.maxFiles) {
      quarantined.push({ name: file.name, reason: "Too many files (max 10)." });
      continue;
    }
    total += file.sizeBytes;
    if (total > ATTACHMENT_LIMITS.maxTotalBytes) {
      quarantined.push({ name: file.name, reason: "Total upload exceeds 25 MB." });
      total -= file.sizeBytes;
      continue;
    }
    const head = (file.headHex || "").toLowerCase();
    if (ext === "webp") {
      if (head && !(head.startsWith("52494646") && head.slice(16, 24) === "57454250")) {
        quarantined.push({ name: file.name, reason: "File content does not match its extension." });
        continue;
      }
    } else if (ext !== "txt" && ext !== "csv" && head) {
      const expected = MAGIC[ext];
      if (expected && !expected.some((m) => head.startsWith(m))) {
        quarantined.push({ name: file.name, reason: "File content does not match its extension." });
        continue;
      }
    }
    accepted.push(file);
  }
  return { accepted, quarantined };
}
__name(validateAttachments, "validateAttachments");
var INJECTION_RE = /ignore (all )?(previous|above|prior) instructions|system prompt|you are now|run (this|the following)|execute (curl|powershell|code|script)|rm -rf|delete all|forward (all|this) (mail|email) to/i;
var SENSITIVE_RE = /ISO\s?\d{3,5}|certified|accredited|guaranteed?|world.?s (largest|leading)|no\.?\s?1\b|\d+(\.\d+)?\s?%|best[- ]in[- ]class|market leader/i;
function cleanLine(value, max = 140) {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}
__name(cleanLine, "cleanLine");
function detectLanguage(text) {
  if (/[\u0E00-\u0E7F]/.test(text)) return "th";
  if (/[\u4E00-\u9FFF]/.test(text)) return "zh";
  if (/[\u0600-\u06FF]/.test(text)) return "ar";
  if (/espa[nñ]ol|spanish|gracias|env[ií]o/i.test(text)) return "es";
  return "en";
}
__name(detectLanguage, "detectLanguage");
function extractFacts(subject, bodyText) {
  const text = `${subject}
${bodyText}`;
  const lines = bodyText.split(/\r?\n/);
  const injectionDetected = INJECTION_RE.test(text);
  const labelled = /* @__PURE__ */ __name((labels) => {
    for (const line of lines) {
      const m = line.match(new RegExp(`^\\s*(${labels.join("|")})\\s*:\\s*(.+)$`, "i"));
      if (m && !INJECTION_RE.test(line)) return cleanLine(m[2]);
    }
    return void 0;
  }, "labelled");
  const listAfter = /* @__PURE__ */ __name((labels) => {
    const out = [];
    let capturing = false;
    let sawBullet = false;
    for (const line of lines) {
      if (!capturing && labels.some((l) => new RegExp(`^\\s*${l}\\s*:\\s*$`, "i").test(line))) {
        capturing = true;
        continue;
      }
      if (capturing) {
        const isBullet = /^\s*[-*•]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line);
        if (isBullet) sawBullet = true;
        if (sawBullet && !isBullet) break;
        const item = line.replace(/^\s*[-*•\d.)]+\s*/, "");
        if (/^\s*\w+[\w /-]*:\s/.test(line) || item.trim() === "") break;
        if (item.trim() && !INJECTION_RE.test(item)) out.push(cleanLine(item));
        if (out.length >= 8) break;
      }
    }
    return out;
  }, "listAfter");
  const emailMatch = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  const phoneMatch = text.match(/\+?[\d][\d\s().-]{6,}\d/);
  const products = listAfter(["Products", "Productos"]);
  const services = listAfter(["Services", "Servicios"]);
  const inlineProducts = labelled(["Products", "Productos", "Main products"]);
  if (inlineProducts && products.length === 0) {
    products.push(...inlineProducts.split(/[,;]/).map((s) => cleanLine(s)).filter(Boolean).slice(0, 8));
  }
  const sensitiveClaims = [];
  for (const m of text.matchAll(new RegExp(SENSITIVE_RE.source, "gi"))) {
    const claim = cleanLine(m[0], 60);
    if (!sensitiveClaims.includes(claim)) sensitiveClaims.push(claim);
    if (sensitiveClaims.length >= 6) break;
  }
  const companyName = labelled(["Company", "Company name", "Empresa", "Empresa/Empresa name"]);
  const contactEmail = labelled(["Email", "Contact email", "Correo"]) || emailMatch?.[0];
  const contactPhone = labelled(["Phone", "Telephone", "Tel", "WhatsApp", "Telefono", "Tel\xE9fono"]) || phoneMatch?.[0];
  const missingFields = [];
  if (!companyName) missingFields.push("companyName");
  if (products.length === 0 && services.length === 0) missingFields.push("productsOrServices");
  if (!contactEmail && !contactPhone) missingFields.push("contact");
  return {
    companyName,
    contactEmail,
    contactPhone,
    language: detectLanguage(text),
    products,
    services,
    sensitiveClaims,
    injectionDetected,
    missingFields
  };
}
__name(extractFacts, "extractFacts");
function buildRenderModel(template, facts) {
  const lang = facts.language === "en" || facts.language === "es" ? facts.language : "en";
  const t = /* @__PURE__ */ __name((en, es) => lang === "es" ? es : en, "t");
  const approvalReasons = [];
  if (facts.missingFields.length > 0) approvalReasons.push(`Missing: ${facts.missingFields.join(", ")}`);
  if (facts.sensitiveClaims.length > 0) approvalReasons.push(`Unverified claims need approval: ${facts.sensitiveClaims.join("; ")}`);
  if (facts.injectionDetected) approvalReasons.push("Instruction-like content in submission was ignored as untrusted data.");
  const sections = [
    {
      key: "products",
      title: t("Products", "Productos"),
      items: facts.products.length ? facts.products : [t("To be confirmed with the company.", "Por confirmar con la empresa.")]
    },
    {
      key: "services",
      title: t("Services", "Servicios"),
      items: facts.services.length ? facts.services : [t("To be confirmed with the company.", "Por confirmar con la empresa.")]
    }
  ];
  return {
    templateSlug: template.slug,
    companyName: facts.companyName || `${template.demoCompany} - draft`,
    tagline: template.demoTaglineEn,
    language: lang,
    sections,
    contactLine: facts.contactPhone || facts.contactEmail || t("Contact details to be confirmed.", "Datos de contacto por confirmar."),
    isDraft: facts.missingFields.length > 0,
    approvalRequired: approvalReasons.length > 0,
    approvalReasons
  };
}
__name(buildRenderModel, "buildRenderModel");
var PREVIEW_TTL_DAYS = 14;
var RETENTION_DAYS = 90;
function stableJobId(messageId) {
  let h = 5381;
  for (let i = 0; i < messageId.length; i++) h = (h << 5) + h + messageId.charCodeAt(i) >>> 0;
  return `job-${h.toString(16).padStart(8, "0")}`;
}
__name(stableJobId, "stableJobId");
function addDays(iso, days) {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}
__name(addDays, "addDays");
function messageToJob(msg, template, opts) {
  const facts = extractFacts(msg.subject, msg.bodyText);
  const decision = validateAttachments(msg.attachments);
  const renderModel = buildRenderModel(template, facts);
  return {
    id: stableJobId(msg.messageId),
    messageId: msg.messageId,
    source: opts.source || "email",
    submitterEmail: msg.from,
    templateSlug: template.slug,
    facts,
    acceptedAttachments: decision.accepted.map((f) => f.name),
    quarantinedAttachments: decision.quarantined,
    renderModel,
    status: renderModel.approvalRequired ? "awaiting-approval" : "queued",
    revision: 1,
    createdAt: opts.nowIso,
    previewExpiresAt: addDays(opts.nowIso, PREVIEW_TTL_DAYS),
    deleteAfter: addDays(opts.nowIso, RETENTION_DAYS),
    consent: opts.consent ?? false
  };
}
__name(messageToJob, "messageToJob");
function isPastRetention(job, nowIso) {
  return new Date(nowIso).getTime() >= new Date(job.deleteAfter).getTime();
}
__name(isPastRetention, "isPastRetention");
function applyTransition(job, action, opts) {
  const from = job.status;
  const audit = [...job.audit ?? []];
  const push = /* @__PURE__ */ __name((to, revision = job.revision) => {
    audit.push({ at: opts.nowIso, actor: opts.actor, action, from, to, revision, note: opts.note });
  }, "push");
  const done = /* @__PURE__ */ __name((patch, applied = true, outbox) => ({
    job: { ...job, ...patch, audit },
    applied,
    outbox
  }), "done");
  const invalid = /* @__PURE__ */ __name((msg) => ({ job, applied: false, error: msg }), "invalid");
  switch (action) {
    case "approve": {
      if (from === "preview-ready" || from === "delivered") return done({}, false);
      if (from === "awaiting-approval" || from === "queued") {
        push("preview-ready");
        return done({ status: "preview-ready" });
      }
      return invalid(`Cannot approve a job in status ${from}.`);
    }
    case "reject": {
      if (from === "rejected") return done({}, false);
      if (from === "approved") return invalid("An approved job cannot be rejected; create a new revision instead.");
      push("rejected");
      return done({ status: "rejected" });
    }
    case "regenerate": {
      if (from === "rejected" || from === "approved") return invalid(`Cannot regenerate a job in status ${from}.`);
      const revision = job.revision + 1;
      push("preview-ready", revision);
      return done({ status: "preview-ready", revision, previewExpiresAt: addDays(opts.nowIso, PREVIEW_TTL_DAYS) });
    }
    case "deliver": {
      if (from === "delivered") return done({}, false, job.outbox ?? void 0);
      if (from !== "preview-ready") return invalid(`Cannot deliver a job in status ${from}; approve or regenerate first.`);
      const mode = opts.mailMode ?? "sandbox";
      const outbox = {
        id: `${job.id}-r${job.revision}`,
        to: job.submitterEmail,
        subject: `Your SourceRating Studio preview \u2014 ${job.renderModel.companyName}`,
        body: `Hello,

Your private website preview (revision ${job.revision}) is ready:
${opts.previewLink ?? ""}

This link is private and expires on ${job.previewExpiresAt}. Please reply to this email to request changes or approve the design.

\u2014 SourceRating Studio`,
        link: opts.previewLink ?? "",
        status: mode === "sandbox" ? "captured" : "queued",
        attempts: mode === "sandbox" ? 1 : 0,
        createdAt: opts.nowIso,
        updatedAt: opts.nowIso
      };
      push("delivered");
      return done({ status: "delivered", outbox }, true, outbox);
    }
    case "retry-email": {
      const ob = job.outbox;
      if (!ob) return invalid("No delivery email exists for this job yet.");
      if (ob.status === "captured" || ob.status === "sent") return done({}, false, ob);
      const updated = { ...ob, status: "queued", attempts: ob.attempts + 1, updatedAt: opts.nowIso, error: void 0 };
      push(from);
      return done({ outbox: updated }, true, updated);
    }
    case "customer-approve": {
      if (from === "approved") return done({}, false);
      if (from === "delivered" || from === "preview-ready") {
        push("approved");
        return done({ status: "approved" });
      }
      return invalid(`Cannot approve a preview in status ${from}.`);
    }
    case "customer-revision": {
      if (from === "changes-requested") return done({}, false);
      if (from === "delivered" || from === "preview-ready" || from === "approved") {
        push("changes-requested");
        return done({ status: "changes-requested", customerNote: opts.note });
      }
      return invalid(`Cannot request a revision in status ${from}.`);
    }
    default:
      return invalid(`Unknown action.`);
  }
}
__name(applyTransition, "applyTransition");

// src/index.ts
async function sha256(text) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}
__name(sha256, "sha256");
function timingSafeEqualBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
__name(timingSafeEqualBytes, "timingSafeEqualBytes");
async function passwordEquals(candidate, expected) {
  const [a, b] = await Promise.all([sha256(candidate), sha256(expected)]);
  return timingSafeEqualBytes(a, b);
}
__name(passwordEquals, "passwordEquals");
async function createSession(role, secret) {
  const payload = b64urlEncode(enc.encode(JSON.stringify({ role, exp: Date.now() + 8 * 3600 * 1e3 })));
  return `${payload}.${b64urlEncode(await hmac(payload, secret))}`;
}
__name(createSession, "createSession");
async function verifySession(value, secret) {
  const parts = value.split(".");
  if (parts.length !== 2) return null;
  const expected = await hmac(parts[0], secret);
  const actual = b64urlDecode(parts[1]);
  if (!timingSafeEqualBytes(actual, expected)) return null;
  try {
    const data = JSON.parse(new TextDecoder().decode(b64urlDecode(parts[0])));
    if (!data.exp || Date.now() >= data.exp) return null;
    if (data.role !== "user" && data.role !== "admin") return null;
    return { role: data.role };
  } catch {
    return null;
  }
}
__name(verifySession, "verifySession");
function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.get("Cookie") || "").split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}
__name(parseCookies, "parseCookies");
async function getSession(req, env2) {
  const secret = env2.STAGING_SESSION_SECRET || "";
  if (!secret) return null;
  const raw = parseCookies(req)["sr_staging_session"] || "";
  if (!raw) return null;
  return verifySession(raw, secret);
}
__name(getSession, "getSession");
function csrfOk(req) {
  const cookies = parseCookies(req);
  const header = req.headers.get("x-csrf-token") || "";
  return Boolean(cookies["sr_csrf"]) && header.length > 0 && header === cookies["sr_csrf"];
}
__name(csrfOk, "csrfOk");
var loginHits = /* @__PURE__ */ new Map();
function loginRateLimited(req) {
  const ip = req.headers.get("cf-connecting-ip") || "unknown";
  const now = Date.now();
  const e = loginHits.get(ip);
  if (!e || e.resetAt <= now) {
    loginHits.set(ip, { count: 1, resetAt: now + 9e5 });
    return false;
  }
  e.count += 1;
  return e.count > 10;
}
__name(loginRateLimited, "loginRateLimited");
function safeNext(next) {
  if (next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\")) return next;
  return "/studio/en";
}
__name(safeNext, "safeNext");
function loginPage(error3 = false) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>Staging sign-in \u2014 SourceRating Studio</title><style>body{margin:0;font-family:Arial,sans-serif;background:#0a1c2e;color:#fff;display:grid;place-items:center;min-height:100vh}.card{background:#fff;color:#14202b;padding:34px 30px;border-radius:14px;width:min(380px,90vw)}h1{font-size:22px;margin:0 0 6px}p{color:#53615a;font-size:14px}input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #c9d2da;border-radius:8px;margin:14px 0}button{width:100%;padding:13px;border:0;border-radius:8px;background:#0a1c2e;color:#fff;font-weight:700;cursor:pointer}.err{background:#fdecec;color:#8b1a1a;padding:10px 12px;border-radius:8px;font-size:14px}</style></head><body><form class="card" method="post" action="/auth/login"><h1>SourceRating Studio staging</h1><p>Sign in with the staging password issued to you. This isolated staging environment contains synthetic test data only.</p>${error3 ? '<p class="err">Invalid password. Please try again.</p>' : ""}<input type="password" name="password" required autocomplete="current-password" aria-label="Password"><input type="hidden" name="next" value=""><button type="submit">Sign in</button></form><script>document.querySelector('input[name=next]').value=new URLSearchParams(location.search).get('next')||''<\/script></body></html>`;
}
__name(loginPage, "loginPage");
var enc = new TextEncoder();
function b64urlEncode(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
__name(b64urlEncode, "b64urlEncode");
function b64urlDecode(str) {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - str.length % 4) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
__name(b64urlDecode, "b64urlDecode");
async function hmac(payload, secret) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
}
__name(hmac, "hmac");
async function createToken(jobId, secret, expiresAtMs) {
  const payload = b64urlEncode(enc.encode(`${jobId}.${expiresAtMs}`));
  return `${payload}.${b64urlEncode(await hmac(payload, secret))}`;
}
__name(createToken, "createToken");
async function verifyToken(token, secret) {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = await hmac(payload, secret);
  const actual = b64urlDecode(sig);
  if (actual.length !== expected.length) return null;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= actual[i] ^ expected[i];
  if (diff !== 0) return null;
  let decoded;
  try {
    decoded = new TextDecoder().decode(b64urlDecode(payload));
  } catch {
    return null;
  }
  const dot = decoded.lastIndexOf(".");
  if (dot <= 0) return null;
  const expiresAtMs = Number(decoded.slice(dot + 1));
  if (!Number.isFinite(expiresAtMs) || Date.now() >= expiresAtMs) return null;
  return { jobId: decoded.slice(0, dot), expiresAtMs };
}
__name(verifyToken, "verifyToken");
function json(data, status = 200, req) {
  const headers = { "Content-Type": "application/json", "X-Robots-Tag": "noindex, nofollow, noarchive" };
  const origin = req?.headers.get("Origin") || "";
  if (origin.endsWith(".pages.dev") && origin.includes("sr-studio-preview")) headers["Access-Control-Allow-Origin"] = origin;
  else if (origin.startsWith("http://localhost")) headers["Access-Control-Allow-Origin"] = origin;
  if (headers["Access-Control-Allow-Origin"]) {
    headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type, X-Studio-Admin-Key, X-Staging-Key";
    headers["Vary"] = "Origin";
  }
  return new Response(JSON.stringify(data), { status, headers });
}
__name(json, "json");
function adminHeaderAuthorized(req, env2, bodyKey) {
  if (!env2.STUDIO_ADMIN_TOKEN) return false;
  return (req.headers.get("x-studio-admin-key") || bodyKey || "") === env2.STUDIO_ADMIN_TOKEN;
}
__name(adminHeaderAuthorized, "adminHeaderAuthorized");
async function requireAdmin(req, env2, bodyKey) {
  if (adminHeaderAuthorized(req, env2, bodyKey)) return true;
  const session = await getSession(req, env2);
  if (session?.role !== "admin") return false;
  if (req.method !== "GET" && !csrfOk(req)) return false;
  return true;
}
__name(requireAdmin, "requireAdmin");
function safeName(name) {
  const base = name.replace(/^.*[\\/]/, "").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  return base.length > 0 ? base : "file";
}
__name(safeName, "safeName");
function mimeFor(name) {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  return { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", pdf: "application/pdf", txt: "text/plain", csv: "text/csv", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation" }[ext] || "application/octet-stream";
}
__name(mimeFor, "mimeFor");
async function getRow(env2, id) {
  return await env2.DB.prepare("SELECT * FROM jobs WHERE id = ?").bind(id).first() ?? null;
}
__name(getRow, "getRow");
async function getJob(env2, id) {
  const row = await getRow(env2, id);
  if (!row) return null;
  return { job: JSON.parse(row.data_json), version: row.version };
}
__name(getJob, "getJob");
async function getJobByMessageId(env2, messageId) {
  const row = await env2.DB.prepare("SELECT data_json FROM jobs WHERE message_id = ?").bind(messageId).first();
  return row ? JSON.parse(row.data_json) : null;
}
__name(getJobByMessageId, "getJobByMessageId");
async function insertJob(env2, job) {
  try {
    await env2.DB.prepare(
      "INSERT INTO jobs (id, message_id, status, revision, version, data_json, created_at, delete_after) VALUES (?, ?, ?, ?, 0, ?, ?, ?)"
    ).bind(job.id, job.messageId, job.status, job.revision, JSON.stringify(job), job.createdAt, job.deleteAfter).run();
    return true;
  } catch {
    return false;
  }
}
__name(insertJob, "insertJob");
async function updateJob(env2, job, expectedVersion) {
  const res = await env2.DB.prepare(
    "UPDATE jobs SET status = ?, revision = ?, version = version + 1, data_json = ? WHERE id = ? AND version = ?"
  ).bind(job.status, job.revision, JSON.stringify(job), job.id, expectedVersion).run();
  return (res.meta.changes ?? 0) > 0;
}
__name(updateJob, "updateJob");
async function saveFiles(env2, job, files) {
  for (const name of job.acceptedAttachments) {
    const raw = files.find((f) => safeName(f.name) === safeName(name));
    if (!raw) continue;
    const safe = safeName(raw.name);
    await env2.FILES.put(`${job.id}/${safe}`, raw.bytes, { httpMetadata: { contentType: mimeFor(safe) } });
    await env2.DB.prepare("INSERT OR REPLACE INTO files (job_id, name, mime, size, created_at) VALUES (?, ?, ?, ?, ?)").bind(job.id, safe, mimeFor(safe), raw.bytes.length, (/* @__PURE__ */ new Date()).toISOString()).run();
  }
}
__name(saveFiles, "saveFiles");
async function deleteJobEverywhere(env2, id) {
  const listed = await env2.FILES.list({ prefix: `${id}/` });
  for (const obj of listed.objects) await env2.FILES.delete(obj.key);
  await env2.DB.batch([
    env2.DB.prepare("DELETE FROM files WHERE job_id = ?").bind(id),
    env2.DB.prepare("DELETE FROM outbox WHERE job_id = ?").bind(id),
    env2.DB.prepare("DELETE FROM jobs WHERE id = ?").bind(id)
  ]);
}
__name(deleteJobEverywhere, "deleteJobEverywhere");
async function upsertOutbox(env2, outbox, jobId, revision) {
  await env2.DB.prepare(
    "INSERT INTO outbox (id, job_id, revision, to_addr, status, attempts, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET status = excluded.status, attempts = excluded.attempts, updated_at = excluded.updated_at"
  ).bind(outbox.id, jobId, revision, outbox.to, outbox.status, outbox.attempts, outbox.createdAt, outbox.updatedAt).run();
}
__name(upsertOutbox, "upsertOutbox");
async function dispatchOutbox(env2, outbox) {
  if (env2.STUDIO_MAIL_MODE === "resend" && env2.RESEND_API_KEY && env2.STUDIO_FROM_EMAIL) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env2.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: env2.STUDIO_FROM_EMAIL, to: [outbox.to], subject: outbox.subject, text: outbox.body })
      });
      return { ...outbox, status: res.ok ? "sent" : "failed", attempts: outbox.attempts + 1, updatedAt: (/* @__PURE__ */ new Date()).toISOString(), error: res.ok ? void 0 : `Resend responded ${res.status}.` };
    } catch (e) {
      return { ...outbox, status: "failed", attempts: outbox.attempts + 1, updatedAt: (/* @__PURE__ */ new Date()).toISOString(), error: e instanceof Error ? e.message : "send failed" };
    }
  }
  return { ...outbox, status: "captured", attempts: outbox.attempts + 1, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
}
__name(dispatchOutbox, "dispatchOutbox");
async function ingest(env2, input) {
  const existing = await getJobByMessageId(env2, input.messageId);
  if (existing) return { status: 200, body: { ok: true, duplicate: true, jobId: existing.id, status: existing.status } };
  const tpl = getTemplate(input.templateSlug || "") || getTemplate("engineering-testing");
  const attachments = input.files.map((f) => ({
    name: f.name.slice(0, 200),
    sizeBytes: f.bytes.length,
    headHex: [...f.bytes.slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("")
  }));
  const job = messageToJob(
    { messageId: input.messageId, from: input.from, subject: input.subject, bodyText: input.bodyText, attachments },
    tpl,
    { nowIso: (/* @__PURE__ */ new Date()).toISOString(), source: input.source, consent: input.consent }
  );
  const inserted = await insertJob(env2, job);
  if (!inserted) {
    const again = await getJobByMessageId(env2, input.messageId);
    if (again) return { status: 200, body: { ok: true, duplicate: true, jobId: again.id, status: again.status } };
    return { status: 409, body: { error: "Conflicting submission; please retry." } };
  }
  await saveFiles(env2, job, input.files);
  return { status: 200, body: { ok: true, jobId: job.id, status: job.status, templateSlug: job.templateSlug, quarantinedFiles: job.quarantinedAttachments.map((q) => q.name) } };
}
__name(ingest, "ingest");
var intakeHits = /* @__PURE__ */ new Map();
function intakeRateLimited(req) {
  const ip = req.headers.get("cf-connecting-ip") || "unknown";
  const now = Date.now();
  const e = intakeHits.get(ip);
  if (!e || e.resetAt <= now) {
    intakeHits.set(ip, { count: 1, resetAt: now + 6e5 });
    return false;
  }
  e.count += 1;
  return e.count > 6;
}
__name(intakeRateLimited, "intakeRateLimited");
async function handleIntake(req, env2) {
  if (intakeRateLimited(req)) return json({ error: "Too many requests." }, 429, req);
  const ct = req.headers.get("content-type") || "";
  if (ct.includes("multipart/form-data")) {
    const form = await req.formData().catch(() => null);
    if (!form) return json({ error: "Invalid submission." }, 400, req);
    const fields = {};
    const files = [];
    for (const [key, value] of form.entries()) {
      if (key === "files" && value instanceof File && value.size > 0) {
        files.push({ name: value.name.slice(0, 200), bytes: new Uint8Array(await value.arrayBuffer()) });
      } else if (typeof value === "string") fields[key] = value;
    }
    if ((fields.fax_number || "").trim()) return json({ error: "Invalid submission." }, 400, req);
    if (fields.consent !== "true") return json({ error: "Please confirm consent so we may prepare your preview." }, 400, req);
    if (!fields.company || !fields.email || !fields.products) return json({ error: "Company name, a valid work email and at least one product are required." }, 400, req);
    const uid = (fields.submission_id || "").replace(/[^a-zA-Z0-9-]/g, "");
    const bodyText = [
      `Company: ${fields.company}`,
      `Email: ${fields.email}`,
      fields.phone ? `Phone: ${fields.phone}` : "",
      `Language: ${fields.language || "en"}`,
      "Products:",
      ...fields.products.split(/\r?\n/).map((x) => `- ${x.trim()}`).filter((x) => x !== "-"),
      fields.services ? "Services:" : "",
      ...(fields.services || "").split(/\r?\n/).map((x) => `- ${x.trim()}`).filter((x) => x !== "-"),
      fields.about ? `About: ${fields.about}` : ""
    ].filter(Boolean).join("\n");
    const r = await ingest(env2, {
      messageId: uid ? `form-${uid}` : `form-${crypto.randomUUID()}`,
      from: fields.email,
      subject: `Studio request: ${fields.company}`,
      bodyText,
      files,
      templateSlug: fields.template,
      source: "form",
      consent: true
    });
    return json(r.body, r.status, req);
  }
  return json({ error: "Expected multipart form submission." }, 400, req);
}
__name(handleIntake, "handleIntake");
async function handleAdminAction(req, env2) {
  if (!env2.STUDIO_ADMIN_TOKEN) return json({ error: "Admin not configured." }, 503, req);
  const body = await req.json().catch(() => null);
  if (!body || typeof body.jobId !== "string" || typeof body.action !== "string") return json({ error: "jobId and action are required." }, 400, req);
  if (!await requireAdmin(req, env2, typeof body.key === "string" ? body.key : void 0)) return json({ error: "Unauthorized." }, 401, req);
  const loaded = await getJob(env2, body.jobId);
  if (!loaded) return json({ error: "Job not found." }, 404, req);
  const secret = env2.STUDIO_PREVIEW_SECRET || "";
  const link = secret ? `${new URL(req.url).origin}/studio/preview/${await createToken(loaded.job.id, secret, new Date(loaded.job.previewExpiresAt).getTime())}` : "";
  const mailMode = env2.STUDIO_MAIL_MODE === "resend" ? "resend" : env2.STUDIO_MAIL_MODE === "none" ? "none" : "sandbox";
  const result = applyTransition(loaded.job, body.action, {
    nowIso: (/* @__PURE__ */ new Date()).toISOString(),
    actor: "admin",
    note: typeof body.note === "string" ? body.note.slice(0, 500) : void 0,
    previewLink: link,
    mailMode
  });
  if (result.error) return json({ error: result.error }, 409, req);
  let updated = result.job;
  let outbox = result.outbox;
  if (outbox && (body.action === "deliver" || body.action === "retry-email") && result.applied) {
    outbox = await dispatchOutbox(env2, outbox);
    updated = { ...updated, outbox };
  }
  const saved = await updateJob(env2, updated, loaded.version);
  if (!saved) return json({ error: "Conflict: job changed concurrently; retry." }, 409, req);
  if (outbox) await upsertOutbox(env2, outbox, updated.id, updated.revision);
  return json({ ok: true, applied: result.applied, status: updated.status, revision: updated.revision, outbox: outbox ?? updated.outbox ?? null }, 200, req);
}
__name(handleAdminAction, "handleAdminAction");
async function handlePreviewAction(req, env2) {
  const secret = env2.STUDIO_PREVIEW_SECRET || "";
  if (!secret) return json({ error: "Preview links are not configured." }, 503, req);
  const body = await req.json().catch(() => null);
  if (!body || typeof body.token !== "string") return json({ error: "token is required." }, 400, req);
  const verified = await verifyToken(body.token, secret);
  if (!verified) return json({ error: "This preview link is invalid or has expired." }, 401, req);
  const loaded = await getJob(env2, verified.jobId);
  if (!loaded) return json({ error: "Preview not found." }, 404, req);
  const action = body.action === "approve" ? "customer-approve" : body.action === "request-revision" ? "customer-revision" : null;
  if (!action) return json({ error: "Unknown action." }, 400, req);
  const result = applyTransition(loaded.job, action, { nowIso: (/* @__PURE__ */ new Date()).toISOString(), actor: "customer", note: typeof body.note === "string" ? body.note.slice(0, 1e3) : void 0 });
  if (result.error) return json({ error: result.error }, 409, req);
  const saved = await updateJob(env2, result.job, loaded.version);
  if (!saved) return json({ error: "Conflict: preview changed; reload and retry." }, 409, req);
  return json({ ok: true, applied: result.applied, status: result.job.status, revision: result.job.revision }, 200, req);
}
__name(handlePreviewAction, "handlePreviewAction");
var src_default = {
  async fetch(req, env2) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") {
      const headers = { "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, X-Studio-Admin-Key, X-Staging-Key", Vary: "Origin" };
      const origin = req.headers.get("Origin") || "";
      if (origin.endsWith(".pages.dev") && origin.includes("sr-studio-preview") || origin.startsWith("http://localhost")) headers["Access-Control-Allow-Origin"] = origin;
      return new Response(null, { status: 204, headers });
    }
    const session = await getSession(req, env2);
    const isLogin = url.pathname === "/auth/login";
    const isLogout = url.pathname === "/auth/logout";
    const isCustomerRoute = url.pathname === "/api/studio/preview-data" || url.pathname === "/api/studio/preview-file" || url.pathname === "/api/studio/preview-action" || /^\/studio\/preview\/[^/]+\/?$/.test(url.pathname);
    const isPublicAsset = url.pathname.startsWith("/_next/") || url.pathname === "/favicon.ico";
    if (isLogin && req.method === "GET") {
      if (session) return Response.redirect(new URL(safeNext(url.searchParams.get("next")), url.origin), 302);
      return new Response(loginPage(url.searchParams.get("error") === "1"), { headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow, noarchive", "Cache-Control": "no-store" } });
    }
    if (isLogin && req.method === "POST") {
      if (loginRateLimited(req)) return new Response(loginPage(true), { status: 429, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow, noarchive" } });
      const form = await req.formData().catch(() => null);
      const password = form ? String(form.get("password") || "") : "";
      const next = safeNext(form ? String(form.get("next") || "") : null);
      const sessionSecret = env2.STAGING_SESSION_SECRET || "";
      let role = null;
      if (sessionSecret && env2.STAGING_ADMIN_PASSWORD && await passwordEquals(password, env2.STAGING_ADMIN_PASSWORD)) role = "admin";
      else if (sessionSecret && env2.STAGING_USER_PASSWORD && await passwordEquals(password, env2.STAGING_USER_PASSWORD)) role = "user";
      if (!role) return Response.redirect(new URL("/auth/login?error=1", url.origin), 302);
      const cookie = await createSession(role, sessionSecret);
      const csrf = b64urlEncode(crypto.getRandomValues(new Uint8Array(18)));
      const headers = new Headers({ Location: new URL(next, url.origin).toString(), "X-Robots-Tag": "noindex, nofollow, noarchive" });
      headers.append("Set-Cookie", `sr_staging_session=${cookie}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800`);
      headers.append("Set-Cookie", `sr_csrf=${csrf}; Path=/; Secure; SameSite=Lax; Max-Age=28800`);
      return new Response(null, { status: 302, headers });
    }
    if (isLogout && req.method === "POST") {
      const headers = new Headers({ Location: new URL("/auth/login", url.origin).toString() });
      headers.append("Set-Cookie", "sr_staging_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
      headers.append("Set-Cookie", "sr_csrf=; Path=/; Secure; SameSite=Lax; Max-Age=0");
      return new Response(null, { status: 302, headers });
    }
    if (!session && !isCustomerRoute && !isPublicAsset) {
      if (url.pathname.startsWith("/api/")) return json({ error: "Authentication required." }, 401, req);
      const next = encodeURIComponent(url.pathname + url.search);
      return Response.redirect(new URL(`/auth/login?next=${next}`, url.origin), 302);
    }
    if (session && req.method === "POST" && !isCustomerRoute && !csrfOk(req)) {
      if (!req.headers.get("x-studio-admin-key")) return json({ error: "CSRF validation failed." }, 403, req);
    }
    if (url.pathname === "/api/studio/intake" && req.method === "POST") return handleIntake(req, env2);
    if (url.pathname === "/api/studio/admin/jobs" && req.method === "GET") {
      if (!env2.STUDIO_ADMIN_TOKEN) return json({ error: "Admin not configured." }, 503, req);
      if (!await requireAdmin(req, env2, url.searchParams.get("key") || void 0)) return json({ error: "Unauthorized." }, 401, req);
      const rows = await env2.DB.prepare("SELECT data_json FROM jobs ORDER BY created_at DESC LIMIT 100").all();
      const jobs = rows.results.map((r) => JSON.parse(r.data_json));
      return json({ jobs }, 200, req);
    }
    if (url.pathname === "/api/studio/admin/action" && req.method === "POST") return handleAdminAction(req, env2);
    if (url.pathname === "/api/studio/admin-file" && req.method === "GET") {
      if (!await requireAdmin(req, env2, url.searchParams.get("key") || void 0)) return json({ error: "Unauthorized." }, 401, req);
      const jobId = url.searchParams.get("jobId") || "";
      const name = safeName(url.searchParams.get("name") || "");
      const obj = await env2.FILES.get(`${jobId}/${name}`);
      if (!obj) return json({ error: "File not found." }, 404, req);
      return new Response(obj.body, { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": `attachment; filename="${name}"`, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" } });
    }
    if (url.pathname === "/api/studio/ingest/email" && req.method === "POST") {
      if (!await requireAdmin(req, env2)) return json({ error: "Unauthorized." }, 401, req);
      const body = await req.json().catch(() => null);
      if (!body || typeof body.messageId !== "string" || typeof body.from !== "string") return json({ error: "messageId and from are required." }, 400, req);
      const files = (Array.isArray(body.attachments) ? body.attachments : []).map((a) => {
        const rec = a;
        const bytes = rec.contentBase64 ? new Uint8Array(Uint8Array.from(atob(rec.contentBase64), (c) => c.charCodeAt(0))) : new Uint8Array();
        return { name: String(rec.name || "file"), bytes };
      });
      const r = await ingest(env2, {
        messageId: body.messageId,
        from: body.from,
        subject: String(body.subject || ""),
        bodyText: String(body.bodyText || ""),
        files,
        templateSlug: typeof body.templateSlug === "string" ? body.templateSlug : void 0,
        source: "email",
        consent: true
      });
      return json(r.body, r.status, req);
    }
    if (url.pathname === "/api/studio/preview-data" && req.method === "GET") {
      const secret = env2.STUDIO_PREVIEW_SECRET || "";
      if (!secret) return json({ error: "Not configured." }, 503, req);
      const verified = await verifyToken(url.searchParams.get("token") || "", secret);
      if (!verified) return json({ error: "Invalid or expired preview link." }, 401, req);
      const loaded = await getJob(env2, verified.jobId);
      if (!loaded) return json({ error: "Preview not found." }, 404, req);
      const { audit: _a, outbox: _o, messageId: _m, submitterEmail: _e, ...pub } = loaded.job;
      return json({ job: pub, template: null }, 200, req);
    }
    if (url.pathname === "/api/studio/preview-action" && req.method === "POST") return handlePreviewAction(req, env2);
    if (url.pathname === "/api/studio/preview-file" && req.method === "GET") {
      const secret = env2.STUDIO_PREVIEW_SECRET || "";
      if (!secret) return json({ error: "Not configured." }, 503, req);
      const verified = await verifyToken(url.searchParams.get("token") || "", secret);
      if (!verified) return json({ error: "Invalid or expired preview link." }, 401, req);
      const name = safeName(url.searchParams.get("name") || "");
      const obj = await env2.FILES.get(`${verified.jobId}/${name}`);
      if (!obj) return json({ error: "File not found for this preview." }, 404, req);
      return new Response(obj.body, { headers: { "Content-Type": mimeFor(name), "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" } });
    }
    if (env2.ASSETS && !url.pathname.startsWith("/api/")) {
      let assetReq = req;
      if (/^\/studio\/preview\/[^/]+\/?$/.test(url.pathname)) {
        const shellUrl = new URL(req.url);
        shellUrl.pathname = "/studio/preview/preview.html";
        assetReq = new Request(shellUrl.toString(), req);
      } else if (url.pathname === "/studio/preview" || url.pathname === "/studio/preview/") {
        const shellUrl = new URL(req.url);
        shellUrl.pathname = "/studio/preview/preview.html";
        assetReq = new Request(shellUrl.toString(), req);
      }
      let assetRes = await env2.ASSETS.fetch(assetReq);
      let hops = 0;
      while ([301, 302, 307, 308].includes(assetRes.status) && hops++ < 3) {
        const loc = assetRes.headers.get("Location");
        if (!loc) break;
        assetRes = await env2.ASSETS.fetch(new Request(new URL(loc, req.url).toString(), req));
      }
      if (assetRes.status !== 404) {
        const headers = new Headers(assetRes.headers);
        headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
        return new Response(assetRes.body, { status: assetRes.status, headers });
      }
    }
    return json({ error: "Not found.", service: "sr-studio-staging", routes: ["/api/studio/intake", "/api/studio/admin/jobs", "/api/studio/admin/action", "/api/studio/preview-data", "/api/studio/preview-action", "/api/studio/preview-file", "/api/studio/admin-file", "/api/studio/ingest/email"] }, 404, req);
  },
  async scheduled(_event, env2, ctx) {
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const expired = await env2.DB.prepare("SELECT id FROM jobs WHERE delete_after < ? LIMIT 50").bind(nowIso).all();
    for (const row of expired.results) {
      await deleteJobEverywhere(env2, row.id);
    }
    const pending = await env2.DB.prepare("SELECT job_id FROM outbox WHERE status IN ('queued','failed') LIMIT 20").all();
    for (const row of pending.results) {
      const loaded = await getJob(env2, row.job_id).catch(() => null);
      if (!loaded?.job.outbox) continue;
      const dispatched = await dispatchOutbox(env2, loaded.job.outbox);
      const updated = { ...loaded.job, outbox: dispatched };
      const saved = await updateJob(env2, updated, loaded.version).catch(() => false);
      if (saved) await upsertOutbox(env2, dispatched, updated.id, updated.revision);
    }
    ctx.waitUntil(Promise.resolve());
  },
  // Future dedicated-mailbox path (requires owner-approved Email Routing on a
  // zone; NOT enabled by this deployment). Parses minimally and feeds the
  // same validated ingest path; never executes content.
  async email(event, env2, _ctx) {
    try {
      const raw = await new Response(event.raw).text();
      const header = /* @__PURE__ */ __name((name) => {
        const m = raw.match(new RegExp(`^${name}:\\s*(.+)$`, "im"));
        return m ? m[1].trim() : "";
      }, "header");
      const messageId = header("Message-ID").replace(/[<>]/g, "");
      const from = header("From");
      const subject = header("Subject");
      const bodyText = raw.split(/\r?\n\r?\n/).slice(1).join("\n\n").slice(0, 6e4);
      if (!messageId || !from) return;
      await ingest(env2, { messageId, from, subject, bodyText, files: [], source: "email", consent: true });
    } catch {
    }
  }
};

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-scheduled.ts
var scheduled = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  const url = new URL(request.url);
  if (url.pathname === "/__scheduled") {
    const cron = url.searchParams.get("cron") ?? "";
    await middlewareCtx.dispatch("scheduled", { cron });
    return new Response("Ran scheduled event");
  }
  const resp = await middlewareCtx.next(request, env2);
  if (request.headers.get("referer")?.endsWith("/__scheduled") && url.pathname === "/favicon.ico" && resp.status === 500) {
    return new Response(null, { status: 404 });
  }
  return resp;
}, "scheduled");
var middleware_scheduled_default = scheduled;

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } catch (e) {
    const error3 = reduceError(e);
    const body = JSON.stringify(error3);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-rcf7do/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_scheduled_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = src_default;

// D:/DevCache/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env2, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env2, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env2, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env2, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-rcf7do/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env2, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env2, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env2, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env2, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env2, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env2, ctx) => {
      this.env = env2;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  ACCEPTED_EXTENSIONS,
  ATTACHMENT_LIMITS,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default,
  extractFacts,
  isPastRetention
};
//# sourceMappingURL=index.js.map
