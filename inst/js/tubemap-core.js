/*
 * @jbrowse/tubemap-core 10.1.0, bundled by tools/bridge.js
 *
 * MIT License
 *
 * Copyright (c) 2017 Wolfgang Beyer, 2026 Colin Diesh
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(() => {
  var __defProp = Object.defineProperty;
  var __typeError = (msg) => {
    throw TypeError(msg);
  };
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
  var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
  var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
  var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
  var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

  // tools/v8-host.mjs
  globalThis.performance ?? (globalThis.performance = { now: () => Date.now() });
  globalThis.structuredClone ?? (globalThis.structuredClone = (value) => JSON.parse(JSON.stringify(value)));
  function grouped(value) {
    const size = Math.abs(value);
    const sign = value < 0 ? "-" : "";
    const [whole, fraction] = `${+size.toFixed(3)}`.split(".");
    return size < 1e21 ? `${sign}${whole.replace(/\B(?=(\d{3})+$)/g, ",")}${fraction ? `.${fraction}` : ""}` : size === Infinity ? `${sign}\u221E` : String(value);
  }
  if (1234 .toLocaleString("en-US") !== "1,234") {
    Number.prototype.toLocaleString = function() {
      return grouped(Number(this));
    };
  }
  var BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var NO_VALUE = 255;
  var BASE64_VALUES = new Uint8Array(256).fill(NO_VALUE);
  for (let i = 0; i < BASE64.length; i++) {
    BASE64_VALUES[BASE64.charCodeAt(i)] = i;
  }
  function fromBase64(s) {
    const out = new Uint8Array(s.length * 3 >> 2);
    let length = 0;
    for (let i = 0, acc = 0, bits = 0; i < s.length; i++) {
      const value = BASE64_VALUES[s.charCodeAt(i)];
      if (value !== NO_VALUE) {
        acc = acc << 6 | value;
        bits += 6;
        if (bits >= 8) {
          bits -= 8;
          out[length++] = acc >> bits & 255;
        }
      }
    }
    return out.slice(0, length);
  }
  var DECODE_CHUNK = 8192;
  globalThis.TextDecoder ?? (globalThis.TextDecoder = class TextDecoder2 {
    decode(bytes = new Uint8Array(0)) {
      const b = ArrayBuffer.isView(bytes) ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength) : new Uint8Array(bytes);
      let out = "";
      let i = 0;
      while (i < b.length) {
        let end = i;
        while (end < b.length && b[end] < 128) {
          end++;
        }
        for (; i < end; i += DECODE_CHUNK) {
          out += String.fromCharCode.apply(
            null,
            b.subarray(i, Math.min(i + DECODE_CHUNK, end))
          );
        }
        i = end;
        if (i < b.length) {
          const c = b[i++];
          const extra = c >= 248 ? -1 : c >= 240 ? 3 : c >= 224 ? 2 : c >= 192 ? 1 : 0;
          if (extra < 1 || i + extra > b.length) {
            out += "\uFFFD";
          } else {
            let cp = c & 63 >> extra;
            for (let k = 0; k < extra; k++) {
              cp = cp << 6 | b[i++] & 63;
            }
            out += cp > 1114111 ? "\uFFFD" : String.fromCodePoint(cp);
          }
        }
      }
      return out;
    }
  });
  globalThis.TextEncoder ?? (globalThis.TextEncoder = class TextEncoder2 {
    encode(text2 = "") {
      const out = [];
      for (const ch of text2) {
        const cp = ch.codePointAt(0);
        if (cp < 128) {
          out.push(cp);
        } else if (cp < 2048) {
          out.push(192 | cp >> 6, 128 | cp & 63);
        } else if (cp < 65536) {
          out.push(
            224 | cp >> 12,
            128 | cp >> 6 & 63,
            128 | cp & 63
          );
        } else {
          out.push(
            240 | cp >> 18,
            128 | cp >> 12 & 63,
            128 | cp >> 6 & 63,
            128 | cp & 63
          );
        }
      }
      return Uint8Array.from(out);
    }
    encodeInto(text2, dest) {
      const bytes = this.encode(text2);
      const written = Math.min(bytes.length, dest.length);
      dest.set(bytes.subarray(0, written));
      return { read: text2.length, written };
    }
  });
  if (!globalThis.AbortController) {
    class AbortSignal {
      constructor() {
        __publicField(this, "aborted", false);
        __publicField(this, "reason");
        __publicField(this, "listeners", []);
      }
      addEventListener(_type, fn) {
        this.listeners.push(fn);
      }
      removeEventListener(_type, fn) {
        this.listeners = this.listeners.filter((f) => f !== fn);
      }
      throwIfAborted() {
        if (this.aborted) {
          throw this.reason;
        }
      }
    }
    globalThis.AbortController = class AbortController {
      constructor() {
        __publicField(this, "signal", new AbortSignal());
      }
      abort(reason = new Error("aborted")) {
        if (!this.signal.aborted) {
          this.signal.aborted = true;
          this.signal.reason = reason;
          for (const fn of this.signal.listeners) {
            fn({ type: "abort" });
          }
        }
      }
    };
  }
  function fetchDataUrl(url) {
    const m = /^data:[^,]*;base64,(.*)$/.exec(url);
    if (!m) {
      return Promise.reject(new Error(`V8 has no network: cannot fetch ${url}`));
    }
    const bytes = fromBase64(m[1]);
    return Promise.resolve({
      ok: true,
      arrayBuffer: () => Promise.resolve(bytes.buffer)
    });
  }
  Object.assign(globalThis, { fetch: globalThis.fetch ?? fetchDataUrl });
  function rangeFile(rangeFunction, sizeFunction, location) {
    const bytes = (position, length) => {
      const [value] = console.r.call(rangeFunction, [location, position, length]);
      return fromBase64(value ?? "");
    };
    return {
      source: location,
      read: (length, position) => Promise.resolve(bytes(position, length)),
      readFile: (options) => {
        const encoding = typeof options === "string" ? options : options?.encoding;
        return Promise.resolve(
          encoding ? new TextDecoder().decode(bytes(0, -1)) : bytes(0, -1)
        );
      },
      stat: () => {
        const [size] = console.r.call(sizeFunction, [location]);
        return Promise.resolve({ size: Number(size) });
      },
      close: async () => {
      }
    };
  }

  // node_modules/.pnpm/@gmod+shared-read-cache@2.1.1/node_modules/@gmod/shared-read-cache/esm/throwIfAborted.js
  function throwIfAborted(signal) {
    if (signal?.aborted) {
      throw abortReason(signal);
    }
  }
  function abortReason(signal) {
    const reason = signal.reason;
    return reason === void 0 ? new DOMException("This operation was aborted", "AbortError") : reason;
  }

  // node_modules/.pnpm/@gmod+shared-read-cache@2.1.1/node_modules/@gmod/shared-read-cache/esm/SharedReadCache.js
  function isSubscribable(signal) {
    return typeof signal?.addEventListener === "function";
  }
  var SharedReadCache = class {
    constructor({ fill, maxSize = Infinity, sizeOf = () => 1, cacheKey = (key) => String(key), idleTimeoutMs = 0, budget } = {}) {
      __publicField(this, "entries", /* @__PURE__ */ new Map());
      __publicField(this, "total", 0);
      // maintained rather than counted, because evict() needs it on every settle
      __publicField(this, "settledCount", 0);
      __publicField(this, "limit");
      __publicField(this, "shared");
      __publicField(this, "fill");
      __publicField(this, "sizeOf");
      __publicField(this, "toCacheKey");
      __publicField(this, "idleTimeoutMs");
      __publicField(this, "sweepTimer");
      this.fill = fill;
      this.limit = maxSize;
      this.shared = budget && { budget, membership: budget.register(this) };
      this.sizeOf = sizeOf;
      this.toCacheKey = cacheKey;
      this.idleTimeoutMs = idleTimeoutMs > 0 && Number.isFinite(idleTimeoutMs) ? idleTimeoutMs : void 0;
    }
    /** Number of entries held, including reads still in flight. */
    get size() {
      return this.entries.size;
    }
    /** Sum of {@link SharedReadCacheOptions.sizeOf} over the settled entries. */
    get totalSize() {
      return this.total;
    }
    get maxSize() {
      return this.limit;
    }
    /** Lowering it evicts immediately. */
    set maxSize(maxSize) {
      this.limit = maxSize;
      this.evict();
    }
    /** How many caller signals the entry under `key` holds. Exposed for tests. */
    waiterCount(key) {
      return this.entries.get(this.toCacheKey(key))?.pending?.signals.size ?? 0;
    }
    async get(key, signal, fill) {
      throwIfAborted(signal);
      const cacheKey = this.toCacheKey(key);
      let entry2 = this.entries.get(cacheKey);
      if (entry2 && this.isDoomed(entry2)) {
        this.release(cacheKey);
        entry2 = void 0;
      }
      if (entry2) {
        this.touch(cacheKey, entry2);
      } else {
        entry2 = this.start(cacheKey, key, fill);
      }
      if (entry2.pending) {
        this.join(entry2.pending, signal);
        throwIfAborted(signal);
      }
      try {
        return await this.settleFor(entry2, signal);
      } finally {
        throwIfAborted(signal);
      }
    }
    /** The shared read, raced against this caller's own abort. */
    settleFor(entry2, signal) {
      if (!entry2.pending || !isSubscribable(signal)) {
        return entry2.promise;
      }
      let reject;
      const aborted = new Promise((_resolve, rejectAborted) => {
        reject = rejectAborted;
      });
      const onAbort = () => {
        reject(abortReason(signal));
      };
      signal.addEventListener("abort", onAbort, { once: true });
      return Promise.race([entry2.promise, aborted]).finally(() => {
        signal.removeEventListener("abort", onAbort);
      });
    }
    /**
     * The promise cached under `key`, or `undefined`. Marks the entry
     * most-recently-used, but does not register the caller as a waiter.
     */
    getIfCached(key) {
      const cacheKey = this.toCacheKey(key);
      const entry2 = this.entries.get(cacheKey);
      if (!entry2) {
        return void 0;
      }
      if (this.isDoomed(entry2)) {
        this.release(cacheKey);
        return void 0;
      }
      this.touch(cacheKey, entry2);
      return entry2.promise;
    }
    /** Whether {@link get} would hit, without touching the LRU order. */
    has(key) {
      const entry2 = this.entries.get(this.toCacheKey(key));
      return entry2 !== void 0 && !this.isDoomed(entry2);
    }
    delete(key) {
      this.release(this.toCacheKey(key));
    }
    clear() {
      this.entries.clear();
      this.shared?.budget.charge(this.shared.membership, -this.total);
      this.total = 0;
      this.settledCount = 0;
      this.stopSweep();
    }
    // lruSpare() reads map order and reports seq, so the two move together
    touch(cacheKey, entry2) {
      this.entries.delete(cacheKey);
      this.entries.set(cacheKey, entry2);
      entry2.lastTouched = Date.now();
      entry2.seq = this.stamp();
    }
    stamp() {
      return this.shared?.budget.nextSeq() ?? 0;
    }
    /** In flight, but every caller waiting on it has already given up. */
    isDoomed(entry2) {
      return entry2.pending?.controller.signal.aborted === true;
    }
    /**
     * Evict entries nothing has read for
     * {@link SharedReadCacheOptions.idleTimeoutMs}. A no-op without one.
     */
    sweepIdle() {
      const timeout = this.idleTimeoutMs;
      if (timeout === void 0) {
        return;
      }
      const cutoff = Date.now() - timeout;
      for (const [cacheKey, entry2] of this.entries) {
        if (!entry2.pending && entry2.lastTouched <= cutoff) {
          this.release(cacheKey);
        }
      }
      if (this.settledCount === 0) {
        this.stopSweep();
      }
    }
    // The timer holds the cache weakly, so a dropped cache is collected without
    // a dispose() call.
    startSweep() {
      const timeout = this.idleTimeoutMs;
      if (timeout === void 0 || this.sweepTimer !== void 0) {
        return;
      }
      const interval = Math.min(2 ** 31 - 1, Math.max(1e3, Math.floor(timeout / 4)));
      const ref = new WeakRef(this);
      const timer = setInterval(() => {
        const cache = ref.deref();
        if (cache) {
          cache.sweepIdle();
        } else {
          clearInterval(timer);
        }
      }, interval);
      this.sweepTimer = timer;
      timer.unref?.();
    }
    stopSweep() {
      if (this.sweepTimer !== void 0) {
        clearInterval(this.sweepTimer);
        this.sweepTimer = void 0;
      }
    }
    start(cacheKey, key, fill) {
      const run = fill ?? (this.fill && ((s) => this.fill(key, s)));
      if (!run) {
        throw new Error("SharedReadCache needs a fill, either on the cache or on the get() call");
      }
      const pending = {
        signals: /* @__PURE__ */ new Map(),
        pinned: false,
        controller: new AbortController()
      };
      const entry2 = {
        // Promise.resolve so an untyped fill returning a bare value still works
        promise: Promise.resolve(run(pending.controller.signal)),
        pending,
        size: 0,
        lastTouched: Date.now(),
        seq: this.stamp()
      };
      this.entries.set(cacheKey, entry2);
      const isCurrent = () => this.entries.get(cacheKey) === entry2;
      const settle2 = () => {
        for (const [signal, onAbort] of pending.signals) {
          signal.removeEventListener("abort", onAbort);
        }
        entry2.pending = void 0;
      };
      void entry2.promise.then((value) => {
        const size = isCurrent() ? this.weigh(value) : void 0;
        const current = isCurrent();
        settle2();
        if (current) {
          if (size === void 0) {
            this.entries.delete(cacheKey);
          } else {
            entry2.lastTouched = Date.now();
            entry2.size = size;
            this.settledCount++;
            this.total += size;
            this.shared?.budget.charge(this.shared.membership, size);
            this.startSweep();
          }
        }
        this.evict();
        this.shared?.budget.evict();
      }, () => {
        if (isCurrent()) {
          this.release(cacheKey);
        }
        settle2();
      });
      return entry2;
    }
    /**
     * `sizeOf`, or `undefined` if it throws or returns anything but a finite
     * non-negative number, which drops the entry. A `NaN` in `total` would make
     * every later settle evict down to one entry.
     */
    weigh(value) {
      try {
        const size = this.sizeOf(value);
        return Number.isFinite(size) && size >= 0 ? size : void 0;
      } catch {
        return void 0;
      }
    }
    join(pending, signal) {
      if (!isSubscribable(signal)) {
        pending.pinned = true;
      } else if (!pending.signals.has(signal)) {
        const onAbort = () => {
          pending.signals.delete(signal);
          if (!pending.pinned && pending.signals.size === 0) {
            pending.controller.abort(signal.reason);
          }
        };
        pending.signals.set(signal, onAbort);
        if (signal.aborted) {
          onAbort();
        } else {
          signal.addEventListener("abort", onAbort, { once: true });
        }
      }
    }
    /** @internal also how a budget evicts on this cache's behalf */
    release(cacheKey) {
      const entry2 = this.entries.get(cacheKey);
      if (entry2) {
        this.entries.delete(cacheKey);
        if (!entry2.pending) {
          this.settledCount--;
        }
        this.total -= entry2.size;
        this.shared?.budget.charge(this.shared.membership, -entry2.size);
      }
    }
    /**
     * @internal The least-recently-used settled entry, or `undefined` if there
     * is none, or only one and `offerLast` is not set.
     */
    lruSpare(offerLast = false) {
      if (this.settledCount <= (offerLast ? 0 : 1)) {
        return void 0;
      }
      for (const [cacheKey, entry2] of this.entries) {
        if (!entry2.pending) {
          return { cacheKey, seq: entry2.seq, last: this.settledCount === 1 };
        }
      }
      return void 0;
    }
    /**
     * Evict least-recently-used settled entries down to `maxSize`, skipping
     * reads in flight and keeping the last settled entry.
     */
    evict() {
      if (this.total <= this.limit) {
        return;
      }
      for (const [cacheKey, entry2] of this.entries) {
        if (this.total <= this.limit || this.settledCount <= 1) {
          break;
        }
        if (!entry2.pending) {
          this.release(cacheKey);
        }
      }
    }
  };

  // node_modules/.pnpm/generic-filehandle2@2.8.0/node_modules/generic-filehandle2/esm/util.js
  function isByteOffset(n) {
    return Number.isSafeInteger(n) && n >= 0;
  }
  function assertByteRange(length, position) {
    if (!isByteOffset(length) || !isByteOffset(position)) {
      throw new TypeError(`read() called with an invalid length or position (length=${length}, position=${position}). The index file may be corrupt.`);
    }
  }
  async function toBytes(src) {
    return src.bytes ? src.bytes() : new Uint8Array(await src.arrayBuffer());
  }
  async function readBody(src, encoding, onProgress) {
    if (onProgress && "body" in src) {
      const bytes = await toBytesWithProgress(src, onProgress);
      return encoding ? new TextDecoder().decode(bytes) : bytes;
    }
    return encoding ? src.text() : toBytes(src);
  }
  function splitReadFileOptions(options) {
    const opts = typeof options === "string" ? { encoding: options } : options;
    const encoding = opts?.encoding;
    if (encoding && encoding !== "utf8" && encoding !== "utf-8") {
      throw new Error(`unsupported encoding: ${encoding}`);
    }
    return { encoding, opts: opts ?? {} };
  }
  function parseContentRangeSize(contentRange) {
    const size = /\/(\d+)$/.exec(contentRange ?? "")?.[1];
    return size === void 0 ? void 0 : parseInt(size, 10);
  }
  function answersAnotherRange(contentRange, length, position) {
    const match = /^bytes (\d+)-(\d+)\/(\d+|\*)$/.exec(contentRange ?? "");
    if (!match) {
      return false;
    }
    const [, start, end, size] = match;
    return Number(start) !== position || size !== "*" && Number(end) < Math.min(position + length, Number(size)) - 1;
  }
  function parseContentLength(res) {
    const header = res.headers.get("content-length");
    const parsed = header === null ? Number.NaN : Number(header);
    return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : void 0;
  }
  var PROGRESS_THROTTLE_MS = 50;
  function isReadableStream(body) {
    return typeof body === "object" && body !== null && "getReader" in body;
  }
  async function toBytesWithProgress(res, onProgress) {
    const total = parseContentLength(res);
    const body = res.body;
    if (!isReadableStream(body) || total === void 0) {
      const bytes = await toBytes(res);
      onProgress(bytes.byteLength, total ?? bytes.byteLength);
      return bytes;
    }
    const reader = body.getReader();
    let out = new Uint8Array(total);
    let received = 0;
    let lastTick = Date.now();
    onProgress(0, total);
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      if (received + chunk.value.byteLength > out.length) {
        const grown = new Uint8Array(Math.max(received + chunk.value.byteLength, out.length * 2));
        grown.set(out.subarray(0, received));
        out = grown;
      }
      out.set(chunk.value, received);
      received += chunk.value.byteLength;
      const now = Date.now();
      if (now - lastTick >= PROGRESS_THROTTLE_MS) {
        lastTick = now;
        onProgress(received, total);
      }
    }
    onProgress(received, total);
    return received === out.length ? out : out.slice(0, received);
  }

  // node_modules/.pnpm/generic-filehandle2@2.8.0/node_modules/generic-filehandle2/esm/remoteFile.js
  function mergeHeaders(...sources) {
    const merged2 = /* @__PURE__ */ new Map();
    for (const source of sources) {
      for (const [name2, value] of Object.entries(source ?? {})) {
        merged2.set(name2.toLowerCase(), [name2, value]);
      }
    }
    return Object.fromEntries(merged2.values());
  }
  function isCancelable(body) {
    return typeof body === "object" && body !== null && "cancel" in body && typeof body.cancel === "function";
  }
  function discardBody(res) {
    const body = res.body;
    if (isCancelable(body)) {
      body.cancel().catch(() => void 0);
    }
  }
  function isNetworkFailure(e) {
    return typeof e === "object" && e !== null && "name" in e && e.name === "TypeError";
  }
  var RemoteFile = class {
    constructor(source, opts = {}) {
      __publicField(this, "url");
      __publicField(this, "_stat");
      __publicField(this, "statProbe");
      __publicField(this, "fetchImplementation");
      __publicField(this, "baseHeaders");
      __publicField(this, "baseOverrides");
      __publicField(this, "baseSignal");
      __publicField(this, "rangesIgnored", false);
      this.url = source;
      this.baseHeaders = opts.headers ?? {};
      this.baseOverrides = opts.overrides ?? {};
      this.baseSignal = opts.signal;
      this.fetchImplementation = opts.fetch ?? ((input, init2) => globalThis.fetch(input, init2));
    }
    /** The URL this handle fetches */
    get source() {
      return this.url;
    }
    buildRequest(opts, extraHeaders) {
      const signal = opts.signal ?? this.baseSignal;
      return {
        method: "GET",
        redirect: "follow",
        mode: "cors",
        cache: "no-cache",
        ...this.baseOverrides,
        ...opts.overrides,
        headers: mergeHeaders(this.baseHeaders, opts.headers, extraHeaders),
        ...signal ? { signal } : {}
      };
    }
    async fetch(input, init2) {
      const first = await this.fetchWorkingAroundCorsCache(input, init2);
      if (this.mayBeStaleIfRange(first, init2)) {
        discardBody(first);
        const again = await this.fetchWorkingAroundCorsCache(input, {
          ...init2,
          cache: "reload"
        });
        this.rangesIgnored = again.status === 200;
        return again;
      }
      return first;
    }
    mayBeStaleIfRange(res, init2) {
      return res.status === 200 && !this.rangesIgnored && init2?.cache !== "reload" && init2?.cache !== "no-store" && new Headers(init2?.headers).has("range");
    }
    async fetchWorkingAroundCorsCache(input, init2) {
      const url = typeof input === "string" ? input : input.url;
      const wrapError = (e) => isNetworkFailure(e) && !init2?.signal?.aborted ? new Error(`Network error fetching ${url}`, { cause: e }) : e;
      try {
        return await this.fetchImplementation(input, init2);
      } catch (e) {
        if (`${e}`.includes("Failed to fetch")) {
          console.warn(`generic-filehandle: refetching ${url} to attempt to work around chrome CORS header caching bug`);
          try {
            return await this.fetchImplementation(input, {
              ...init2,
              cache: "reload"
            });
          } catch (e2) {
            throw wrapError(e2);
          }
        } else {
          throw wrapError(e);
        }
      }
    }
    async read(length, position, opts = {}) {
      assertByteRange(length, position);
      return length === 0 ? new Uint8Array(0) : this.fetchBytes(length, position, opts);
    }
    /** The bytes for one range. Override to serve bytes some other way, such as from a cache; see docs/api.md */
    async fetchBytes(length, position, opts) {
      const res = await this.fetch(this.url, this.buildRequest(opts, {
        range: `bytes=${position}-${position + length - 1}`
      }));
      if (res.status === 416) {
        discardBody(res);
        return new Uint8Array(0);
      }
      this.checkOk(res);
      if (res.status === 200 && position === 0 || res.status === 206) {
        const contentRange = res.headers.get("content-range");
        if (res.status === 206 && answersAnotherRange(contentRange, length, position)) {
          discardBody(res);
          throw new Error(`${this.url} answered "${contentRange}" to a request for bytes ${position}-${position + length - 1}`);
        }
        const size = parseContentRangeSize(contentRange);
        if (size !== void 0) {
          this._stat = { size };
        }
        const resData = opts.onProgress ? await toBytesWithProgress(res, opts.onProgress) : await toBytes(res);
        if (!this._stat && res.status === 200) {
          this._stat = { size: resData.byteLength };
        }
        return resData.byteLength <= length ? resData : resData.slice(0, length);
      }
      discardBody(res);
      throw new Error(res.status === 200 ? `${this.url} fetch returned status 200, expected 206` : `HTTP ${res.status} fetching ${this.url}`);
    }
    checkOk(res) {
      if (!res.ok) {
        discardBody(res);
        throw new Error(`HTTP ${res.status} fetching ${this.url}`);
      }
    }
    async readFile(options) {
      const { encoding, opts } = splitReadFileOptions(options);
      const res = await this.fetch(this.url, this.buildRequest(opts));
      this.checkOk(res);
      const body = await this.readFileBody(res, encoding, opts.onProgress);
      if (res.status === 200 && typeof body !== "string") {
        this._stat = { size: body.byteLength };
      }
      return body;
    }
    /** Reads a whole-file response's body. Override to run code when the body starts and ends */
    readFileBody(res, encoding, onProgress) {
      return readBody(res, encoding, onProgress);
    }
    async stat() {
      if (!this._stat) {
        this.statProbe ?? (this.statProbe = this.read(10, 0).finally(() => {
          this.statProbe = void 0;
        }));
        await this.statProbe;
      }
      return this._stat ?? { size: 0 };
    }
    close() {
      return Promise.resolve();
    }
  };

  // node_modules/.pnpm/generic-filehandle2@2.8.0/node_modules/generic-filehandle2/esm/browser.js
  var LocalFile = class {
    constructor(source, _opts = {}) {
      /** The path this stub was handed */
      __publicField(this, "source");
      this.source = source;
    }
    unimplemented() {
      return Promise.reject(new Error(`LocalFile is unimplemented in the browser (${this.source})`));
    }
    readFile(_options) {
      return this.unimplemented();
    }
    read(_length, _position, _opts) {
      return this.unimplemented();
    }
    stat() {
      return this.unimplemented();
    }
    close() {
      return Promise.resolve();
    }
  };

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/abridgedWalks.js
  var hollowWalks = ({ walks }) => walks.filter((walk) => walk.status !== "full" && walk.bp > 0);
  function groupedBy(items, keyOf2) {
    var _a;
    const groups = /* @__PURE__ */ new Map();
    for (const item of items) {
      const key = keyOf2(item);
      const held = (_a = groups.get(key)) !== null && _a !== void 0 ? _a : [];
      groups.set(key, held);
      held.push(item);
    }
    return groups;
  }
  var missedWalks = (abridged) => hollowWalks(abridged).filter((walk) => walk.requestedAs !== void 0);
  var statusOf = (statuses) => statuses.every((status) => status === "failed") ? "failed" : statuses.every((status) => status === "loadable") ? "loadable" : statuses.includes("crowded") && !statuses.includes("tooLarge") ? "crowded" : "tooLarge";
  function hollowByHaplotype(abridged) {
    const byHaplotype = groupedBy(hollowWalks(abridged), (walk) => walk.haplotype);
    return Array.from(byHaplotype, ([haplotype, walks]) => ({
      haplotype,
      bp: walks.reduce((sum, walk) => sum + walk.bp, 0),
      status: statusOf(walks.map((walk) => walk.status)),
      walks
    }));
  }
  function abridgedRuns({ walks, stretches }) {
    const byName = /* @__PURE__ */ new Map();
    walks.names.forEach((name2, p) => {
      var _a;
      let bp = (walks.leadLoaded[p] === 0 ? walks.leadBp[p] : 0) + (walks.tailLoaded[p] === 0 ? walks.tailBp[p] : 0);
      for (let s = walks.offsets[p]; s < walks.offsets[p + 1]; s++) {
        bp += stretches.loaded[s] === 0 ? stretches.offBefore[s] : 0;
      }
      byName.set(name2, ((_a = byName.get(name2)) !== null && _a !== void 0 ? _a : 0) + bp);
    });
    return Array.from(byName, ([name2, bp]) => ({
      name: name2,
      bp,
      fragmentBp: bp
    })).filter((walk) => walk.bp > 0);
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/walkChunk.js
  var NONE = -1;
  var idOf = (handle) => (handle - (handle & 1)) / 2;
  var ID_LIMIT = 2 ** 31;
  function checkedId(id) {
    if (id < 0 || id >= ID_LIMIT) {
      throw new WalkRowError(`a row holds node id ${id}, where walk format 8 allows ids from 0 to below 2^31`);
    }
    return id;
  }
  var otherStrand = (handle) => handle & 1 ? handle - 1 : handle + 1;
  function tokens(field, previous, out) {
    if (field === ".") {
      return out;
    }
    let v = 0;
    let neg = false;
    for (let p = 0; p <= field.length; p++) {
      const ch = p < field.length ? field.charCodeAt(p) : 44;
      if (ch === 44) {
        const d = neg ? -v : v;
        const r = d & 1;
        previous.id = checkedId(previous.id + (d - r) / 2);
        out.push(previous.id * 2 + r);
        v = 0;
        neg = false;
      } else if (ch === 45) {
        neg = true;
      } else {
        v = v * 10 + (ch - 48);
      }
    }
    return out;
  }
  function numbers(field) {
    return field === "." ? [] : field.split(",").map(Number);
  }
  function passCounts(cols, n) {
    const field = cols[11];
    const counts = field === "." ? new Array(n).fill(1) : numbers(field !== null && field !== void 0 ? field : "");
    if (counts.length !== n || counts.some((c) => !Number.isInteger(c) || c < 1)) {
      throw new WalkRowError(`a ref row's passes do not count its ${n} steps`);
    }
    return counts;
  }
  var forwardEnds = (a, b) => 2 - (a & 1) - (b & 1);
  function canonicalLink(a, b) {
    const forward2 = forwardEnds(a, b);
    return forward2 > 1 || forward2 === 1 && a <= otherStrand(b) ? [a, b] : [otherStrand(b), otherStrand(a)];
  }
  function parseCopy(token) {
    const at2 = token.indexOf("@");
    return at2 < 0 ? [+token, NONE] : [+token.slice(0, at2), +token.slice(at2 + 1)];
  }
  var RefPath = class {
    constructor() {
      this.handles = [];
      this.before = [0];
      this.starts = [];
    }
    // the positions that hold each node, found once a caller asks
    get occurrences() {
      var _a;
      const n = this.handles.length;
      if (((_a = this.places) === null || _a === void 0 ? void 0 : _a.n) !== n) {
        const of = /* @__PURE__ */ new Map();
        for (let i = 0; i < n; i++) {
          const id = idOf(this.handles[i]);
          const list2 = of.get(id);
          if (list2) {
            list2.push(i);
          } else {
            of.set(id, [i]);
          }
        }
        this.places = { n, of };
      }
      return this.places.of;
    }
    typed() {
      const n = this.handles.length;
      const ids = new Int32Array(n);
      const rev = new Uint8Array(n);
      const bp = new Int32Array(n);
      for (let i = 0; i < n; i++) {
        const h = this.handles[i];
        ids[i] = idOf(h);
        rev[i] = h & 1;
        bp[i] = this.before[i + 1] - this.before[i];
      }
      return { ids, rev, bp, starts: Float64Array.from(this.starts) };
    }
    // R's node ids, strands, step lengths and starts by position
    columns() {
      var _a;
      if (((_a = this.held) === null || _a === void 0 ? void 0 : _a.ids.length) !== this.handles.length) {
        this.held = this.typed();
      }
      return this.held;
    }
    add(handles, lengths, start) {
      for (let k = 0; k < handles.length; k++) {
        const h = handles[k];
        const i = this.handles.length;
        this.handles.push(h);
        this.before.push(this.before[i] + lengths[k]);
        this.starts.push(start);
        start += lengths[k];
      }
    }
    // bp of R's steps before position i
    bp(i) {
      return this.before[i];
    }
    first(handle) {
      var _a;
      return (_a = this.occurrences.get(idOf(handle))) === null || _a === void 0 ? void 0 : _a[0];
    }
    // occurrence k of the handle's node, counting R's positions holding it from 0
    copy(handle, k) {
      var _a;
      return (_a = this.occurrences.get(idOf(handle))) === null || _a === void 0 ? void 0 : _a[k];
    }
    nearest(handle, i) {
      const at2 = this.occurrences.get(idOf(handle));
      if (!at2) {
        return void 0;
      }
      let lo = 0;
      let hi = at2.length;
      while (lo < hi) {
        const mid = lo + hi >> 1;
        if (at2[mid] <= i) {
          lo = mid + 1;
        } else {
          hi = mid;
        }
      }
      const before = at2[lo - 1];
      const after = at2[lo];
      if (before === void 0 || after === void 0) {
        return before !== null && before !== void 0 ? before : after;
      }
      return after - i <= i - before ? after : before;
    }
    // The position a stretch along R from position i, reading R the way `h`
    // does there, first holds `target`, i itself included
    reach(i, h, target) {
      var _a;
      const at2 = (_a = this.occurrences.get(idOf(target))) !== null && _a !== void 0 ? _a : [];
      let k = firstAtLeast(at2, i);
      if (this.handles[i] === h) {
        while (k < at2.length && this.handles[at2[k]] !== target) {
          k++;
        }
        return at2[k];
      } else {
        k = at2[k] === i ? k : k - 1;
        while (k >= 0 && otherStrand(this.handles[at2[k]]) !== target) {
          k--;
        }
        return at2[k];
      }
    }
    handleAt(i, forward2) {
      return forward2 ? this.handles[i] : otherStrand(this.handles[i]);
    }
    // the position that starts at `start` on the reference
    startingAt(start) {
      const i = firstAtLeast(this.starts, start);
      return this.starts[i] === start ? i : void 0;
    }
    endingAt(end) {
      const i = firstAtLeast(this.starts, end) - 1;
      return i >= 0 && this.end(i) === end ? i : void 0;
    }
    // the position `bp` of R's steps past position i
    past(i, bp) {
      const target = this.before[i] + bp;
      const j = firstAtLeast(this.before, target);
      return this.before[j] === target ? j : void 0;
    }
    end(i) {
      return this.starts[i] + this.before[i + 1] - this.before[i];
    }
    // from the first base to the last of the positions over `span`
    hull(span) {
      const at2 = firstAtLeast(this.starts, span.start);
      const first = at2 > 0 && this.end(at2 - 1) > span.start ? at2 - 1 : at2;
      const past = firstAtLeast(this.starts, span.end);
      return past > first ? { start: this.starts[first], end: this.end(past - 1) } : void 0;
    }
  };
  function firstAtLeast(sorted, value) {
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (sorted[mid] < value) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return lo;
  }
  var WalkRowError = class extends Error {
  };
  var orientedEntry = (route, flip2) => flip2 ? route.exit === NONE ? NONE : otherStrand(route.exit) : route.entry;
  var orientedExit = (route, flip2) => flip2 ? route.entry === NONE ? NONE : otherStrand(route.entry) : route.exit;
  var interiorAt = (route, flip2, k) => flip2 ? otherStrand(route.interior[route.interior.length - 1 - k]) : route.interior[k];
  function parseChoices(field) {
    const choices = [];
    if (field !== ".") {
      let previous = 0;
      const parts = [0, NONE, NONE];
      let part = 0;
      let v = 0;
      let neg = false;
      let any = false;
      for (let p = 0; p <= field.length; p++) {
        const ch = p < field.length ? field.charCodeAt(p) : 44;
        if (ch === 44 || ch === 58 || ch === 64) {
          if (any) {
            parts[part] = neg ? -v : v;
          }
          v = 0;
          neg = false;
          any = false;
          if (ch === 44) {
            const d = parts[0];
            const r = d & 1;
            previous += (d - r) / 2;
            choices.push(previous, r, parts[1], parts[2]);
            parts[0] = 0;
            parts[1] = NONE;
            parts[2] = NONE;
            part = 0;
          } else {
            part = ch === 58 ? 1 : 2;
          }
        } else if (ch === 45) {
          neg = true;
        } else {
          v = v * 10 + (ch - 48);
          any = true;
        }
      }
    }
    return choices;
  }
  function traverse(path, routes, start, startCopy, choices, n, visit) {
    const routeOf = (index) => {
      const route = routes[index];
      if (!route) {
        throw new WalkRowError(`route ${index} is not in the chunk`);
      }
      return route;
    };
    let emitted = 0;
    let k = 0;
    if (choices.length > 0 && orientedEntry(routeOf(choices[0]), choices[1] === 1) === NONE) {
      if (!visit.route(choices[0], choices[1] === 1)) {
        return;
      }
      emitted += routeOf(choices[0]).interior.length;
      k = 4;
    }
    let h = start;
    let i = startCopy === NONE ? path.first(h) : path.copy(h, startCopy);
    if (i === void 0) {
      throw new WalkRowError("a walk row starts off its chunk");
    }
    visit.step(h, i);
    emitted++;
    const follow = (target, copy) => {
      const forward2 = path.handles[i] === h;
      const j = copy === NONE ? path.reach(i, h, target) : path.copy(target, copy);
      if (j === void 0 || (forward2 ? j < i : j > i) || path.handleAt(j, forward2) !== target) {
        throw new WalkRowError("a walk row runs off its chunk");
      }
      if (j !== i) {
        visit.stretch(i, j, forward2);
        emitted += Math.abs(j - i);
      }
      i = j;
      h = target;
    };
    for (; k < choices.length; k += 4) {
      const index = choices[k];
      const flip2 = choices[k + 1] === 1;
      const route = routeOf(index);
      const entry2 = orientedEntry(route, flip2);
      if (entry2 === NONE) {
        throw new WalkRowError("an open route after the first choice");
      }
      follow(entry2, choices[k + 2]);
      if (!visit.route(index, flip2)) {
        return;
      }
      emitted += route.interior.length;
      const exit2 = orientedExit(route, flip2);
      if (exit2 === NONE) {
        return;
      }
      h = exit2;
      const copy = choices[k + 3];
      i = copy === NONE ? path.nearest(h, i) : path.copy(h, copy);
      if (i === void 0) {
        throw new WalkRowError("a route lands off its chunk");
      }
      visit.step(h, i);
      emitted++;
    }
    const tail2 = n - emitted;
    if (tail2 < 0) {
      throw new WalkRowError(`a walk row decodes to more than its ${n} steps`);
    }
    if (tail2 > 0) {
      const forward2 = path.handles[i] === h;
      const j = i + (forward2 ? tail2 : -tail2);
      if (j < 0 || j >= path.handles.length) {
        throw new WalkRowError("a walk row runs off its chunk");
      }
      visit.stretch(i, j, forward2);
    }
  }
  function decodeWalk(path, routes, cols, choices, lengthOf) {
    const n = +cols[8];
    const ids = new Int32Array(n);
    const rev = new Uint8Array(n);
    const refStarts = new Float64Array(n).fill(Number.NaN);
    const against = new Uint8Array(n);
    const bp = new Int32Array(n);
    let at2 = 0;
    const push = (h, i) => {
      if (at2 >= n) {
        throw new WalkRowError("a walk row decodes to more steps than it states");
      }
      if (i === void 0) {
        bp[at2] = lengthOf(idOf(h));
      } else {
        refStarts[at2] = path.starts[i];
        against[at2] = path.handles[i] === h ? 0 : 1;
        bp[at2] = path.before[i + 1] - path.before[i];
      }
      ids[at2] = idOf(h);
      rev[at2++] = h & 1;
    };
    const [start, startCopy] = parseCopy(cols[9]);
    const along = path.columns();
    traverse(path, routes, start, startCopy, choices, n, {
      step: push,
      stretch(from, to, forward2) {
        if (at2 + Math.abs(to - from) > n) {
          throw new WalkRowError("a walk row decodes to more steps than it states");
        }
        if (forward2) {
          for (let j = from + 1; j <= to; j++) {
            ids[at2] = along.ids[j];
            rev[at2] = along.rev[j];
            refStarts[at2] = along.starts[j];
            bp[at2++] = along.bp[j];
          }
        } else {
          for (let j = from - 1; j >= to; j--) {
            ids[at2] = along.ids[j];
            rev[at2] = along.rev[j] ^ 1;
            refStarts[at2] = along.starts[j];
            against[at2] = 1;
            bp[at2++] = along.bp[j];
          }
        }
      },
      route(index, flip2) {
        const route = routes[index];
        for (let k = 0; k < route.interior.length; k++) {
          push(interiorAt(route, flip2, k));
        }
        return true;
      }
    });
    if (at2 !== n) {
      throw new WalkRowError(`a walk row decodes to ${at2} steps, not ${n}`);
    }
    return { ids, rev, refStarts, against, bp };
  }
  function sliceBases(cols, from, ids, lengths, out) {
    const tag = cols.slice(from).find((c) => c.startsWith("SQ:Z:"));
    if (tag === void 0) {
      return;
    }
    let at2 = 5;
    for (let k = 0; k < ids.length; k++) {
      const length = lengths[k];
      out.set(ids[k], tag.slice(at2, at2 + length));
      at2 += length;
    }
  }
  var isCount = (field, least2 = 0) => field !== void 0 && field !== "" && Number.isSafeInteger(Number(field)) && Number(field) >= least2;
  var abridgedCounts = (cols) => [1, 2, 5, 6, 7, 8, 10].every((k) => isCount(cols[k])) && isCount(cols[9], 1);
  function abridgedPiece(cols, tileStart) {
    const count2 = (k, least2 = 0) => {
      if (!isCount(cols[k], least2)) {
        throw new WalkRowError(`not an abridged row: ${cols.join("	")}`);
      }
      return Number(cols[k]);
    };
    const abridged = {
      steps: count2(8),
      detail: {
        refName: cols[0],
        start: tileStart,
        name: `${tileStart}:${count2(10)}`
      }
    };
    return {
      chunkStart: tileStart,
      name: cols[4],
      fragStart: count2(5),
      hapOffset: count2(6),
      piece: count2(7),
      hapBp: count2(9, 1),
      span: { start: count2(1), end: count2(2) },
      abridged
    };
  }
  var SKIPPED = -(2 ** 31);
  var DIGIT_0 = 48;
  function parseBlocks(cols) {
    var _a;
    const list2 = (_a = cols[7]) !== null && _a !== void 0 ? _a : "";
    const begins = [];
    const lengths = [];
    const against = [];
    const off = [];
    let at2 = 0;
    let bp = 0;
    let before = 0;
    let run = 0;
    let value = 0;
    let digits = 0;
    let negative = false;
    let inBlock = false;
    let begin = 0;
    let reversed = false;
    for (let p = 0; p <= list2.length; p++) {
      const ch = p < list2.length ? list2.charCodeAt(p) : 44;
      const digit = ch - DIGIT_0;
      if (digit >= 0 && digit <= 9) {
        value = value * 10 + digit;
        digits++;
      } else if (ch === 45 && !inBlock && digits === 0 && !negative) {
        negative = true;
      } else if ((ch === 43 || ch === 45) && !inBlock && digits > 0) {
        begin = at2 + (negative ? -value : value);
        reversed = ch === 45;
        inBlock = true;
        value = 0;
        digits = 0;
      } else if (ch === 44 && inBlock && digits > 0) {
        before = begins.length === 0 ? run : before;
        bp += value + (begins.length === 0 ? 0 : run);
        off.push(begins.length === 0 ? 0 : run);
        begins.push(begin);
        lengths.push(value);
        against.push(reversed);
        at2 = reversed ? begin - value : begin + value;
        run = 0;
        inBlock = false;
        value = 0;
        digits = 0;
        negative = false;
      } else if (ch === 44 && digits > 0 && !negative && run === 0 && value > 0) {
        run = value;
        value = 0;
        digits = 0;
      } else {
        throw new WalkRowError(`not a blocks row's list: ${list2.slice(0, 80)}`);
      }
    }
    if (begins.length === 0) {
      throw new WalkRowError(`a blocks row with no block: ${cols.join("	").slice(0, 120)}`);
    }
    return { before, after: run, begins, lengths, against, off, end: at2, bp };
  }
  var blockLow = (blocks, k) => blocks.against[k] ? blocks.begins[k] - blocks.lengths[k] : blocks.begins[k];
  var blockEnd = (blocks, k) => blocks.against[k] ? blocks.begins[k] - blocks.lengths[k] : blocks.begins[k] + blocks.lengths[k];
  var jumpOver = (blocks, k, span) => {
    const leave = blockEnd(blocks, k - 1);
    const rejoin = blocks.begins[k];
    return Math.min(leave, rejoin) - 1 < span.end && Math.max(leave, rejoin) + 1 > span.start;
  };
  function ownStretch(piece, record) {
    const pieceEnd = piece.hapOffset + piece.hapBp;
    const start = Math.max(piece.hapOffset, record.hapStart);
    const end = Math.min(pieceEnd, record.hapStart + record.ownBp);
    const trailing = start > piece.hapOffset;
    if (start < end && trailing === end < pieceEnd) {
      throw new WalkRowError(`the departure record of ${piece.name} with own steps over [${record.hapStart}, ${record.hapStart + record.ownBp}) of its contig lies ${trailing ? "inside" : "over all of"} piece ${piece.piece}, which covers [${piece.hapOffset}, ${pieceEnd}), where a record's own steps are a run at one end of a piece`);
    }
    return start < end ? { start, end, trailing } : void 0;
  }
  var pieceRow = (piece, ids, bp) => ({
    chunkStart: piece.chunkStart,
    name: piece.name,
    fragStart: piece.fragStart,
    hapOffset: piece.hapOffset,
    piece: piece.piece,
    n: ids.length,
    steps: {
      ids: Int32Array.from(ids),
      rev: new Uint8Array(ids.length),
      refStarts: new Float64Array(ids.length).fill(Number.NaN),
      against: new Uint8Array(ids.length),
      bp: Int32Array.from(bp)
    }
  });
  var bpRow = (piece) => pieceRow(piece, [SKIPPED], [piece.hapBp]);
  function ownRunsRow(piece, runs, path, placeholder) {
    var _a, _b;
    const ids = [];
    const bp = [];
    const own = [];
    const nodes = /* @__PURE__ */ new Map();
    const add = (start, end, run) => {
      const id = run ? placeholder(start, end) : SKIPPED;
      if (run) {
        const atNodeEnd = run.trailing !== run.reversed;
        const i = atNodeEnd ? path.endingAt(run.pos) : path.startingAt(run.pos);
        if (i === void 0) {
          throw new WalkRowError(`a departure record of ${piece.name} ${run.trailing ? "leaves" : "rejoins"} at ${run.pos}, where the reference path of the tile holding its own steps has no node ${atNodeEnd ? "ending" : "starting"}`);
        }
        nodes.set(id, {
          refName: piece.name,
          start,
          end,
          rank: 1,
          passes: 0,
          placeholder: true
        });
        own.push({
          key: run.key,
          leave: run.trailing,
          from: ids.length,
          to: ids.length + 1
        });
      }
      ids.push(id);
      bp.push(end - start);
    };
    const leading = runs.find((run) => !run.trailing);
    const trailing = runs.find((run) => run.trailing);
    if (leading) {
      add(leading.start, leading.end, leading);
    }
    add((_a = leading === null || leading === void 0 ? void 0 : leading.end) !== null && _a !== void 0 ? _a : piece.hapOffset, (_b = trailing === null || trailing === void 0 ? void 0 : trailing.start) !== null && _b !== void 0 ? _b : piece.hapOffset + piece.hapBp);
    if (trailing) {
      add(trailing.start, trailing.end, trailing);
    }
    const row = {
      ...pieceRow(piece, ids, bp),
      abridged: piece.abridged,
      own
    };
    return { row, nodes };
  }
  function blocksOver(blocks, span) {
    let first = -1;
    let last = -1;
    for (let k = 0; k < blocks.begins.length; k++) {
      const lo = blockLow(blocks, k);
      if (lo < span.end && lo + blocks.lengths[k] > span.start) {
        first = first < 0 ? k : first;
        last = k;
      }
    }
    return { first, last };
  }
  function blocksPlaceholders(blocks, span) {
    const { first, last } = blocksOver(blocks, span);
    let placeholders = 0;
    for (let k = first + 1; k <= last; k++) {
      placeholders += blocks.off[k] > 0 ? 1 : 0;
    }
    return placeholders;
  }
  function blockRanges(blocks, path, row) {
    const count2 = blocks.begins.length;
    const from = new Int32Array(count2);
    const to = new Int32Array(count2);
    let low = Infinity;
    let high = -Infinity;
    for (let k = 0; k < count2; k++) {
      const length = blocks.lengths[k];
      const lo = blockLow(blocks, k);
      const i = path.startingAt(lo);
      const j = i === void 0 ? void 0 : path.past(i, length);
      if (i === void 0 || j === void 0 || j === i || path.end(j - 1) !== lo + length) {
        throw new WalkRowError(`block ${k} of ${row} covers no whole steps of its tile's reference path over [${lo}, ${lo + length})`);
      }
      from[k] = i;
      to[k] = j;
      low = Math.min(low, lo);
      high = Math.max(high, lo + length);
    }
    return { from, to, low, high };
  }
  function blockPositions(piece, blocks, path) {
    const { name: name2 } = piece;
    const { from, to, low, high } = blockRanges(blocks, path, `${name2}'s blocks row, piece ${piece.piece},`);
    if (low !== piece.span.start || high !== piece.span.end) {
      throw new WalkRowError(`${name2}'s blocks row, piece ${piece.piece}, spans [${low}, ${high}) and its abridged row [${piece.span.start}, ${piece.span.end})`);
    }
    return { from, to };
  }
  function acrossRows(rowStarts, path, from, to, links) {
    for (const b of rowStarts) {
      if (Math.min(from, to) < b && b <= Math.max(from, to)) {
        links.push(path.handles[b - 1], path.handles[b]);
      }
    }
  }
  function blockLinks(cols, path, rowStarts) {
    const blocks = parseBlocks(cols);
    const { from, to } = blockRanges(blocks, path, `${cols[4]}'s blocks row, piece ${cols[6]},`);
    const firstOf = (k) => blocks.against[k] === true ? path.handleAt(to[k] - 1, false) : path.handleAt(from[k], true);
    const lastOf = (k) => blocks.against[k] === true ? path.handleAt(from[k], false) : path.handleAt(to[k] - 1, true);
    const links = [];
    for (let k = 0; k < from.length; k++) {
      acrossRows(rowStarts, path, from[k], to[k] - 1, links);
      if (k > 0 && blocks.off[k] === 0) {
        links.push(lastOf(k - 1), firstOf(k));
      }
    }
    const ends = {
      name: cols[4],
      fragStart: +cols[5],
      piece: +cols[6],
      first: blocks.before > 0 ? -1 : firstOf(0),
      last: blocks.after > 0 ? -1 : lastOf(from.length - 1)
    };
    return { links, ends };
  }
  function tileLinks(rows, path) {
    var _a, _b, _c, _d;
    const links = [];
    const chain2 = (handles) => {
      for (let k = 1; k < handles.length; k++) {
        links.push(handles[k - 1], handles[k]);
      }
    };
    const rowStarts = [];
    let at2 = 0;
    const ends = [];
    for (const cols of refRows(rows)) {
      const handles = tokens(cols[9], { id: 0 }, []);
      chain2(handles);
      rowStarts.push(at2);
      at2 += handles.length;
      ends.push({
        name: cols[4],
        fragStart: +cols[5],
        piece: +cols[7],
        first: (_a = handles[0]) !== null && _a !== void 0 ? _a : -1,
        last: (_b = handles.at(-1)) !== null && _b !== void 0 ? _b : -1
      });
    }
    rowStarts.shift();
    const routes = [];
    const previous = { id: 0 };
    for (const cols of rows) {
      if (cols[3] === "route") {
        const entry2 = tokens(cols[4], previous, []);
        const interior = tokens(cols[5], previous, []);
        const exit2 = tokens(cols[6], previous, []);
        routes.push({ entry: (_c = entry2[0]) !== null && _c !== void 0 ? _c : NONE, interior, exit: (_d = exit2[0]) !== null && _d !== void 0 ? _d : NONE });
        chain2([...entry2, ...interior, ...exit2]);
      }
    }
    for (const cols of rows) {
      if (cols[3] === "walk") {
        const [start, startCopy] = parseCopy(cols[9]);
        let first = -1;
        let last = -1;
        traverse(path, routes, start, startCopy, parseChoices(cols[10]), +cols[8], {
          step: (handle) => {
            first = first < 0 ? handle : first;
            last = handle;
          },
          stretch: (from, to, forward2) => {
            last = path.handleAt(to, forward2);
            acrossRows(rowStarts, path, from, to, links);
          },
          route: (index, flip2) => {
            const route = routes[index];
            const n = route.interior.length;
            if (n > 0) {
              first = first < 0 ? interiorAt(route, flip2, 0) : first;
              last = interiorAt(route, flip2, n - 1);
            }
            return true;
          }
        });
        ends.push({
          name: cols[4],
          fragStart: +cols[5],
          piece: +cols[7],
          first,
          last
        });
      }
    }
    return { links, ends, rowStarts };
  }
  function unloadedRow(piece, blocks, path, over, core, placeholder) {
    const { name: name2, abridged } = piece;
    const count2 = blocks.begins.length;
    const { from, to } = blockPositions(piece, blocks, path);
    const inCore = (k) => core !== void 0 && k >= core[0] && k <= core[1];
    const joined = (k) => inCore(k - 1) || inCore(k) || jumpOver(blocks, k, over);
    const ids = [];
    const rev = [];
    const refStarts = [];
    const against = [];
    const bp = [];
    const nodes = /* @__PURE__ */ new Map();
    const { hapOffset } = piece;
    let hap = hapOffset;
    let skipped = 0;
    let omitted = false;
    const push = (id, reversed, refStart, opposed, length) => {
      ids.push(id);
      rev.push(reversed);
      refStarts.push(refStart);
      against.push(opposed);
      bp.push(length);
      hap += length;
    };
    const flush = () => {
      if (skipped > 0 || omitted) {
        const length = skipped;
        skipped = 0;
        omitted = false;
        push(SKIPPED, 0, Number.NaN, 0, length);
      }
    };
    const offR = (length) => {
      flush();
      const id = placeholder(hap, hap + length);
      nodes.set(id, {
        refName: name2,
        start: hap,
        end: hap + length,
        rank: 1,
        passes: 0,
        placeholder: true
      });
      push(id, 0, Number.NaN, 0, length);
    };
    const step2 = (i, reversed) => {
      flush();
      const h = path.handleAt(i, !reversed);
      push(idOf(h), h & 1, path.starts[i], reversed ? 1 : 0, path.end(i) - path.starts[i]);
    };
    const firstOf = (k) => blocks.against[k] ? to[k] - 1 : from[k];
    const lastOf = (k) => blocks.against[k] ? from[k] : to[k] - 1;
    if (blocks.before > 0) {
      offR(blocks.before);
    }
    for (let k = 0; k < count2; k++) {
      const reversed = blocks.against[k];
      const run = blocks.off[k];
      if (k > 0 && run > 0 && joined(k)) {
        offR(run);
      } else {
        skipped += run;
      }
      const size = to[k] - from[k];
      const needFirst = k === 0 || joined(k);
      const needLast = k === count2 - 1 || joined(k + 1);
      if (inCore(k)) {
        for (let i = firstOf(k); reversed ? i >= from[k] : i < to[k]; i += reversed ? -1 : 1) {
          step2(i, reversed);
        }
      } else {
        const firstBp = path.end(firstOf(k)) - path.starts[firstOf(k)];
        const lastBp = path.end(lastOf(k)) - path.starts[lastOf(k)];
        if (needFirst || size === 1 && needLast) {
          step2(firstOf(k), reversed);
        } else {
          skipped += firstBp;
          omitted = true;
        }
        if (size > 1) {
          skipped += blocks.lengths[k] - firstBp - lastBp;
          omitted || (omitted = size > 2);
          if (needLast) {
            step2(lastOf(k), reversed);
          } else {
            skipped += lastBp;
            omitted = true;
          }
        }
      }
    }
    flush();
    if (blocks.after > 0) {
      offR(blocks.after);
    }
    const n = ids.length;
    const row = {
      chunkStart: piece.chunkStart,
      name: name2,
      fragStart: piece.fragStart,
      hapOffset,
      piece: piece.piece,
      n,
      steps: {
        ids: Int32Array.from(ids),
        rev: Uint8Array.from(rev),
        refStarts: Float64Array.from(refStarts),
        against: Uint8Array.from(against),
        bp: Int32Array.from(bp)
      },
      abridged
    };
    return { row, nodes };
  }
  var refRows = (rows) => rows.filter((c) => c[3] === "ref").sort((a, b) => +a[6] - +b[6]);
  var tokenCount = (field) => field === "." ? 0 : field.split(",").length;
  function stepsOffR(choices, routes) {
    let interior = 0;
    let ends = 0;
    let sound = true;
    for (let k = 0; k < choices.length; k += 4) {
      const route = routes[choices[k]];
      if (route) {
        const flip2 = choices[k + 1] === 1;
        const noEntry = flip2 ? route.noExit : route.noEntry;
        const noExit = flip2 ? route.noEntry : route.noExit;
        const leading = k === 0 && noEntry;
        const trailing = !leading && noExit;
        sound && (sound = (leading || !noEntry) && (!trailing || k + 4 === choices.length));
        interior += route.interior;
        ends += leading || trailing ? route.interior : 0;
      } else {
        sound = false;
      }
    }
    return sound ? { interior, ends } : void 0;
  }
  var COUNTED_KINDS = /* @__PURE__ */ new Set(["ref", "walk", "abridged"]);
  function tileSteps(lines, keep) {
    var _a, _b, _c, _d, _e;
    const rows = lines.map((line) => line.split("	"));
    const routes = rows.filter((cols) => cols[3] === "route").map((cols) => {
      var _a2;
      return {
        noEntry: cols[4] === ".",
        interior: tokenCount((_a2 = cols[5]) !== null && _a2 !== void 0 ? _a2 : "."),
        noExit: cols[6] === "."
      };
    });
    const tally = { kept: 0, n: 0, interior: 0, blocks: false };
    let sound = true;
    for (const cols of rows) {
      const kind = cols[3];
      const name2 = cols[4];
      if (COUNTED_KINDS.has(kind) && ((_a = keep === null || keep === void 0 ? void 0 : keep(name2)) !== null && _a !== void 0 ? _a : true)) {
        if (kind === "ref") {
          const n = tokenCount((_b = cols[9]) !== null && _b !== void 0 ? _b : ".");
          tally.kept += n;
          tally.n += n;
        } else if (kind === "walk") {
          const n = Number(cols[8]);
          const off = stepsOffR(parseChoices((_c = cols[10]) !== null && _c !== void 0 ? _c : "."), routes);
          sound && (sound = off !== void 0 && n > off.interior);
          tally.kept += n - ((_d = off === null || off === void 0 ? void 0 : off.ends) !== null && _d !== void 0 ? _d : 0);
          tally.n += n;
          tally.interior += (_e = off === null || off === void 0 ? void 0 : off.interior) !== null && _e !== void 0 ? _e : 0;
        } else {
          sound && (sound = abridgedCounts(cols));
          tally.n += Math.max(Number(cols[8]), 1);
          tally.blocks = true;
        }
      }
    }
    return sound ? tally : void 0;
  }
  var takes = (cols, keep) => {
    var _a;
    return cols[3] === "abridged" && ((_a = keep === null || keep === void 0 ? void 0 : keep(cols[4])) !== null && _a !== void 0 ? _a : true);
  };
  function statedAbridgedSteps(lines, keep) {
    let steps2 = 0;
    for (const line of lines) {
      const cols = line.split("	", 9);
      const stated2 = takes(cols, keep) ? Number(cols[8]) : 0;
      steps2 += Number.isFinite(stated2) ? stated2 : 0;
    }
    return steps2;
  }
  function blocksSteps(lines, blocksLines, drawn, keep) {
    const kinds = /* @__PURE__ */ new Set(["ref", "abridged"]);
    const rows = lines.filter((line) => {
      var _a;
      return kinds.has((_a = line.split("	", 4)[3]) !== null && _a !== void 0 ? _a : "");
    }).map((line) => line.split("	"));
    const listed2 = new Map(blocksLines.map((line) => {
      const cols = line.split("	");
      return [`${cols[4]}	${cols[5]}	${cols[6]}`, cols];
    }));
    const inside = (blocks, k) => blockLow(blocks, k) >= drawn.start && blockLow(blocks, k) + blocks.lengths[k] <= drawn.end;
    let steps2 = 0;
    let sound = true;
    try {
      const { path } = chunkRef(rows);
      for (const cols of rows.filter((row) => takes(row, keep))) {
        const piece = abridgedPiece(cols, 0);
        const row = listed2.get(`${piece.name}	${piece.fragStart}	${piece.piece}`);
        const blocks = row ? parseBlocks(row) : void 0;
        if (blocks && blocks.before + blocks.bp + blocks.after === piece.hapBp) {
          const { from, to } = blockPositions(piece, blocks, path);
          for (let k = 0; k < from.length; k++) {
            if (inside(blocks, k)) {
              steps2 += to[k] - from[k];
              steps2 += k > 0 && blocks.off[k] > 0 && inside(blocks, k - 1) ? 1 : 0;
            }
          }
        } else {
          sound = false;
        }
      }
    } catch (error) {
      if (!(error instanceof WalkRowError)) {
        throw error;
      }
      sound = false;
    }
    return sound ? steps2 : void 0;
  }
  var deltaIds = (field, previous) => field === "." ? [] : field.split(",").map((token) => {
    const delta = Number.parseInt(token, 10);
    previous.id += (delta - (delta & 1)) / 2;
    return previous.id;
  });
  function tileNodeIds(lines, into) {
    const previous = { id: 0 };
    for (const line of lines) {
      const cols = line.split("	");
      const columns2 = cols[3] === "ref" ? [cols[9]] : cols[3] === "route" ? cols.slice(4, 7) : [];
      const from = cols[3] === "ref" ? { id: 0 } : previous;
      for (const field of columns2) {
        for (const id of deltaIds(field !== null && field !== void 0 ? field : ".", from)) {
          into.add(id);
        }
      }
    }
    return into;
  }
  function chunkRef(rows) {
    const path = new RefPath();
    const lengths = /* @__PURE__ */ new Map();
    for (const cols of refRows(rows)) {
      const handles = tokens(cols[9], { id: 0 }, []);
      const nodeLengths = numbers(cols[10]);
      path.add(handles, nodeLengths, +cols[6]);
      for (let k = 0; k < handles.length; k++) {
        lengths.set(idOf(handles[k]), nodeLengths[k]);
      }
    }
    return { path, lengths };
  }
  function decodeChunk(rows, tileStart, keep, withSequences = false, ref) {
    var _a, _b, _c, _d;
    const path = (_a = ref === null || ref === void 0 ? void 0 : ref.path) !== null && _a !== void 0 ? _a : new RefPath();
    const lengths = /* @__PURE__ */ new Map();
    const routes = [];
    const out = {
      sequences: /* @__PURE__ */ new Map(),
      rows: [],
      abridged: [],
      nodes: /* @__PURE__ */ new Map(),
      revisits: [],
      path
    };
    const placed2 = (id) => out.nodes.has(id) || (ref === null || ref === void 0 ? void 0 : ref.lengths.has(id)) === true;
    const previous = { id: 0 };
    for (const cols of ref ? [] : refRows(rows)) {
      const handles = tokens(cols[9], { id: 0 }, []);
      const nodeLengths = numbers(cols[10]);
      const passes = passCounts(cols, handles.length);
      const hapOffset = +cols[6];
      const first = path.starts.length;
      path.add(handles, nodeLengths, hapOffset);
      if (withSequences) {
        sliceBases(cols, 11, handles.map(idOf), nodeLengths, out.sequences);
      }
      let start = hapOffset;
      for (let k = 0; k < handles.length; k++) {
        const id = idOf(handles[k]);
        const length = nodeLengths[k];
        lengths.set(id, length);
        const node = {
          refName: cols[4],
          start,
          end: start + length,
          rank: 0,
          passes: passes[k],
          reversed: (handles[k] & 1) === 1
        };
        if (out.nodes.has(id)) {
          out.revisits.push({ id, ...node });
        } else {
          out.nodes.set(id, node);
        }
        start += length;
      }
      if (keep === void 0 || keep(cols[4])) {
        out.rows.push({
          chunkStart: tileStart,
          name: cols[4],
          fragStart: +cols[5],
          hapOffset,
          piece: +cols[7],
          n: handles.length,
          steps: {
            ids: Int32Array.from(handles, idOf),
            rev: Uint8Array.from(handles, (h) => h & 1),
            refStarts: Float64Array.from(path.starts.slice(first)),
            against: new Uint8Array(handles.length),
            bp: Int32Array.from(nodeLengths)
          }
        });
      }
    }
    for (const cols of rows) {
      if (cols[3] === "nodes") {
        const ids = numbers(cols[4]);
        const nodeLengths = numbers(cols[5]);
        let id = 0;
        for (let k = 0; k < ids.length; k++) {
          id = checkedId(id + ids[k]);
          ids[k] = id;
          lengths.set(id, nodeLengths[k]);
        }
        if (withSequences) {
          sliceBases(cols, 6, ids, nodeLengths, out.sequences);
        }
      } else if (cols[3] === "route") {
        const entry2 = tokens(cols[4], previous, []);
        const interior = tokens(cols[5], previous, []);
        const exit2 = tokens(cols[6], previous, []);
        routes.push({ entry: (_b = entry2[0]) !== null && _b !== void 0 ? _b : NONE, interior, exit: (_c = exit2[0]) !== null && _c !== void 0 ? _c : NONE });
      }
    }
    const routeOf = (index) => {
      const route = routes[index];
      if (!route) {
        throw new WalkRowError(`route ${index} is not in the chunk`);
      }
      return route;
    };
    for (const cols of rows) {
      if (cols[3] === "abridged") {
        const name3 = cols[4];
        if (keep === void 0 || keep(name3)) {
          out.abridged.push(abridgedPiece(cols, tileStart));
        }
        continue;
      }
      if (cols[3] !== "walk") {
        continue;
      }
      const name2 = cols[4];
      if (keep === void 0 || keep(name2)) {
        const choices = parseChoices(cols[10]);
        let interior = 0;
        for (let k = 0; k < choices.length; k += 4) {
          interior += routeOf(choices[k]).interior.length;
          for (const h of routeOf(choices[k]).interior) {
            const id = idOf(h);
            if (!placed2(id)) {
              const length = (_d = lengths.get(id)) !== null && _d !== void 0 ? _d : 0;
              out.nodes.set(id, {
                refName: name2,
                start: 0,
                end: length,
                rank: 1,
                passes: 0
              });
            }
          }
        }
        const steps2 = decodeWalk(path, routes, cols, choices, (id) => {
          var _a2, _b2;
          return (_b2 = (_a2 = lengths.get(id)) !== null && _a2 !== void 0 ? _a2 : ref === null || ref === void 0 ? void 0 : ref.lengths.get(id)) !== null && _b2 !== void 0 ? _b2 : -1;
        });
        const n = steps2.ids.length;
        out.rows.push({
          chunkStart: tileStart,
          name: name2,
          fragStart: +cols[5],
          hapOffset: +cols[6],
          piece: +cols[7],
          n,
          interior,
          steps: steps2,
          span: [+cols[1], +cols[2]]
        });
      }
    }
    return out;
  }
  function referenceNodes(rows) {
    const nodes = [];
    for (const cols of rows) {
      if (cols[3] !== "ref") {
        continue;
      }
      const handles = tokens(cols[9], { id: 0 }, []);
      const nodeLengths = numbers(cols[10]);
      const passes = passCounts(cols, handles.length);
      let start = +cols[6];
      for (let k = 0; k < handles.length; k++) {
        const length = nodeLengths[k];
        nodes.push({
          id: idOf(handles[k]),
          refName: cols[4],
          start,
          end: start + length,
          rank: 0,
          passes: passes[k],
          reversed: (handles[k] & 1) === 1
        });
        start += length;
      }
    }
    return nodes;
  }

  // node_modules/.pnpm/@gmod+bgzf-filehandle@6.9.0/node_modules/@gmod/bgzf-filehandle/esm/constants.js
  var MAX_BGZF_BLOCK_SIZE = 1 << 16;

  // node_modules/.pnpm/pako-esm2@2.0.2/node_modules/pako-esm2/esm/zlib/constants.js
  var Z_NO_FLUSH = 0;
  var Z_SYNC_FLUSH = 2;
  var Z_FINISH = 4;
  var Z_OK = 0;
  var Z_STREAM_END = 1;
  var Z_NEED_DICT = 2;
  var Z_BUF_ERROR = -5;

  // node_modules/.pnpm/pako-esm2@2.0.2/node_modules/pako-esm2/esm/utils/common.js
  function _has(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }
  function assign(obj) {
    var sources = Array.prototype.slice.call(arguments, 1);
    while (sources.length) {
      var source = sources.shift();
      if (!source) {
        continue;
      }
      if (typeof source !== "object") {
        throw new TypeError(source + "must be non-object");
      }
      for (var p in source) {
        if (_has(source, p)) {
          obj[p] = source[p];
        }
      }
    }
    return obj;
  }
  function shrinkBuf(buf, size) {
    if (buf.length === size) {
      return buf;
    }
    if (buf.subarray) {
      return buf.subarray(0, size);
    }
    buf.length = size;
    return buf;
  }
  var fnTyped = {
    arraySet: function(dest, src, src_offs, len, dest_offs) {
      if (src.subarray && dest.subarray) {
        dest.set(src.subarray(src_offs, src_offs + len), dest_offs);
        return;
      }
      for (var i = 0; i < len; i++) {
        dest[dest_offs + i] = src[src_offs + i];
      }
    },
    // Join array of chunks to single array.
    flattenChunks: function(chunks) {
      var i, l, len, pos, chunk, result;
      len = 0;
      for (i = 0, l = chunks.length; i < l; i++) {
        len += chunks[i].length;
      }
      result = new Uint8Array(len);
      pos = 0;
      for (i = 0, l = chunks.length; i < l; i++) {
        chunk = chunks[i];
        result.set(chunk, pos);
        pos += chunk.length;
      }
      return result;
    },
    Buf8: function(size) {
      return new Uint8Array(size);
    },
    Buf16: function(size) {
      return new Uint16Array(size);
    },
    Buf32: function(size) {
      return new Int32Array(size);
    }
  };
  var fnUntyped = {
    arraySet: function(dest, src, src_offs, len, dest_offs) {
      for (var i = 0; i < len; i++) {
        dest[dest_offs + i] = src[src_offs + i];
      }
    },
    // Join array of chunks to single array.
    flattenChunks: function(chunks) {
      return [].concat.apply([], chunks);
    },
    Buf8: function(size) {
      return new Array(size);
    },
    Buf16: function(size) {
      return new Array(size);
    },
    Buf32: function(size) {
      return new Array(size);
    }
  };
  var typedOK = () => {
    const supported = typeof Uint8Array !== "undefined" && typeof Uint16Array !== "undefined" && typeof Int32Array !== "undefined";
    typedOK = () => supported;
    return supported;
  };
  var arraySet = (dest, src, src_offs, len, dest_offs) => {
    arraySet = typedOK() ? fnTyped.arraySet : fnUntyped.arraySet;
    return arraySet(dest, src, src_offs, len, dest_offs);
  };
  var flattenChunks = (chunks) => {
    flattenChunks = typedOK() ? fnTyped.flattenChunks : fnUntyped.flattenChunks;
    return flattenChunks(chunks);
  };
  var Buf8 = (size) => {
    Buf8 = typedOK() ? fnTyped.Buf8 : fnUntyped.Buf8;
    return Buf8(size);
  };
  var Buf16 = (size) => {
    Buf16 = typedOK() ? fnTyped.Buf16 : fnUntyped.Buf16;
    return Buf16(size);
  };
  var Buf32 = (size) => {
    Buf32 = typedOK() ? fnTyped.Buf32 : fnUntyped.Buf32;
    return Buf32(size);
  };

  // node_modules/.pnpm/pako-esm2@2.0.2/node_modules/pako-esm2/esm/utils/strings.js
  var strApplyOK = function() {
    let result = true;
    try {
      String.fromCharCode.apply(null, [0]);
    } catch (_) {
      result = false;
    }
    strApplyOK = () => result;
    return result;
  };
  var strApplyUintOK = function() {
    let result = true;
    try {
      String.fromCharCode.apply(null, new Uint8Array(1));
    } catch (_) {
      result = false;
    }
    strApplyUintOK = () => result;
    return result;
  };
  var utf8len = function(c) {
    var table = Buf8(256);
    for (var q = 0; q < 256; q++) {
      table[q] = q >= 252 ? 6 : q >= 248 ? 5 : q >= 240 ? 4 : q >= 224 ? 3 : q >= 192 ? 2 : 1;
    }
    table[254] = table[254] = 1;
    utf8len = (arg) => table[arg];
    return table[c];
  };
  function string2buf(str) {
    var buf, c, c2, m_pos, i, str_len = str.length, buf_len = 0;
    for (m_pos = 0; m_pos < str_len; m_pos++) {
      c = str.charCodeAt(m_pos);
      if ((c & 64512) === 55296 && m_pos + 1 < str_len) {
        c2 = str.charCodeAt(m_pos + 1);
        if ((c2 & 64512) === 56320) {
          c = 65536 + (c - 55296 << 10) + (c2 - 56320);
          m_pos++;
        }
      }
      buf_len += c < 128 ? 1 : c < 2048 ? 2 : c < 65536 ? 3 : 4;
    }
    buf = new Uint8Array(buf_len);
    for (i = 0, m_pos = 0; i < buf_len; m_pos++) {
      c = str.charCodeAt(m_pos);
      if ((c & 64512) === 55296 && m_pos + 1 < str_len) {
        c2 = str.charCodeAt(m_pos + 1);
        if ((c2 & 64512) === 56320) {
          c = 65536 + (c - 55296 << 10) + (c2 - 56320);
          m_pos++;
        }
      }
      if (c < 128) {
        buf[i++] = c;
      } else if (c < 2048) {
        buf[i++] = 192 | c >>> 6;
        buf[i++] = 128 | c & 63;
      } else if (c < 65536) {
        buf[i++] = 224 | c >>> 12;
        buf[i++] = 128 | c >>> 6 & 63;
        buf[i++] = 128 | c & 63;
      } else {
        buf[i++] = 240 | c >>> 18;
        buf[i++] = 128 | c >>> 12 & 63;
        buf[i++] = 128 | c >>> 6 & 63;
        buf[i++] = 128 | c & 63;
      }
    }
    return buf;
  }
  function _buf2binstring(buf, len) {
    if (len < 65534) {
      if (buf.subarray && strApplyUintOK() || !buf.subarray && strApplyOK()) {
        return String.fromCharCode.apply(null, shrinkBuf(buf, len));
      }
    }
    var result = "";
    for (var i = 0; i < len; i++) {
      result += String.fromCharCode(buf[i]);
    }
    return result;
  }
  function binstring2buf(str) {
    var buf = new Uint8Array(str.length);
    for (var i = 0, len = buf.length; i < len; i++) {
      buf[i] = str.charCodeAt(i);
    }
    return buf;
  }
  function buf2string(buf, max) {
    var i, out, c, c_len;
    var len = max || buf.length;
    var utf16buf = new Array(len * 2);
    for (out = 0, i = 0; i < len; ) {
      c = buf[i++];
      if (c < 128) {
        utf16buf[out++] = c;
        continue;
      }
      c_len = utf8len(c);
      if (c_len > 4) {
        utf16buf[out++] = 65533;
        i += c_len - 1;
        continue;
      }
      c &= c_len === 2 ? 31 : c_len === 3 ? 15 : 7;
      while (c_len > 1 && i < len) {
        c = c << 6 | buf[i++] & 63;
        c_len--;
      }
      if (c_len > 1) {
        utf16buf[out++] = 65533;
        continue;
      }
      if (c < 65536) {
        utf16buf[out++] = c;
      } else {
        c -= 65536;
        utf16buf[out++] = 55296 | c >> 10 & 1023;
        utf16buf[out++] = 56320 | c & 1023;
      }
    }
    return _buf2binstring(utf16buf, out);
  }
  function utf8border(buf, max) {
    var pos;
    max = max || buf.length;
    if (max > buf.length) {
      max = buf.length;
    }
    pos = max - 1;
    while (pos >= 0 && (buf[pos] & 192) === 128) {
      pos--;
    }
    if (pos < 0) {
      return max;
    }
    if (pos === 0) {
      return max;
    }
    return pos + utf8len(buf[pos]) > max ? pos : max;
  }

  // node_modules/.pnpm/pako-esm2@2.0.2/node_modules/pako-esm2/esm/zlib/gzheader.js
  function GZheader() {
    this.text = 0;
    this.time = 0;
    this.xflags = 0;
    this.os = 0;
    this.extra = null;
    this.extra_len = 0;
    this.name = "";
    this.comment = "";
    this.hcrc = 0;
    this.done = false;
  }

  // node_modules/.pnpm/pako-esm2@2.0.2/node_modules/pako-esm2/esm/zlib/adler32.js
  function adler32(adler, buf, len, pos) {
    var s1 = adler & 65535 | 0, s2 = adler >>> 16 & 65535 | 0, n = 0;
    while (len !== 0) {
      n = len > 2e3 ? 2e3 : len;
      len -= n;
      do {
        s1 = s1 + buf[pos++] | 0;
        s2 = s2 + s1 | 0;
      } while (--n);
      s1 %= 65521;
      s2 %= 65521;
    }
    return s1 | s2 << 16 | 0;
  }

  // node_modules/.pnpm/pako-esm2@2.0.2/node_modules/pako-esm2/esm/zlib/crc32.js
  function makeTable() {
    var c, table = [];
    for (var n = 0; n < 256; n++) {
      c = n;
      for (var k = 0; k < 8; k++) {
        c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
      }
      table[n] = c;
    }
    return table;
  }
  var crcTable = function() {
    const table = makeTable();
    crcTable = () => table;
    return table;
  };
  function crc32(crc, buf, len, pos) {
    var t = crcTable(), end = pos + len;
    crc ^= -1;
    for (var i = pos; i < end; i++) {
      crc = crc >>> 8 ^ t[(crc ^ buf[i]) & 255];
    }
    return crc ^ -1;
  }

  // node_modules/.pnpm/pako-esm2@2.0.2/node_modules/pako-esm2/esm/zlib/inffast.js
  var BAD = 30;
  var TYPE = 12;
  function inflate_fast(strm, start) {
    var state;
    var _in;
    var last;
    var _out;
    var beg;
    var end;
    var dmax;
    var wsize;
    var whave;
    var wnext;
    var s_window;
    var hold;
    var bits;
    var lcode;
    var dcode;
    var lmask;
    var dmask;
    var here;
    var op;
    var len;
    var dist;
    var from;
    var from_source;
    var input, output;
    state = strm.state;
    _in = strm.next_in;
    input = strm.input;
    last = _in + (strm.avail_in - 5);
    _out = strm.next_out;
    output = strm.output;
    beg = _out - (start - strm.avail_out);
    end = _out + (strm.avail_out - 257);
    dmax = state.dmax;
    wsize = state.wsize;
    whave = state.whave;
    wnext = state.wnext;
    s_window = state.window;
    hold = state.hold;
    bits = state.bits;
    lcode = state.lencode;
    dcode = state.distcode;
    lmask = (1 << state.lenbits) - 1;
    dmask = (1 << state.distbits) - 1;
    top: do {
      if (bits < 15) {
        hold += input[_in++] << bits;
        bits += 8;
        hold += input[_in++] << bits;
        bits += 8;
      }
      here = lcode[hold & lmask];
      dolen: for (; ; ) {
        op = here >>> 24;
        hold >>>= op;
        bits -= op;
        op = here >>> 16 & 255;
        if (op === 0) {
          output[_out++] = here & 65535;
        } else if (op & 16) {
          len = here & 65535;
          op &= 15;
          if (op) {
            if (bits < op) {
              hold += input[_in++] << bits;
              bits += 8;
            }
            len += hold & (1 << op) - 1;
            hold >>>= op;
            bits -= op;
          }
          if (bits < 15) {
            hold += input[_in++] << bits;
            bits += 8;
            hold += input[_in++] << bits;
            bits += 8;
          }
          here = dcode[hold & dmask];
          dodist: for (; ; ) {
            op = here >>> 24;
            hold >>>= op;
            bits -= op;
            op = here >>> 16 & 255;
            if (op & 16) {
              dist = here & 65535;
              op &= 15;
              if (bits < op) {
                hold += input[_in++] << bits;
                bits += 8;
                if (bits < op) {
                  hold += input[_in++] << bits;
                  bits += 8;
                }
              }
              dist += hold & (1 << op) - 1;
              if (dist > dmax) {
                strm.msg = "invalid distance too far back";
                state.mode = BAD;
                break top;
              }
              hold >>>= op;
              bits -= op;
              op = _out - beg;
              if (dist > op) {
                op = dist - op;
                if (op > whave) {
                  if (state.sane) {
                    strm.msg = "invalid distance too far back";
                    state.mode = BAD;
                    break top;
                  }
                }
                from = 0;
                from_source = s_window;
                if (wnext === 0) {
                  from += wsize - op;
                  if (op < len) {
                    len -= op;
                    do {
                      output[_out++] = s_window[from++];
                    } while (--op);
                    from = _out - dist;
                    from_source = output;
                  }
                } else if (wnext < op) {
                  from += wsize + wnext - op;
                  op -= wnext;
                  if (op < len) {
                    len -= op;
                    do {
                      output[_out++] = s_window[from++];
                    } while (--op);
                    from = 0;
                    if (wnext < len) {
                      op = wnext;
                      len -= op;
                      do {
                        output[_out++] = s_window[from++];
                      } while (--op);
                      from = _out - dist;
                      from_source = output;
                    }
                  }
                } else {
                  from += wnext - op;
                  if (op < len) {
                    len -= op;
                    do {
                      output[_out++] = s_window[from++];
                    } while (--op);
                    from = _out - dist;
                    from_source = output;
                  }
                }
                while (len > 2) {
                  output[_out++] = from_source[from++];
                  output[_out++] = from_source[from++];
                  output[_out++] = from_source[from++];
                  len -= 3;
                }
                if (len) {
                  output[_out++] = from_source[from++];
                  if (len > 1) {
                    output[_out++] = from_source[from++];
                  }
                }
              } else {
                from = _out - dist;
                do {
                  output[_out++] = output[from++];
                  output[_out++] = output[from++];
                  output[_out++] = output[from++];
                  len -= 3;
                } while (len > 2);
                if (len) {
                  output[_out++] = output[from++];
                  if (len > 1) {
                    output[_out++] = output[from++];
                  }
                }
              }
            } else if ((op & 64) === 0) {
              here = dcode[(here & 65535) + (hold & (1 << op) - 1)];
              continue dodist;
            } else {
              strm.msg = "invalid distance code";
              state.mode = BAD;
              break top;
            }
            break;
          }
        } else if ((op & 64) === 0) {
          here = lcode[(here & 65535) + (hold & (1 << op) - 1)];
          continue dolen;
        } else if (op & 32) {
          state.mode = TYPE;
          break top;
        } else {
          strm.msg = "invalid literal/length code";
          state.mode = BAD;
          break top;
        }
        break;
      }
    } while (_in < last && _out < end);
    len = bits >> 3;
    _in -= len;
    bits -= len << 3;
    hold &= (1 << bits) - 1;
    strm.next_in = _in;
    strm.next_out = _out;
    strm.avail_in = _in < last ? 5 + (last - _in) : 5 - (_in - last);
    strm.avail_out = _out < end ? 257 + (end - _out) : 257 - (_out - end);
    state.hold = hold;
    state.bits = bits;
    return;
  }

  // node_modules/.pnpm/pako-esm2@2.0.2/node_modules/pako-esm2/esm/zlib/inftrees.js
  var MAXBITS = 15;
  var ENOUGH_LENS = 852;
  var ENOUGH_DISTS = 592;
  var CODES = 0;
  var LENS = 1;
  var DISTS = 2;
  var lbase = [
    /* Length codes 257..285 base */
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    13,
    15,
    17,
    19,
    23,
    27,
    31,
    35,
    43,
    51,
    59,
    67,
    83,
    99,
    115,
    131,
    163,
    195,
    227,
    258,
    0,
    0
  ];
  var lext = [
    /* Length codes 257..285 extra */
    16,
    16,
    16,
    16,
    16,
    16,
    16,
    16,
    17,
    17,
    17,
    17,
    18,
    18,
    18,
    18,
    19,
    19,
    19,
    19,
    20,
    20,
    20,
    20,
    21,
    21,
    21,
    21,
    16,
    72,
    78
  ];
  var dbase = [
    /* Distance codes 0..29 base */
    1,
    2,
    3,
    4,
    5,
    7,
    9,
    13,
    17,
    25,
    33,
    49,
    65,
    97,
    129,
    193,
    257,
    385,
    513,
    769,
    1025,
    1537,
    2049,
    3073,
    4097,
    6145,
    8193,
    12289,
    16385,
    24577,
    0,
    0
  ];
  var dext = [
    /* Distance codes 0..29 extra */
    16,
    16,
    16,
    16,
    17,
    17,
    18,
    18,
    19,
    19,
    20,
    20,
    21,
    21,
    22,
    22,
    23,
    23,
    24,
    24,
    25,
    25,
    26,
    26,
    27,
    27,
    28,
    28,
    29,
    29,
    64,
    64
  ];
  function inflate_table(type, lens, lens_index, codes, table, table_index, work, opts) {
    var bits = opts.bits;
    var len = 0;
    var sym = 0;
    var min = 0, max = 0;
    var root = 0;
    var curr = 0;
    var drop = 0;
    var left = 0;
    var used = 0;
    var huff = 0;
    var incr;
    var fill;
    var low;
    var mask;
    var next;
    var base = null;
    var base_index = 0;
    var end;
    var count2 = Buf16(MAXBITS + 1);
    var offs = Buf16(MAXBITS + 1);
    var extra = null;
    var extra_index = 0;
    var here_bits, here_op, here_val;
    for (len = 0; len <= MAXBITS; len++) {
      count2[len] = 0;
    }
    for (sym = 0; sym < codes; sym++) {
      count2[lens[lens_index + sym]]++;
    }
    root = bits;
    for (max = MAXBITS; max >= 1; max--) {
      if (count2[max] !== 0) {
        break;
      }
    }
    if (root > max) {
      root = max;
    }
    if (max === 0) {
      table[table_index++] = 1 << 24 | 64 << 16 | 0;
      table[table_index++] = 1 << 24 | 64 << 16 | 0;
      opts.bits = 1;
      return 0;
    }
    for (min = 1; min < max; min++) {
      if (count2[min] !== 0) {
        break;
      }
    }
    if (root < min) {
      root = min;
    }
    left = 1;
    for (len = 1; len <= MAXBITS; len++) {
      left <<= 1;
      left -= count2[len];
      if (left < 0) {
        return -1;
      }
    }
    if (left > 0 && (type === CODES || max !== 1)) {
      return -1;
    }
    offs[1] = 0;
    for (len = 1; len < MAXBITS; len++) {
      offs[len + 1] = offs[len] + count2[len];
    }
    for (sym = 0; sym < codes; sym++) {
      if (lens[lens_index + sym] !== 0) {
        work[offs[lens[lens_index + sym]]++] = sym;
      }
    }
    if (type === CODES) {
      base = extra = work;
      end = 19;
    } else if (type === LENS) {
      base = lbase;
      base_index -= 257;
      extra = lext;
      extra_index -= 257;
      end = 256;
    } else {
      base = dbase;
      extra = dext;
      end = -1;
    }
    huff = 0;
    sym = 0;
    len = min;
    next = table_index;
    curr = root;
    drop = 0;
    low = -1;
    used = 1 << root;
    mask = used - 1;
    if (type === LENS && used > ENOUGH_LENS || type === DISTS && used > ENOUGH_DISTS) {
      return 1;
    }
    for (; ; ) {
      here_bits = len - drop;
      if (work[sym] < end) {
        here_op = 0;
        here_val = work[sym];
      } else if (work[sym] > end) {
        here_op = extra[extra_index + work[sym]];
        here_val = base[base_index + work[sym]];
      } else {
        here_op = 32 + 64;
        here_val = 0;
      }
      incr = 1 << len - drop;
      fill = 1 << curr;
      min = fill;
      do {
        fill -= incr;
        table[next + (huff >> drop) + fill] = here_bits << 24 | here_op << 16 | here_val | 0;
      } while (fill !== 0);
      incr = 1 << len - 1;
      while (huff & incr) {
        incr >>= 1;
      }
      if (incr !== 0) {
        huff &= incr - 1;
        huff += incr;
      } else {
        huff = 0;
      }
      sym++;
      if (--count2[len] === 0) {
        if (len === max) {
          break;
        }
        len = lens[lens_index + work[sym]];
      }
      if (len > root && (huff & mask) !== low) {
        if (drop === 0) {
          drop = root;
        }
        next += min;
        curr = len - drop;
        left = 1 << curr;
        while (curr + drop < max) {
          left -= count2[curr + drop];
          if (left <= 0) {
            break;
          }
          curr++;
          left <<= 1;
        }
        used += 1 << curr;
        if (type === LENS && used > ENOUGH_LENS || type === DISTS && used > ENOUGH_DISTS) {
          return 1;
        }
        low = huff & mask;
        table[low] = root << 24 | curr << 16 | next - table_index | 0;
      }
    }
    if (huff !== 0) {
      table[next + huff] = len - drop << 24 | 64 << 16 | 0;
    }
    opts.bits = root;
    return 0;
  }

  // node_modules/.pnpm/pako-esm2@2.0.2/node_modules/pako-esm2/esm/zlib/inflate.js
  var CODES2 = 0;
  var LENS2 = 1;
  var DISTS2 = 2;
  var Z_FINISH2 = 4;
  var Z_BLOCK = 5;
  var Z_TREES = 6;
  var Z_OK2 = 0;
  var Z_STREAM_END2 = 1;
  var Z_NEED_DICT2 = 2;
  var Z_STREAM_ERROR = -2;
  var Z_DATA_ERROR = -3;
  var Z_MEM_ERROR = -4;
  var Z_BUF_ERROR2 = -5;
  var Z_DEFLATED = 8;
  var HEAD = 1;
  var FLAGS = 2;
  var TIME = 3;
  var OS = 4;
  var EXLEN = 5;
  var EXTRA = 6;
  var NAME = 7;
  var COMMENT = 8;
  var HCRC = 9;
  var DICTID = 10;
  var DICT = 11;
  var TYPE2 = 12;
  var TYPEDO = 13;
  var STORED = 14;
  var COPY_ = 15;
  var COPY = 16;
  var TABLE = 17;
  var LENLENS = 18;
  var CODELENS = 19;
  var LEN_ = 20;
  var LEN = 21;
  var LENEXT = 22;
  var DIST = 23;
  var DISTEXT = 24;
  var MATCH = 25;
  var LIT = 26;
  var CHECK = 27;
  var LENGTH = 28;
  var DONE = 29;
  var BAD2 = 30;
  var MEM = 31;
  var SYNC = 32;
  var ENOUGH_LENS2 = 852;
  var ENOUGH_DISTS2 = 592;
  function zswap32(q) {
    return (q >>> 24 & 255) + (q >>> 8 & 65280) + ((q & 65280) << 8) + ((q & 255) << 24);
  }
  function InflateState() {
    this.mode = 0;
    this.last = false;
    this.wrap = 0;
    this.havedict = false;
    this.flags = 0;
    this.dmax = 0;
    this.check = 0;
    this.total = 0;
    this.head = null;
    this.wbits = 0;
    this.wsize = 0;
    this.whave = 0;
    this.wnext = 0;
    this.window = null;
    this.hold = 0;
    this.bits = 0;
    this.length = 0;
    this.offset = 0;
    this.extra = 0;
    this.lencode = null;
    this.distcode = null;
    this.lenbits = 0;
    this.distbits = 0;
    this.ncode = 0;
    this.nlen = 0;
    this.ndist = 0;
    this.have = 0;
    this.next = null;
    this.lens = Buf16(320);
    this.work = Buf16(288);
    this.lendyn = null;
    this.distdyn = null;
    this.sane = 0;
    this.back = 0;
    this.was = 0;
  }
  function inflateResetKeep(strm) {
    var state;
    if (!strm || !strm.state) {
      return Z_STREAM_ERROR;
    }
    state = strm.state;
    strm.total_in = strm.total_out = state.total = 0;
    strm.msg = "";
    if (state.wrap) {
      strm.adler = state.wrap & 1;
    }
    state.mode = HEAD;
    state.last = 0;
    state.havedict = 0;
    state.dmax = 32768;
    state.head = null;
    state.hold = 0;
    state.bits = 0;
    state.lencode = state.lendyn = Buf32(ENOUGH_LENS2);
    state.distcode = state.distdyn = Buf32(ENOUGH_DISTS2);
    state.sane = 1;
    state.back = -1;
    return Z_OK2;
  }
  function inflateReset(strm) {
    var state;
    if (!strm || !strm.state) {
      return Z_STREAM_ERROR;
    }
    state = strm.state;
    state.wsize = 0;
    state.whave = 0;
    state.wnext = 0;
    return inflateResetKeep(strm);
  }
  function inflateReset2(strm, windowBits) {
    var wrap;
    var state;
    if (!strm || !strm.state) {
      return Z_STREAM_ERROR;
    }
    state = strm.state;
    if (windowBits < 0) {
      wrap = 0;
      windowBits = -windowBits;
    } else {
      wrap = (windowBits >> 4) + 1;
      if (windowBits < 48) {
        windowBits &= 15;
      }
    }
    if (windowBits && (windowBits < 8 || windowBits > 15)) {
      return Z_STREAM_ERROR;
    }
    if (state.window !== null && state.wbits !== windowBits) {
      state.window = null;
    }
    state.wrap = wrap;
    state.wbits = windowBits;
    return inflateReset(strm);
  }
  function inflateInit2(strm, windowBits) {
    var ret;
    var state;
    if (!strm) {
      return Z_STREAM_ERROR;
    }
    state = new InflateState();
    strm.state = state;
    state.window = null;
    ret = inflateReset2(strm, windowBits);
    if (ret !== Z_OK2) {
      strm.state = null;
    }
    return ret;
  }
  var virgin = true;
  var lenfix;
  var distfix;
  function fixedtables(state) {
    if (virgin) {
      var sym;
      lenfix = Buf32(512);
      distfix = Buf32(32);
      sym = 0;
      while (sym < 144) {
        state.lens[sym++] = 8;
      }
      while (sym < 256) {
        state.lens[sym++] = 9;
      }
      while (sym < 280) {
        state.lens[sym++] = 7;
      }
      while (sym < 288) {
        state.lens[sym++] = 8;
      }
      inflate_table(LENS2, state.lens, 0, 288, lenfix, 0, state.work, { bits: 9 });
      sym = 0;
      while (sym < 32) {
        state.lens[sym++] = 5;
      }
      inflate_table(DISTS2, state.lens, 0, 32, distfix, 0, state.work, {
        bits: 5
      });
      virgin = false;
    }
    state.lencode = lenfix;
    state.lenbits = 9;
    state.distcode = distfix;
    state.distbits = 5;
  }
  function updatewindow(strm, src, end, copy) {
    var dist;
    var state = strm.state;
    if (state.window === null) {
      state.wsize = 1 << state.wbits;
      state.wnext = 0;
      state.whave = 0;
      state.window = Buf8(state.wsize);
    }
    if (copy >= state.wsize) {
      arraySet(state.window, src, end - state.wsize, state.wsize, 0);
      state.wnext = 0;
      state.whave = state.wsize;
    } else {
      dist = state.wsize - state.wnext;
      if (dist > copy) {
        dist = copy;
      }
      arraySet(state.window, src, end - copy, dist, state.wnext);
      copy -= dist;
      if (copy) {
        arraySet(state.window, src, end - copy, copy, 0);
        state.wnext = copy;
        state.whave = state.wsize;
      } else {
        state.wnext += dist;
        if (state.wnext === state.wsize) {
          state.wnext = 0;
        }
        if (state.whave < state.wsize) {
          state.whave += dist;
        }
      }
    }
    return 0;
  }
  function inflate(strm, flush) {
    var state;
    var input, output;
    var next;
    var put;
    var have, left;
    var hold;
    var bits;
    var _in, _out;
    var copy;
    var from;
    var from_source;
    var here = 0;
    var here_bits, here_op, here_val;
    var last_bits, last_op, last_val;
    var len;
    var ret;
    var hbuf = Buf8(4);
    var opts;
    var n;
    var order = (
      /* permutation of code lengths */
      [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]
    );
    if (!strm || !strm.state || !strm.output || !strm.input && strm.avail_in !== 0) {
      return Z_STREAM_ERROR;
    }
    state = strm.state;
    if (state.mode === TYPE2) {
      state.mode = TYPEDO;
    }
    put = strm.next_out;
    output = strm.output;
    left = strm.avail_out;
    next = strm.next_in;
    input = strm.input;
    have = strm.avail_in;
    hold = state.hold;
    bits = state.bits;
    _in = have;
    _out = left;
    ret = Z_OK2;
    inf_leave: for (; ; ) {
      switch (state.mode) {
        case HEAD:
          if (state.wrap === 0) {
            state.mode = TYPEDO;
            break;
          }
          while (bits < 16) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if (state.wrap & 2 && hold === 35615) {
            state.check = 0;
            hbuf[0] = hold & 255;
            hbuf[1] = hold >>> 8 & 255;
            state.check = crc32(state.check, hbuf, 2, 0);
            hold = 0;
            bits = 0;
            state.mode = FLAGS;
            break;
          }
          state.flags = 0;
          if (state.head) {
            state.head.done = false;
          }
          if (!(state.wrap & 1) || (((hold & 255) << 8) + (hold >> 8)) % 31) {
            strm.msg = "incorrect header check";
            state.mode = BAD2;
            break;
          }
          if ((hold & 15) !== Z_DEFLATED) {
            strm.msg = "unknown compression method";
            state.mode = BAD2;
            break;
          }
          hold >>>= 4;
          bits -= 4;
          len = (hold & 15) + 8;
          if (state.wbits === 0) {
            state.wbits = len;
          } else if (len > state.wbits) {
            strm.msg = "invalid window size";
            state.mode = BAD2;
            break;
          }
          state.dmax = 1 << len;
          strm.adler = state.check = 1;
          state.mode = hold & 512 ? DICTID : TYPE2;
          hold = 0;
          bits = 0;
          break;
        case FLAGS:
          while (bits < 16) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          state.flags = hold;
          if ((state.flags & 255) !== Z_DEFLATED) {
            strm.msg = "unknown compression method";
            state.mode = BAD2;
            break;
          }
          if (state.flags & 57344) {
            strm.msg = "unknown header flags set";
            state.mode = BAD2;
            break;
          }
          if (state.head) {
            state.head.text = hold >> 8 & 1;
          }
          if (state.flags & 512) {
            hbuf[0] = hold & 255;
            hbuf[1] = hold >>> 8 & 255;
            state.check = crc32(state.check, hbuf, 2, 0);
          }
          hold = 0;
          bits = 0;
          state.mode = TIME;
        /* falls through */
        case TIME:
          while (bits < 32) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if (state.head) {
            state.head.time = hold;
          }
          if (state.flags & 512) {
            hbuf[0] = hold & 255;
            hbuf[1] = hold >>> 8 & 255;
            hbuf[2] = hold >>> 16 & 255;
            hbuf[3] = hold >>> 24 & 255;
            state.check = crc32(state.check, hbuf, 4, 0);
          }
          hold = 0;
          bits = 0;
          state.mode = OS;
        /* falls through */
        case OS:
          while (bits < 16) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if (state.head) {
            state.head.xflags = hold & 255;
            state.head.os = hold >> 8;
          }
          if (state.flags & 512) {
            hbuf[0] = hold & 255;
            hbuf[1] = hold >>> 8 & 255;
            state.check = crc32(state.check, hbuf, 2, 0);
          }
          hold = 0;
          bits = 0;
          state.mode = EXLEN;
        /* falls through */
        case EXLEN:
          if (state.flags & 1024) {
            while (bits < 16) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.length = hold;
            if (state.head) {
              state.head.extra_len = hold;
            }
            if (state.flags & 512) {
              hbuf[0] = hold & 255;
              hbuf[1] = hold >>> 8 & 255;
              state.check = crc32(state.check, hbuf, 2, 0);
            }
            hold = 0;
            bits = 0;
          } else if (state.head) {
            state.head.extra = null;
          }
          state.mode = EXTRA;
        /* falls through */
        case EXTRA:
          if (state.flags & 1024) {
            copy = state.length;
            if (copy > have) {
              copy = have;
            }
            if (copy) {
              if (state.head) {
                len = state.head.extra_len - state.length;
                if (!state.head.extra) {
                  state.head.extra = new Array(state.head.extra_len);
                }
                arraySet(
                  state.head.extra,
                  input,
                  next,
                  // extra field is limited to 65536 bytes
                  // - no need for additional size check
                  copy,
                  /*len + copy > state.head.extra_max - len ? state.head.extra_max : copy,*/
                  len
                );
              }
              if (state.flags & 512) {
                state.check = crc32(state.check, input, copy, next);
              }
              have -= copy;
              next += copy;
              state.length -= copy;
            }
            if (state.length) {
              break inf_leave;
            }
          }
          state.length = 0;
          state.mode = NAME;
        /* falls through */
        case NAME:
          if (state.flags & 2048) {
            if (have === 0) {
              break inf_leave;
            }
            copy = 0;
            do {
              len = input[next + copy++];
              if (state.head && len && state.length < 65536) {
                state.head.name += String.fromCharCode(len);
              }
            } while (len && copy < have);
            if (state.flags & 512) {
              state.check = crc32(state.check, input, copy, next);
            }
            have -= copy;
            next += copy;
            if (len) {
              break inf_leave;
            }
          } else if (state.head) {
            state.head.name = null;
          }
          state.length = 0;
          state.mode = COMMENT;
        /* falls through */
        case COMMENT:
          if (state.flags & 4096) {
            if (have === 0) {
              break inf_leave;
            }
            copy = 0;
            do {
              len = input[next + copy++];
              if (state.head && len && state.length < 65536) {
                state.head.comment += String.fromCharCode(len);
              }
            } while (len && copy < have);
            if (state.flags & 512) {
              state.check = crc32(state.check, input, copy, next);
            }
            have -= copy;
            next += copy;
            if (len) {
              break inf_leave;
            }
          } else if (state.head) {
            state.head.comment = null;
          }
          state.mode = HCRC;
        /* falls through */
        case HCRC:
          if (state.flags & 512) {
            while (bits < 16) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (hold !== (state.check & 65535)) {
              strm.msg = "header crc mismatch";
              state.mode = BAD2;
              break;
            }
            hold = 0;
            bits = 0;
          }
          if (state.head) {
            state.head.hcrc = state.flags >> 9 & 1;
            state.head.done = true;
          }
          strm.adler = state.check = 0;
          state.mode = TYPE2;
          break;
        case DICTID:
          while (bits < 32) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          strm.adler = state.check = zswap32(hold);
          hold = 0;
          bits = 0;
          state.mode = DICT;
        /* falls through */
        case DICT:
          if (state.havedict === 0) {
            strm.next_out = put;
            strm.avail_out = left;
            strm.next_in = next;
            strm.avail_in = have;
            state.hold = hold;
            state.bits = bits;
            return Z_NEED_DICT2;
          }
          strm.adler = state.check = 1;
          state.mode = TYPE2;
        /* falls through */
        case TYPE2:
          if (flush === Z_BLOCK || flush === Z_TREES) {
            break inf_leave;
          }
        /* falls through */
        case TYPEDO:
          if (state.last) {
            hold >>>= bits & 7;
            bits -= bits & 7;
            state.mode = CHECK;
            break;
          }
          while (bits < 3) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          state.last = hold & 1;
          hold >>>= 1;
          bits -= 1;
          switch (hold & 3) {
            case 0:
              state.mode = STORED;
              break;
            case 1:
              fixedtables(state);
              state.mode = LEN_;
              if (flush === Z_TREES) {
                hold >>>= 2;
                bits -= 2;
                break inf_leave;
              }
              break;
            case 2:
              state.mode = TABLE;
              break;
            case 3:
              strm.msg = "invalid block type";
              state.mode = BAD2;
          }
          hold >>>= 2;
          bits -= 2;
          break;
        case STORED:
          hold >>>= bits & 7;
          bits -= bits & 7;
          while (bits < 32) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if ((hold & 65535) !== (hold >>> 16 ^ 65535)) {
            strm.msg = "invalid stored block lengths";
            state.mode = BAD2;
            break;
          }
          state.length = hold & 65535;
          hold = 0;
          bits = 0;
          state.mode = COPY_;
          if (flush === Z_TREES) {
            break inf_leave;
          }
        /* falls through */
        case COPY_:
          state.mode = COPY;
        /* falls through */
        case COPY:
          copy = state.length;
          if (copy) {
            if (copy > have) {
              copy = have;
            }
            if (copy > left) {
              copy = left;
            }
            if (copy === 0) {
              break inf_leave;
            }
            arraySet(output, input, next, copy, put);
            have -= copy;
            next += copy;
            left -= copy;
            put += copy;
            state.length -= copy;
            break;
          }
          state.mode = TYPE2;
          break;
        case TABLE:
          while (bits < 14) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          state.nlen = (hold & 31) + 257;
          hold >>>= 5;
          bits -= 5;
          state.ndist = (hold & 31) + 1;
          hold >>>= 5;
          bits -= 5;
          state.ncode = (hold & 15) + 4;
          hold >>>= 4;
          bits -= 4;
          if (state.nlen > 286 || state.ndist > 30) {
            strm.msg = "too many length or distance symbols";
            state.mode = BAD2;
            break;
          }
          state.have = 0;
          state.mode = LENLENS;
        /* falls through */
        case LENLENS:
          while (state.have < state.ncode) {
            while (bits < 3) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.lens[order[state.have++]] = hold & 7;
            hold >>>= 3;
            bits -= 3;
          }
          while (state.have < 19) {
            state.lens[order[state.have++]] = 0;
          }
          state.lencode = state.lendyn;
          state.lenbits = 7;
          opts = { bits: state.lenbits };
          ret = inflate_table(CODES2, state.lens, 0, 19, state.lencode, 0, state.work, opts);
          state.lenbits = opts.bits;
          if (ret) {
            strm.msg = "invalid code lengths set";
            state.mode = BAD2;
            break;
          }
          state.have = 0;
          state.mode = CODELENS;
        /* falls through */
        case CODELENS:
          while (state.have < state.nlen + state.ndist) {
            for (; ; ) {
              here = state.lencode[hold & (1 << state.lenbits) - 1];
              here_bits = here >>> 24;
              here_op = here >>> 16 & 255;
              here_val = here & 65535;
              if (here_bits <= bits) {
                break;
              }
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (here_val < 16) {
              hold >>>= here_bits;
              bits -= here_bits;
              state.lens[state.have++] = here_val;
            } else {
              if (here_val === 16) {
                n = here_bits + 2;
                while (bits < n) {
                  if (have === 0) {
                    break inf_leave;
                  }
                  have--;
                  hold += input[next++] << bits;
                  bits += 8;
                }
                hold >>>= here_bits;
                bits -= here_bits;
                if (state.have === 0) {
                  strm.msg = "invalid bit length repeat";
                  state.mode = BAD2;
                  break;
                }
                len = state.lens[state.have - 1];
                copy = 3 + (hold & 3);
                hold >>>= 2;
                bits -= 2;
              } else if (here_val === 17) {
                n = here_bits + 3;
                while (bits < n) {
                  if (have === 0) {
                    break inf_leave;
                  }
                  have--;
                  hold += input[next++] << bits;
                  bits += 8;
                }
                hold >>>= here_bits;
                bits -= here_bits;
                len = 0;
                copy = 3 + (hold & 7);
                hold >>>= 3;
                bits -= 3;
              } else {
                n = here_bits + 7;
                while (bits < n) {
                  if (have === 0) {
                    break inf_leave;
                  }
                  have--;
                  hold += input[next++] << bits;
                  bits += 8;
                }
                hold >>>= here_bits;
                bits -= here_bits;
                len = 0;
                copy = 11 + (hold & 127);
                hold >>>= 7;
                bits -= 7;
              }
              if (state.have + copy > state.nlen + state.ndist) {
                strm.msg = "invalid bit length repeat";
                state.mode = BAD2;
                break;
              }
              while (copy--) {
                state.lens[state.have++] = len;
              }
            }
          }
          if (state.mode === BAD2) {
            break;
          }
          if (state.lens[256] === 0) {
            strm.msg = "invalid code -- missing end-of-block";
            state.mode = BAD2;
            break;
          }
          state.lenbits = 9;
          opts = { bits: state.lenbits };
          ret = inflate_table(LENS2, state.lens, 0, state.nlen, state.lencode, 0, state.work, opts);
          state.lenbits = opts.bits;
          if (ret) {
            strm.msg = "invalid literal/lengths set";
            state.mode = BAD2;
            break;
          }
          state.distbits = 6;
          state.distcode = state.distdyn;
          opts = { bits: state.distbits };
          ret = inflate_table(DISTS2, state.lens, state.nlen, state.ndist, state.distcode, 0, state.work, opts);
          state.distbits = opts.bits;
          if (ret) {
            strm.msg = "invalid distances set";
            state.mode = BAD2;
            break;
          }
          state.mode = LEN_;
          if (flush === Z_TREES) {
            break inf_leave;
          }
        /* falls through */
        case LEN_:
          state.mode = LEN;
        /* falls through */
        case LEN:
          if (have >= 6 && left >= 258) {
            strm.next_out = put;
            strm.avail_out = left;
            strm.next_in = next;
            strm.avail_in = have;
            state.hold = hold;
            state.bits = bits;
            inflate_fast(strm, _out);
            put = strm.next_out;
            output = strm.output;
            left = strm.avail_out;
            next = strm.next_in;
            input = strm.input;
            have = strm.avail_in;
            hold = state.hold;
            bits = state.bits;
            if (state.mode === TYPE2) {
              state.back = -1;
            }
            break;
          }
          state.back = 0;
          for (; ; ) {
            here = state.lencode[hold & (1 << state.lenbits) - 1];
            here_bits = here >>> 24;
            here_op = here >>> 16 & 255;
            here_val = here & 65535;
            if (here_bits <= bits) {
              break;
            }
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if (here_op && (here_op & 240) === 0) {
            last_bits = here_bits;
            last_op = here_op;
            last_val = here_val;
            for (; ; ) {
              here = state.lencode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
              here_bits = here >>> 24;
              here_op = here >>> 16 & 255;
              here_val = here & 65535;
              if (last_bits + here_bits <= bits) {
                break;
              }
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            hold >>>= last_bits;
            bits -= last_bits;
            state.back += last_bits;
          }
          hold >>>= here_bits;
          bits -= here_bits;
          state.back += here_bits;
          state.length = here_val;
          if (here_op === 0) {
            state.mode = LIT;
            break;
          }
          if (here_op & 32) {
            state.back = -1;
            state.mode = TYPE2;
            break;
          }
          if (here_op & 64) {
            strm.msg = "invalid literal/length code";
            state.mode = BAD2;
            break;
          }
          state.extra = here_op & 15;
          state.mode = LENEXT;
        /* falls through */
        case LENEXT:
          if (state.extra) {
            n = state.extra;
            while (bits < n) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.length += hold & (1 << state.extra) - 1;
            hold >>>= state.extra;
            bits -= state.extra;
            state.back += state.extra;
          }
          state.was = state.length;
          state.mode = DIST;
        /* falls through */
        case DIST:
          for (; ; ) {
            here = state.distcode[hold & (1 << state.distbits) - 1];
            here_bits = here >>> 24;
            here_op = here >>> 16 & 255;
            here_val = here & 65535;
            if (here_bits <= bits) {
              break;
            }
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if ((here_op & 240) === 0) {
            last_bits = here_bits;
            last_op = here_op;
            last_val = here_val;
            for (; ; ) {
              here = state.distcode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
              here_bits = here >>> 24;
              here_op = here >>> 16 & 255;
              here_val = here & 65535;
              if (last_bits + here_bits <= bits) {
                break;
              }
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            hold >>>= last_bits;
            bits -= last_bits;
            state.back += last_bits;
          }
          hold >>>= here_bits;
          bits -= here_bits;
          state.back += here_bits;
          if (here_op & 64) {
            strm.msg = "invalid distance code";
            state.mode = BAD2;
            break;
          }
          state.offset = here_val;
          state.extra = here_op & 15;
          state.mode = DISTEXT;
        /* falls through */
        case DISTEXT:
          if (state.extra) {
            n = state.extra;
            while (bits < n) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.offset += hold & (1 << state.extra) - 1;
            hold >>>= state.extra;
            bits -= state.extra;
            state.back += state.extra;
          }
          if (state.offset > state.dmax) {
            strm.msg = "invalid distance too far back";
            state.mode = BAD2;
            break;
          }
          state.mode = MATCH;
        /* falls through */
        case MATCH:
          if (left === 0) {
            break inf_leave;
          }
          copy = _out - left;
          if (state.offset > copy) {
            copy = state.offset - copy;
            if (copy > state.whave) {
              if (state.sane) {
                strm.msg = "invalid distance too far back";
                state.mode = BAD2;
                break;
              }
            }
            if (copy > state.wnext) {
              copy -= state.wnext;
              from = state.wsize - copy;
            } else {
              from = state.wnext - copy;
            }
            if (copy > state.length) {
              copy = state.length;
            }
            from_source = state.window;
          } else {
            from_source = output;
            from = put - state.offset;
            copy = state.length;
          }
          if (copy > left) {
            copy = left;
          }
          left -= copy;
          state.length -= copy;
          do {
            output[put++] = from_source[from++];
          } while (--copy);
          if (state.length === 0) {
            state.mode = LEN;
          }
          break;
        case LIT:
          if (left === 0) {
            break inf_leave;
          }
          output[put++] = state.length;
          left--;
          state.mode = LEN;
          break;
        case CHECK:
          if (state.wrap) {
            while (bits < 32) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold |= input[next++] << bits;
              bits += 8;
            }
            _out -= left;
            strm.total_out += _out;
            state.total += _out;
            if (_out) {
              strm.adler = state.check = /*UPDATE(state.check, put - _out, _out);*/
              state.flags ? crc32(state.check, output, _out, put - _out) : adler32(state.check, output, _out, put - _out);
            }
            _out = left;
            if ((state.flags ? hold : zswap32(hold)) !== state.check) {
              strm.msg = "incorrect data check";
              state.mode = BAD2;
              break;
            }
            hold = 0;
            bits = 0;
          }
          state.mode = LENGTH;
        /* falls through */
        case LENGTH:
          if (state.wrap && state.flags) {
            while (bits < 32) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (hold !== (state.total & 4294967295)) {
              strm.msg = "incorrect length check";
              state.mode = BAD2;
              break;
            }
            hold = 0;
            bits = 0;
          }
          state.mode = DONE;
        /* falls through */
        case DONE:
          ret = Z_STREAM_END2;
          break inf_leave;
        case BAD2:
          ret = Z_DATA_ERROR;
          break inf_leave;
        case MEM:
          return Z_MEM_ERROR;
        case SYNC:
        /* falls through */
        default:
          return Z_STREAM_ERROR;
      }
    }
    strm.next_out = put;
    strm.avail_out = left;
    strm.next_in = next;
    strm.avail_in = have;
    state.hold = hold;
    state.bits = bits;
    if (state.wsize || _out !== strm.avail_out && state.mode < BAD2 && (state.mode < CHECK || flush !== Z_FINISH2)) {
      if (updatewindow(strm, strm.output, strm.next_out, _out - strm.avail_out)) {
        state.mode = MEM;
        return Z_MEM_ERROR;
      }
    }
    _in -= strm.avail_in;
    _out -= strm.avail_out;
    strm.total_in += _in;
    strm.total_out += _out;
    state.total += _out;
    if (state.wrap && _out) {
      strm.adler = state.check = /*UPDATE(state.check, strm.next_out - _out, _out);*/
      state.flags ? crc32(state.check, output, _out, strm.next_out - _out) : adler32(state.check, output, _out, strm.next_out - _out);
    }
    strm.data_type = state.bits + (state.last ? 64 : 0) + (state.mode === TYPE2 ? 128 : 0) + (state.mode === LEN_ || state.mode === COPY_ ? 256 : 0);
    if ((_in === 0 && _out === 0 || flush === Z_FINISH2) && ret === Z_OK2) {
      ret = Z_BUF_ERROR2;
    }
    return ret;
  }
  function inflateEnd(strm) {
    if (!strm || !strm.state) {
      return Z_STREAM_ERROR;
    }
    var state = strm.state;
    if (state.window) {
      state.window = null;
    }
    strm.state = null;
    return Z_OK2;
  }
  function inflateGetHeader(strm, head) {
    var state;
    if (!strm || !strm.state) {
      return Z_STREAM_ERROR;
    }
    state = strm.state;
    if ((state.wrap & 2) === 0) {
      return Z_STREAM_ERROR;
    }
    state.head = head;
    head.done = false;
    return Z_OK2;
  }
  function inflateSetDictionary(strm, dictionary) {
    var dictLength = dictionary.length;
    var state;
    var dictid;
    var ret;
    if (!strm || !strm.state) {
      return Z_STREAM_ERROR;
    }
    state = strm.state;
    if (state.wrap !== 0 && state.mode !== DICT) {
      return Z_STREAM_ERROR;
    }
    if (state.mode === DICT) {
      dictid = 1;
      dictid = adler32(dictid, dictionary, dictLength, 0);
      if (dictid !== state.check) {
        return Z_DATA_ERROR;
      }
    }
    ret = updatewindow(strm, dictionary, dictLength, dictLength);
    if (ret) {
      state.mode = MEM;
      return Z_MEM_ERROR;
    }
    state.havedict = 1;
    return Z_OK2;
  }

  // node_modules/.pnpm/pako-esm2@2.0.2/node_modules/pako-esm2/esm/zlib/messages.js
  var messages_default = {
    2: "need dictionary",
    1: "stream end",
    0: "",
    "-1": "file error",
    "-2": "stream error",
    "-3": "data error",
    "-4": "insufficient memory",
    "-5": "buffer error",
    "-6": "incompatible version"
  };

  // node_modules/.pnpm/pako-esm2@2.0.2/node_modules/pako-esm2/esm/zlib/zstream.js
  function ZStream() {
    this.input = null;
    this.next_in = 0;
    this.avail_in = 0;
    this.total_in = 0;
    this.output = null;
    this.next_out = 0;
    this.avail_out = 0;
    this.total_out = 0;
    this.msg = "";
    this.state = null;
    this.data_type = 2;
    this.adler = 0;
  }

  // node_modules/.pnpm/pako-esm2@2.0.2/node_modules/pako-esm2/esm/inflate.js
  var toString = Object.prototype.toString;
  var Inflate = class _Inflate {
    constructor(options) {
      if (!(this instanceof _Inflate))
        return new _Inflate(options);
      this.options = assign({
        chunkSize: 16384,
        windowBits: 0,
        to: ""
      }, options || {});
      var opt = this.options;
      if (opt.raw && opt.windowBits >= 0 && opt.windowBits < 16) {
        opt.windowBits = -opt.windowBits;
        if (opt.windowBits === 0) {
          opt.windowBits = -15;
        }
      }
      if (opt.windowBits >= 0 && opt.windowBits < 16 && !(options && options.windowBits)) {
        opt.windowBits += 32;
      }
      if (opt.windowBits > 15 && opt.windowBits < 48) {
        if ((opt.windowBits & 15) === 0) {
          opt.windowBits |= 15;
        }
      }
      this.err = 0;
      this.msg = "";
      this.ended = false;
      this.chunks = [];
      this.strm = new ZStream();
      this.strm.avail_out = 0;
      var status = inflateInit2(this.strm, opt.windowBits);
      if (status !== Z_OK) {
        throw new Error(messages_default[status]);
      }
      this.header = new GZheader();
      inflateGetHeader(this.strm, this.header);
      if (opt.dictionary) {
        if (typeof opt.dictionary === "string") {
          opt.dictionary = string2buf(opt.dictionary);
        } else if (toString.call(opt.dictionary) === "[object ArrayBuffer]") {
          opt.dictionary = new Uint8Array(opt.dictionary);
        }
        if (opt.raw) {
          status = inflateSetDictionary(this.strm, opt.dictionary);
          if (status !== Z_OK) {
            throw new Error(messages_default[status]);
          }
        }
      }
    }
    /**
     * Inflate#push(data[, mode]) -> Boolean
     * - data (Uint8Array|Array|ArrayBuffer|String): input data
     * - mode (Number|Boolean): 0..6 for corresponding Z_NO_FLUSH..Z_TREE modes.
     *   See constants. Skipped or `false` means Z_NO_FLUSH, `true` means Z_FINISH.
     *
     * Sends input data to inflate pipe, generating [[Inflate#onData]] calls with
     * new output chunks. Returns `true` on success. The last data block must have
     * mode Z_FINISH (or `true`). That will flush internal pending buffers and call
     * [[Inflate#onEnd]]. For interim explicit flushes (without ending the stream) you
     * can use mode Z_SYNC_FLUSH, keeping the decompression context.
     *
     * On fail call [[Inflate#onEnd]] with error code and return false.
     *
     * We strongly recommend to use `Uint8Array` on input for best speed (output
     * format is detected automatically). Also, don't skip last param and always
     * use the same type in your code (boolean or number). That will improve JS speed.
     *
     * For regular `Array`-s make sure all elements are [0..255].
     *
     * ##### Example
     *
     * ```javascript
     * push(chunk, false); // push one of data chunks
     * ...
     * push(chunk, true);  // push last chunk
     * ```
     **/
    push(data, mode) {
      var strm = this.strm;
      var chunkSize = this.options.chunkSize;
      var dictionary = this.options.dictionary;
      var status, _mode;
      var next_out_utf8, tail2, utf8str;
      var dict;
      var allowBufError = false;
      if (this.ended) {
        return false;
      }
      _mode = mode === ~~mode ? mode : mode === true ? Z_FINISH : Z_NO_FLUSH;
      if (typeof data === "string") {
        strm.input = binstring2buf(data);
      } else if (toString.call(data) === "[object ArrayBuffer]") {
        strm.input = new Uint8Array(data);
      } else {
        strm.input = data;
      }
      strm.next_in = 0;
      strm.avail_in = strm.input.length;
      do {
        if (strm.avail_out === 0) {
          strm.output = Buf8(chunkSize);
          strm.next_out = 0;
          strm.avail_out = chunkSize;
        }
        status = inflate(strm, Z_NO_FLUSH);
        if (status === Z_NEED_DICT && dictionary) {
          if (typeof dictionary === "string") {
            dict = string2buf(dictionary);
          } else if (toString.call(dictionary) === "[object ArrayBuffer]") {
            dict = new Uint8Array(dictionary);
          } else {
            dict = dictionary;
          }
          status = inflateSetDictionary(this.strm, dict);
        }
        if (status === Z_BUF_ERROR && allowBufError === true) {
          status = Z_OK;
          allowBufError = false;
        }
        if (status !== Z_STREAM_END && status !== Z_OK) {
          this.onEnd(status);
          this.ended = true;
          return false;
        }
        if (strm.next_out) {
          if (strm.avail_out === 0 || status === Z_STREAM_END || strm.avail_in === 0 && (_mode === Z_FINISH || _mode === Z_SYNC_FLUSH)) {
            if (this.options.to === "string") {
              next_out_utf8 = utf8border(strm.output, strm.next_out);
              tail2 = strm.next_out - next_out_utf8;
              utf8str = buf2string(strm.output, next_out_utf8);
              strm.next_out = tail2;
              strm.avail_out = chunkSize - tail2;
              if (tail2) {
                arraySet(strm.output, strm.output, next_out_utf8, tail2, 0);
              }
              this.onData(utf8str);
            } else {
              this.onData(shrinkBuf(strm.output, strm.next_out));
            }
          }
        }
        if (strm.avail_in === 0 && strm.avail_out === 0) {
          allowBufError = true;
        }
      } while ((strm.avail_in > 0 || strm.avail_out === 0) && status !== Z_STREAM_END);
      if (status === Z_STREAM_END) {
        _mode = Z_FINISH;
      }
      if (_mode === Z_FINISH) {
        status = inflateEnd(this.strm);
        this.onEnd(status);
        this.ended = true;
        return status === Z_OK;
      }
      if (_mode === Z_SYNC_FLUSH) {
        this.onEnd(Z_OK);
        strm.avail_out = 0;
        return true;
      }
      return true;
    }
    /**
     * Inflate#onData(chunk) -> Void
     * - chunk (Uint8Array|Array|String): output data. Type of array depends
     *   on js engine support. When string output requested, each chunk
     *   will be string.
     *
     * By default, stores data blocks in `chunks[]` property and glue
     * those in `onEnd`. Override this handler, if you need another behaviour.
     **/
    onData(chunk) {
      this.chunks.push(chunk);
    }
    /**
     * Inflate#onEnd(status) -> Void
     * - status (Number): inflate status. 0 (Z_OK) on success,
     *   other if not.
     *
     * Called either after you tell inflate that the input stream is
     * complete (Z_FINISH) or should be flushed (Z_SYNC_FLUSH)
     * or if an error happened. By default - join collected chunks,
     * free memory and fill `results` / `err` properties.
     **/
    onEnd(status) {
      if (status === Z_OK) {
        if (this.options.to === "string") {
          this.result = this.chunks.join("");
        } else {
          this.result = flattenChunks(this.chunks);
        }
      }
      this.chunks = [];
      this.err = status;
      this.msg = this.strm.msg;
    }
  };

  // node_modules/.pnpm/@gmod+bgzf-filehandle@6.9.0/node_modules/@gmod/bgzf-filehandle/esm/bgzfBlockScan.js
  var BGZF_HEADER_SIZE = 18;
  var BGZF_TRAILER_SIZE = 8;
  var BGZF_MIN_BLOCK_SIZE = BGZF_HEADER_SIZE + BGZF_TRAILER_SIZE;
  function scanBgzfBlocks(input, minBlockPosition, maxBlockPosition) {
    const blocks = [];
    let offset = 0;
    let filePosition = minBlockPosition;
    while (offset + BGZF_MIN_BLOCK_SIZE <= input.length) {
      if (input[offset] !== 31 || input[offset + 1] !== 139 || input[offset + 2] !== 8 || input[offset + 3] !== 4) {
        break;
      }
      if (input[offset + 10] !== 6 || input[offset + 12] !== 66 || input[offset + 13] !== 67) {
        break;
      }
      const bsize = (input[offset + 16] | input[offset + 17] << 8) + 1;
      if (bsize < BGZF_MIN_BLOCK_SIZE || offset + bsize > input.length) {
        break;
      }
      const trailerPos = offset + bsize - BGZF_TRAILER_SIZE;
      const isize = (input[trailerPos + 4] | input[trailerPos + 5] << 8 | input[trailerPos + 6] << 16 | input[trailerPos + 7] << 24) >>> 0;
      if (isize > MAX_BGZF_BLOCK_SIZE) {
        break;
      }
      blocks.push({
        inputOffset: offset,
        compressedSize: bsize,
        decompressedSize: isize,
        filePosition
      });
      if (filePosition >= maxBlockPosition) {
        break;
      }
      offset += bsize;
      filePosition += bsize;
    }
    return blocks;
  }

  // node_modules/.pnpm/@gmod+bgzf-filehandle@6.9.0/node_modules/@gmod/bgzf-filehandle/esm/wasm/bgzf-wasm-inlined.js
  var __webpack_require__ = {};
  (() => {
    __webpack_require__.d = (exports, definition) => {
      if (Array.isArray(definition)) {
        var i = 0;
        while (i < definition.length) {
          var key = definition[i++];
          var binding = definition[i++];
          if (!__webpack_require__.o(exports, key)) {
            if (binding === 0) {
              Object.defineProperty(exports, key, { enumerable: true, value: definition[i++] });
            } else {
              Object.defineProperty(exports, key, { enumerable: true, get: binding });
            }
          } else if (binding === 0) {
            i++;
          }
        }
      } else {
        for (var key in definition) {
          if (__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
            Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
          }
        }
      }
    };
  })();
  (() => {
    __webpack_require__.o = (obj, prop) => Object.prototype.hasOwnProperty.call(obj, prop);
  })();
  (() => {
    __webpack_require__.r = (exports) => {
      if (Symbol.toStringTag) {
        Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
      }
      Object.defineProperty(exports, "__esModule", { value: true });
    };
  })();
  var bgzf_wasm_bg_namespaceObject = {};
  __webpack_require__.r(bgzf_wasm_bg_namespaceObject);
  __webpack_require__.d(bgzf_wasm_bg_namespaceObject, {
    ChunkSliceResult: () => ChunkSliceResult,
    __wbg_Error_02b8ce375795f720: () => __wbg_Error_02b8ce375795f720,
    __wbg___wbindgen_throw_5fdf39e2e70b75b3: () => __wbg___wbindgen_throw_5fdf39e2e70b75b3,
    __wbg_set_wasm: () => __wbg_set_wasm,
    __wbindgen_init_externref_table: () => __wbindgen_init_externref_table,
    decompress_all: () => decompress_all,
    decompress_chunk_slice: () => decompress_chunk_slice
  });
  var pkg_bgzf_wasm_bg_namespaceObject = "data:application/wasm;base64,AGFzbQEAAAABhAESYAAAYAABf2ABfwBgAX8Bf2ACf38AYAJ/fwF/YAJ/fwFvYAN/f38AYAN/f38Bf2AEf39/fwBgBH9/f38Bf2AFf39/f38AYAV/f39/fwF/YAZ/f39/f38AYAZ/f39/f38Bf2AHf39/f39/fwF/YAl/f39/f39/f38Bf2AHf39/fHx8fAACogEDES4vYmd6Zl93YXNtX2JnLmpzJ19fd2JnX19fd2JpbmRnZW5fdGhyb3dfNWZkZjM5ZTJlNzBiNzViMwAEES4vYmd6Zl93YXNtX2JnLmpzHF9fd2JnX0Vycm9yXzAyYjhjZTM3NTc5NWY3MjAABhEuL2JnemZfd2FzbV9iZy5qcx9fX3diaW5kZ2VuX2luaXRfZXh0ZXJucmVmX3RhYmxlAAADb24DEA8RDAwKBQkHAg4ICgQFBAQJAQUFCxEHBAQEDQ0HCwsECwQCAg0CAgIEBwMIBAUOAwQHBwUMBQQCBwICBAEEBQMCAgUCBQIEBwcCBAQICgIEBQUHBAgAAgMFBQQABAQEBQQFAgICAgQEBQAAAAQJAnABGhpvAIQIBQMBABEGGQN/AUGAgMAAC38AQbCYwAALfwBBsJzAAAsH7AIPBm1lbW9yeQIAG19fd2JnX2NodW5rc2xpY2VyZXN1bHRfZnJlZQAtHGNodW5rc2xpY2VyZXN1bHRfdGFrZV9idWZmZXIAJCBjaHVua3NsaWNlcmVzdWx0X3Rha2VfY3Bvc2l0aW9ucwAdIGNodW5rc2xpY2VyZXN1bHRfdGFrZV9kcG9zaXRpb25zAB4OZGVjb21wcmVzc19hbGwAGxZkZWNvbXByZXNzX2NodW5rX3NsaWNlABoPX19hYm9ydF9oYW5kbGVyAwEVX19pbnN0YW5jZV90ZXJtaW5hdGVkAwIVX193YmluZGdlbl9leHRlcm5yZWZzAQEfX193YmluZGdlbl9hZGRfdG9fc3RhY2tfcG9pbnRlcgBcEV9fd2JpbmRnZW5fZXhwb3J0AE0SX193YmluZGdlbl9leHBvcnQyADoSX193YmluZGdlbl9leHBvcnQzACwQX193YmluZGdlbl9zdGFydAACCR8BAEEBCxlwREprQzFCbEgwGFlVNVRiRTgcJlBPF2RWCrDmAW75JAIJfwF+IwBBEGsiASQAAkACQAJAAkAgAEH1AUkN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b3V0IG9mIHJhbmdlIGZvciBzbGljZSBvZiBsZW5ndGggwAAQcmFuZ2UgZW5kIGluZGV4IMAiIG91dCBvZiByYW5nZSBmb3Igc2xpY2Ugb2YgbGVuZ3RoIMAAL3J1c3RjL2I5NDAwODRkN2ViNmEyOTllYjRiZmViOGUzNDkwMWJjMDUxZTdhYzQvbGlicmFyeS9zdGQvc3JjL3N5cy9zeW5jL3J3bG9jay9ub190aHJlYWRzLnJzAC9ydXN0Yy9iOTQwMDg0ZDdlYjZhMjk5ZWI0YmZlYjhlMzQ5MDFiYzA1MWU3YWM0L2xpYnJhcnkvYWxsb2Mvc3JjL3Jhd192ZWMvbW9kLnJzAC9ydXN0L2RlcHMvZGxtYWxsb2MtMC4yLjE0L3NyYy9kbG1hbGxvYy5ycwAvY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL2xpYmRlZmxhdGVyLTEuMjcuMS9zcmMvbGliLnJzAAAAYwIQAAoAAAAcAAAAJAAAAGMCEAAKAAAAwgAAACkAAABjAhAACgAAALYAAAAnAAAAYwIQAAoAAABxAAAAHAAAAGMCEAAKAAAAbQAAAEEAAABkZWNvbXByZXNzaW9uIGZhaWxlZGludmFsaWQgYmd6ZiBoZWFkZXIAYwIQAAoAAABMAAAAPQAAAG51bGwgcG9pbnRlciBwYXNzZWQgdG8gcnVzdGxpYmRlZmxhdGVfZGVmbGF0ZV9kZWNvbXByZXNzIHJldHVybmVkIGFuIHVua25vd24gZXJyb3IgdHlwZTogdGhpcyBpcyBhbiBpbnRlcm5hbCBidWcgdGhhdCAqKm11c3QqKiBiZSBmaXhlZAAbAhAAUgAAAA0BAAAVAAAAbGliZGVmbGF0ZV9hbGxvY19kZWNvbXByZXNzb3IgcmV0dXJuZWQgTlVMTDogb3V0IG9mIG1lbW9yeQAAGwIQAFIAAACdAAAAEQAAAAwAAAACAAAAAwAAAAAAAAAAAAAAEBESAAgHCQYKBQsEDAMNAg4BDwAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAgAAAAMAAAAEAAAABQAAAAYAAAAHAAAACAAAAAkAAAAKAAAACwAAAAwAAAANAAAADgAAAA8AAAAQAAAAEQAAABIAAAAAAAAAAQAAAAIAAAAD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";
  var ChunkSliceResult = class _ChunkSliceResult {
    static __wrap(ptr) {
      const obj = Object.create(_ChunkSliceResult.prototype);
      obj.__wbg_ptr = ptr;
      ChunkSliceResultFinalization.register(obj, obj.__wbg_ptr, obj);
      return obj;
    }
    __destroy_into_raw() {
      const ptr = this.__wbg_ptr;
      this.__wbg_ptr = 0;
      ChunkSliceResultFinalization.unregister(this);
      return ptr;
    }
    free() {
      const ptr = this.__destroy_into_raw();
      wasm.__wbg_chunksliceresult_free(ptr, 0);
    }
    /**
     * @returns {Uint8Array}
     */
    take_buffer() {
      try {
        const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
        wasm.chunksliceresult_take_buffer(retptr, this.__wbg_ptr);
        var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
        var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
        var v1 = getArrayU8FromWasm0(r0, r1).slice();
        wasm.__wbindgen_export(r0, r1 * 1, 1);
        return v1;
      } finally {
        wasm.__wbindgen_add_to_stack_pointer(16);
      }
    }
    /**
     * @returns {Float64Array}
     */
    take_cpositions() {
      try {
        const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
        wasm.chunksliceresult_take_cpositions(retptr, this.__wbg_ptr);
        var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
        var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
        var v1 = getArrayF64FromWasm0(r0, r1).slice();
        wasm.__wbindgen_export(r0, r1 * 8, 8);
        return v1;
      } finally {
        wasm.__wbindgen_add_to_stack_pointer(16);
      }
    }
    /**
     * @returns {Float64Array}
     */
    take_dpositions() {
      try {
        const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
        wasm.chunksliceresult_take_dpositions(retptr, this.__wbg_ptr);
        var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
        var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
        var v1 = getArrayF64FromWasm0(r0, r1).slice();
        wasm.__wbindgen_export(r0, r1 * 8, 8);
        return v1;
      } finally {
        wasm.__wbindgen_add_to_stack_pointer(16);
      }
    }
  };
  if (Symbol.dispose)
    ChunkSliceResult.prototype[Symbol.dispose] = ChunkSliceResult.prototype.free;
  function decompress_all(input) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
      const ptr0 = passArray8ToWasm0(input, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      wasm.decompress_all(retptr, ptr0, len0);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      var r2 = getDataViewMemory0().getInt32(retptr + 4 * 2, true);
      var r3 = getDataViewMemory0().getInt32(retptr + 4 * 3, true);
      if (r3) {
        throw takeFromExternrefTable0(r2);
      }
      var v2 = getArrayU8FromWasm0(r0, r1).slice();
      wasm.__wbindgen_export(r0, r1 * 1, 1);
      return v2;
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  function decompress_chunk_slice(input, min_block_position, min_data_position, max_block_position, max_data_position) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
      const val2 = +min_block_position;
      const val3 = +min_data_position;
      const val4 = +max_block_position;
      const val5 = +max_data_position;
      const ptr0 = passArray8ToWasm0(input, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      wasm.decompress_chunk_slice(retptr, ptr0, len0, val2, val3, val4, val5);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      var r2 = getDataViewMemory0().getInt32(retptr + 4 * 2, true);
      if (r2) {
        throw takeFromExternrefTable0(r1);
      }
      return ChunkSliceResult.__wrap(r0);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  function __wbg_Error_02b8ce375795f720(arg0, arg1) {
    const ret = Error(getStringFromWasm0(arg0, arg1));
    return ret;
  }
  function __wbg___wbindgen_throw_5fdf39e2e70b75b3(arg0, arg1) {
    throw new Error(getStringFromWasm0(arg0, arg1));
  }
  function __wbindgen_init_externref_table() {
    const table = wasm.__wbindgen_externrefs;
    table.set(0, void 0);
    table.set(1024, void 0);
    table.set(1025, null);
    table.set(1026, true);
    table.set(1027, false);
  }
  var ChunkSliceResultFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {
  }, unregister: () => {
  } } : new FinalizationRegistry((ptr) => wasm.__wbg_chunksliceresult_free(ptr, 1));
  function getArrayF64FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat64ArrayMemory0().subarray(ptr / 8, ptr / 8 + len);
  }
  function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
  }
  var cachedDataViewMemory0 = null;
  function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || cachedDataViewMemory0.buffer.detached === void 0 && cachedDataViewMemory0.buffer !== wasm.memory.buffer) {
      cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
  }
  var cachedFloat64ArrayMemory0 = null;
  function getFloat64ArrayMemory0() {
    if (cachedFloat64ArrayMemory0 === null || cachedFloat64ArrayMemory0.byteLength === 0) {
      cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
    }
    return cachedFloat64ArrayMemory0;
  }
  function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    if (len <= 12) {
      const mem = getUint8ArrayMemory0();
      const end = ptr + len;
      let str = "";
      let i = ptr;
      for (; i + 4 <= end; i += 4) {
        const a = mem[i], b = mem[i + 1], c = mem[i + 2], d = mem[i + 3];
        if ((a | b | c | d) > 127)
          break;
        str += String.fromCharCode(a, b, c, d);
      }
      for (; i < end; i++) {
        if (mem[i] > 127)
          break;
        str += String.fromCharCode(mem[i]);
      }
      if (i === end)
        return str;
    }
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len).slice());
  }
  var cachedUint8ArrayMemory0 = null;
  function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
      cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
  }
  function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
  }
  function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__wbindgen_export3(idx);
    return value;
  }
  var cachedTextDecoder = new TextDecoder("utf-8", { ignoreBOM: true });
  cachedTextDecoder.decode();
  var MAX_SAFARI_DECODE_BYTES = 2146435072;
  var numBytesDecoded = 0;
  function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
      cachedTextDecoder = new TextDecoder("utf-8", { ignoreBOM: true });
      cachedTextDecoder.decode();
      numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
  }
  var WASM_VECTOR_LEN = 0;
  var wasm;
  function __wbg_set_wasm(val) {
    wasm = val;
  }
  var wrapper_wasm = null;
  var initPromise = null;
  async function init() {
    if (wrapper_wasm)
      return wrapper_wasm;
    if (!initPromise) {
      initPromise = (async () => {
        const response = await fetch(pkg_bgzf_wasm_bg_namespaceObject);
        const bytes = await response.arrayBuffer();
        const { instance } = await WebAssembly.instantiate(bytes, {
          "./bgzf_wasm_bg.js": bgzf_wasm_bg_namespaceObject
        });
        wrapper_wasm = instance.exports;
        __wbg_set_wasm(wrapper_wasm);
        wrapper_wasm.__wbindgen_start();
        return wrapper_wasm;
      })().catch((error) => {
        initPromise = null;
        throw error;
      });
    }
    return initPromise;
  }
  async function decompressAll(input) {
    if (!wrapper_wasm) {
      await init();
    }
    return decompress_all(input);
  }
  async function decompressChunkSlice(input, minBlockPosition, minDataPosition, maxBlockPosition, maxDataPosition) {
    if (!wrapper_wasm) {
      await init();
    }
    const result = decompress_chunk_slice(input, minBlockPosition, minDataPosition, maxBlockPosition, maxDataPosition);
    const buffer = result.take_buffer();
    const cpositions = result.take_cpositions();
    const dpositions = result.take_dpositions();
    result.free();
    return { buffer, cpositions, dpositions };
  }

  // node_modules/.pnpm/@gmod+bgzf-filehandle@6.9.0/node_modules/@gmod/bgzf-filehandle/esm/inflateBlocks.js
  var MAX_INFLATE_BYTES = 8 * 1024 * 1024;
  function inflateFootprint(blocks) {
    let total = 0;
    for (const block of blocks) {
      total += block.compressedSize + block.decompressedSize;
    }
    return total;
  }
  function inflateRuns(blocks, start = 0, end = blocks.length) {
    const runs = [];
    let runStart = start;
    let bytes = 0;
    for (let b = start; b < end; b++) {
      const block = blocks[b];
      const size = block.compressedSize + block.decompressedSize;
      if (b > runStart && bytes + size > MAX_INFLATE_BYTES) {
        runs.push([runStart, b]);
        runStart = b;
        bytes = 0;
      }
      bytes += size;
    }
    if (runStart < end) {
      runs.push([runStart, end]);
    }
    return runs;
  }
  function runInputRange(blocks, start, end) {
    const first = blocks[start];
    const last = blocks[end - 1];
    return {
      inputOffset: first.inputOffset,
      inputLength: last.inputOffset + last.compressedSize - first.inputOffset
    };
  }
  function scannedInput(input, blocks) {
    const last = blocks.at(-1);
    return input.subarray(0, last ? last.inputOffset + last.compressedSize : MAX_BGZF_BLOCK_SIZE);
  }
  var RAW_ARITY = {
    decompress_all: 3,
    __wbindgen_add_to_stack_pointer: 1,
    __wbindgen_export: 3,
    __wbindgen_export2: 2
  };
  function rawWasm(exports) {
    const named = Object.entries(RAW_ARITY).every(([name2, arity]) => {
      const fn = exports[name2];
      return typeof fn === "function" && fn.length === arity;
    });
    return named && exports.memory instanceof WebAssembly.Memory ? exports : void 0;
  }
  async function decompressAllInto(input, output, offset) {
    const raw = rawWasm(await init());
    if (raw) {
      const retptr = raw.__wbindgen_add_to_stack_pointer(-16);
      try {
        const ptr = raw.__wbindgen_export2(input.length, 1) >>> 0;
        new Uint8Array(raw.memory.buffer).set(input, ptr);
        raw.decompress_all(retptr, ptr, input.length);
        const ret = new DataView(raw.memory.buffer);
        if (ret.getInt32(retptr + 12, true) === 0) {
          const outPtr = ret.getUint32(retptr, true);
          const outLen = ret.getUint32(retptr + 4, true);
          output.set(new Uint8Array(raw.memory.buffer, outPtr, outLen), offset);
          raw.__wbindgen_export(outPtr, outLen, 1);
          return outLen;
        }
      } finally {
        raw.__wbindgen_add_to_stack_pointer(16);
      }
    }
    const run = await decompressAll(input);
    output.set(run, offset);
    return run.length;
  }
  function splitBlocks(decompressed, blocks, startBlock, endBlock, out) {
    let offset = 0;
    for (let b = startBlock; b < endBlock; b++) {
      const blockSize = blocks[b].decompressedSize;
      out[b] = decompressed.subarray(offset, offset + blockSize);
      offset += blockSize;
    }
  }
  async function inflateInRuns(input, blocks) {
    let total = 0;
    for (const block of blocks) {
      total += block.decompressedSize;
    }
    const output = new Uint8Array(total);
    let offset = 0;
    for (const [start, end] of inflateRuns(blocks)) {
      const { inputOffset, inputLength } = runInputRange(blocks, start, end);
      offset += await decompressAllInto(input.subarray(inputOffset, inputOffset + inputLength), output, offset);
    }
    return output;
  }
  async function inflateHere(input, blocks) {
    const resultBlocks = new Array(blocks.length);
    splitBlocks(await inflateInRuns(input, blocks), blocks, 0, blocks.length, resultBlocks);
    return { blocks: resultBlocks };
  }

  // node_modules/.pnpm/@gmod+bgzf-filehandle@6.9.0/node_modules/@gmod/bgzf-filehandle/esm/util.js
  function concatUint8Array(args) {
    let total = 0;
    for (const entry2 of args) {
      total += entry2.length;
    }
    const mergedArray = new Uint8Array(total);
    let offset = 0;
    for (const entry2 of args) {
      mergedArray.set(entry2, offset);
      offset += entry2.length;
    }
    return mergedArray;
  }

  // node_modules/.pnpm/@gmod+bgzf-filehandle@6.9.0/node_modules/@gmod/bgzf-filehandle/esm/unzip.js
  var BGZF_MIN_BLOCK_SIZE2 = 26;
  function hasGzipHeader(data) {
    return data[0] === 31 && data[1] === 139;
  }
  function hasBgzfHeader(data) {
    return data.length >= BGZF_MIN_BLOCK_SIZE2 && hasGzipHeader(data) && data[2] === 8 && data[3] === 4 && data[10] === 6 && data[12] === 66 && data[13] === 67;
  }
  function errorMessage(error) {
    return error instanceof Error ? error.message : `${error}`;
  }
  function ungzipMembers(inputData) {
    const members = [];
    let offset = 0;
    while (offset < inputData.length && hasGzipHeader(inputData.subarray(offset))) {
      const inflator = new Inflate(void 0);
      inflator.push(inputData.subarray(offset), false);
      if (inflator.err) {
        throw new Error(`problem decompressing gzip: ${inflator.msg || `zlib error ${inflator.err}`}`);
      }
      if (!inflator.ended) {
        throw new Error("problem decompressing gzip: unexpected end of file");
      }
      members.push(inflator.result);
      offset += inflator.strm.next_in;
    }
    return members.length === 1 ? members[0] : concatUint8Array(members);
  }
  async function decompressGzip(inputData) {
    if (typeof DecompressionStream !== "undefined") {
      try {
        const stream = new Blob([inputData]).stream().pipeThrough(new DecompressionStream("gzip"));
        return new Uint8Array(await new Response(stream).arrayBuffer());
      } catch {
        return ungzipMembers(inputData);
      }
    }
    return ungzipMembers(inputData);
  }
  function wrapGzipHeaderError(error) {
    if (errorMessage(error).includes("invalid gzip header")) {
      return new Error("problem decompressing block: incorrect gzip header check", { cause: error });
    }
    return error;
  }
  async function unzip(inputData) {
    if (inputData.length === 0) {
      return new Uint8Array(0);
    }
    if (!hasBgzfHeader(inputData)) {
      if (hasGzipHeader(inputData)) {
        return decompressGzip(inputData);
      }
      throw new Error("problem decompressing block: not a valid bgzf or gzip block");
    }
    const blocks = scanBgzfBlocks(inputData, 0, Infinity);
    try {
      return inflateFootprint(blocks) > MAX_INFLATE_BYTES ? await inflateInRuns(inputData, blocks) : await decompressAll(scannedInput(inputData, blocks));
    } catch (error) {
      if (errorMessage(error).includes("invalid bgzf header")) {
        return decompressGzip(inputData);
      }
      throw wrapGzipHeaderError(error);
    }
  }
  function trimBlocks(blocks, infos, minv, maxv) {
    const cpositions = [];
    const dpositions = [];
    const slices = [];
    let dpos = minv.dataPosition;
    let end = minv.blockPosition;
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];
      const info = infos[i];
      const isLast = info.filePosition >= maxv.blockPosition;
      cpositions.push(info.filePosition);
      dpositions.push(dpos);
      const start = i === 0 ? minv.dataPosition : 0;
      const stop = isLast ? Math.min(maxv.dataPosition + 1, block.length) : block.length;
      if (start < stop) {
        slices.push(block.subarray(start, stop));
      }
      dpos += Math.max(0, block.length - start);
      end = info.filePosition + info.compressedSize;
      if (isLast) {
        break;
      }
    }
    cpositions.push(end);
    dpositions.push(dpos);
    return {
      slices,
      // Float64Array to match the wasm path's shape exactly — a caller must not
      // be able to tell which one produced its result
      cpositions: Float64Array.from(cpositions),
      dpositions: Float64Array.from(dpositions)
    };
  }
  function mergeContiguous(slices) {
    const segments = [];
    let current;
    for (const slice of slices) {
      if (current?.buffer === slice.buffer && current.byteOffset + current.length === slice.byteOffset) {
        current = new Uint8Array(current.buffer, current.byteOffset, current.length + slice.length);
      } else {
        if (current) {
          segments.push(current);
        }
        current = slice;
      }
    }
    if (current) {
      segments.push(current);
    }
    return segments;
  }
  async function unzipChunkSegments(inputData, chunk, workerPool) {
    const { minv, maxv } = chunk;
    const blocks = scanBgzfBlocks(inputData, minv.blockPosition, maxv.blockPosition);
    const inflated = await inflateEachBlock(inputData, blocks, workerPool);
    if (inflated) {
      const { slices, cpositions: cpositions2, dpositions: dpositions2 } = trimBlocks(inflated, blocks, minv, maxv);
      return { segments: mergeContiguous(slices), cpositions: cpositions2, dpositions: dpositions2 };
    }
    const { buffer, cpositions, dpositions } = await decompressChunkInOneCall(inputData, blocks, chunk);
    return { segments: [buffer], cpositions, dpositions };
  }
  var POOL_MIN_DECOMPRESSED_BYTES = 4e5;
  function decompressedBytes(blocks) {
    let total = 0;
    for (const block of blocks) {
      total += block.decompressedSize;
    }
    return total;
  }
  async function inflateEachBlock(inputData, blocks, workerPool) {
    if (workerPool && decompressedBytes(blocks) >= POOL_MIN_DECOMPRESSED_BYTES) {
      return (await workerPool.decompressBlocks(inputData, blocks)).blocks;
    }
    if (inflateFootprint(blocks) > MAX_INFLATE_BYTES) {
      return (await inflateHere(inputData, blocks)).blocks;
    }
    return void 0;
  }
  async function decompressChunkInOneCall(inputData, blocks, { minv, maxv }) {
    try {
      const result = await decompressChunkSlice(scannedInput(inputData, blocks), minv.blockPosition, minv.dataPosition, maxv.blockPosition, maxv.dataPosition);
      return {
        buffer: result.buffer,
        cpositions: result.cpositions,
        dpositions: result.dpositions
      };
    } catch (error) {
      throw wrapGzipHeaderError(error);
    }
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/walkContainer.js
  var WALK_FORMAT = 8;
  var WalkFormatError = class extends Error {
    constructor() {
      super(...arguments);
      this.name = "WalkFormatError";
    }
  };
  var DEFAULT_MAX_CACHE_BYTES = 64 * 1024 * 1024;
  var DEFAULT_CACHE_IDLE_TIMEOUT_MS = 3 * 60 * 1e3;
  var decoder = new TextDecoder();
  var ROW_KINDS = /* @__PURE__ */ new Map([
    ["tile", ["ref", "nodes", "route", "walk", "abridged"]],
    ["departures", ["departure"]],
    ["detail", ["nodes", "route", "walk"]],
    ["blocks", ["blocks"]]
  ]);
  async function unitText(bytes, unit) {
    const text2 = await unzip(bytes).then((unzipped) => decoder.decode(unzipped), (error) => {
      throw new WalkFormatError(`${unit} is not whole gzip members`, {
        cause: error
      });
    });
    if (!text2.endsWith("\n")) {
      throw new WalkFormatError(`${unit} ends partway through a line: ${JSON.stringify(text2.slice(-40))}`);
    }
    return text2;
  }
  var linesOf = (text2) => text2.split("\n").filter((line) => line !== "");
  var unitLines = async (bytes, unit) => linesOf(await unitText(bytes, unit));
  var unitHead = (unit) => ["#unit", unit.refName, unit.start, unit.end, unit.kind, unit.name].join("	");
  function unitName(unit) {
    return `The unit at byte ${unit.offset} of the walk file, ${unit.refName}'s ${unit.kind} ${unit.name} over [${unit.start}, ${unit.end}) as its table lists it,`;
  }
  function endOfTableBefore({ header, tables }, table) {
    let start = header.offset + header.length;
    for (const { offset, length } of tables.values()) {
      if (offset < table.offset) {
        start = Math.max(start, offset + length);
      }
    }
    return start;
  }
  function decimal(text2) {
    const value = Number(text2);
    return text2 !== void 0 && /^\d+$/.test(text2) && Number.isSafeInteger(value) ? value : void 0;
  }
  function tableLength(head, refName) {
    const [tag, seq, start, end, kind, name2, ...more] = head.split("	");
    const length = decimal(end);
    return more.length === 0 && length !== void 0 && [tag, seq, start, kind, name2].join("	") === ["#unit", refName, "0", "table", "."].join("	") ? length : void 0;
  }
  var FIXED_COLUMNS = /* @__PURE__ */ new Map([
    ["ref", 12],
    ["nodes", 6],
    ["route", 7],
    ["walk", 11],
    ["abridged", 11],
    ["blocks", 8],
    ["departure", 15]
  ]);
  var TAG = /^[A-Za-z][A-Za-z0-9]*:[A-Za-z]:/;
  function untagged(row) {
    var _a, _b;
    const fixed = (_b = FIXED_COLUMNS.get((_a = row.split("	", 4)[3]) !== null && _a !== void 0 ? _a : "")) !== null && _b !== void 0 ? _b : Infinity;
    let at2 = -1;
    let found = 0;
    while (found < fixed) {
      at2 = row.indexOf("	", at2 + 1);
      found = at2 < 0 ? Infinity : found + 1;
    }
    return found === fixed ? row.slice(at2 + 1).split("	").find((col) => !TAG.test(col)) : void 0;
  }
  function lacking(row) {
    var _a;
    const fixed = FIXED_COLUMNS.get((_a = row.split("	", 4)[3]) !== null && _a !== void 0 ? _a : "");
    return fixed !== void 0 && row.split("	", fixed).length < fixed ? fixed : void 0;
  }
  function checkUnit(unit, head, rows) {
    var _a;
    var _b, _c;
    const stated2 = unitHead(unit);
    const kinds = ROW_KINDS.get(unit.kind);
    let stray;
    let extra;
    let short;
    if (kinds !== void 0) {
      for (const row of rows) {
        const cols = row.split("	");
        const kind = (_b = cols[3]) !== null && _b !== void 0 ? _b : "";
        const fixed = FIXED_COLUMNS.get(kind);
        if (stray === void 0 && (cols[0] !== unit.refName || !kinds.includes(kind))) {
          stray = row;
        }
        if (fixed !== void 0 && cols.length !== fixed) {
          if (cols.length < fixed) {
            short !== null && short !== void 0 ? short : short = row;
          } else if (extra === void 0) {
            for (let k = fixed; k < cols.length; k++) {
              if (!TAG.test(cols[k])) {
                extra = row;
              }
            }
          }
        }
      }
    }
    if (head !== stated2) {
      throw new WalkFormatError(`${unitName(unit)} starts ${JSON.stringify((_c = head === null || head === void 0 ? void 0 : head.slice(0, 80)) !== null && _c !== void 0 ? _c : "")}`);
    } else if (stray !== void 0) {
      throw new WalkFormatError(`${unitName(unit)} holds a row that is not one of ${unit.refName}'s ${kinds === null || kinds === void 0 ? void 0 : kinds.join(", ")} rows: ${JSON.stringify(stray.slice(0, 80))}`);
    } else if (extra !== void 0) {
      throw new WalkFormatError(`${unitName(unit)} holds a row with a column after its fixed ones that is no tag, ${JSON.stringify((_a = untagged(extra)) === null || _a === void 0 ? void 0 : _a.slice(0, 40))}: ${JSON.stringify(extra.slice(0, 80))}`);
    } else if (short !== void 0) {
      throw new WalkRowError(`${unitName(unit)} holds a row of fewer columns than the ${lacking(short)} its kind holds: ${JSON.stringify(short.slice(0, 80))}`);
    }
  }
  function integerTag(fields, tag) {
    const field = fields.find((f) => f.startsWith(`${tag}:i:`));
    return field === void 0 ? void 0 : +field.slice(tag.length + 3);
  }
  function formatError(format) {
    return new WalkFormatError(format > WALK_FORMAT ? `This walk file is format ${format}; this version of @gmod/gfa-tabix reads format ${WALK_FORMAT}, so update the viewer, or @gmod/gfa-tabix, to one that reads format ${format}` : `This walk file is format ${format}; @gmod/gfa-tabix reads format ${WALK_FORMAT}, so rebuild it with gfa-to-tabix 5.0 or later`);
  }
  function parseDirectory(text2, kind) {
    var _a;
    const [first = "", ...rest] = text2.split("\n").filter((line) => line !== "");
    const fields = first.split("	");
    if (fields[0] !== kind) {
      throw new WalkFormatError(kind === "#walks" ? `This is not a walk file's directory: its first line starts ${JSON.stringify(first.slice(0, 40))}, not #walks` : `This is not an events file's directory: its first line starts ${JSON.stringify(first.slice(0, 40))}, not #events`);
    }
    const format = (_a = integerTag(fields, "format")) !== null && _a !== void 0 ? _a : 1;
    if (kind === "#walks" && format !== WALK_FORMAT) {
      throw formatError(format);
    }
    let header;
    const tables = /* @__PURE__ */ new Map();
    const lengths = /* @__PURE__ */ new Map();
    for (const line of rest) {
      const [name2 = "", offset, length, ...more] = line.split("	");
      const range2 = { offset: Number(offset), length: Number(length) };
      const known = name2 === "#header" || !name2.startsWith("#");
      if (name2 === "#length") {
        const [, sequence = "", bp, ...after] = line.split("	");
        const stated2 = decimal(bp);
        if (after.length > 0 || sequence === "" || stated2 === void 0) {
          throw new WalkFormatError(`A walk file directory #length line holds other than a sequence and its length in decimal: ${line}`);
        }
        lengths.set(sequence, stated2);
      } else if (known && (more.length > 0 || !Number.isSafeInteger(range2.offset) || !Number.isSafeInteger(range2.length))) {
        throw new WalkFormatError(`A walk file directory line holds no byte range, or more than one: ${line}`);
      }
      if (name2 === "#header") {
        header = range2;
      } else if (known) {
        tables.set(name2, range2);
      }
    }
    if (!header) {
      throw new WalkFormatError("The walk file directory has no #header line");
    }
    return {
      walks: fields.filter((f) => !f.startsWith("bytes:i:")),
      bytes: integerTag(fields, "bytes"),
      header,
      tables,
      lengths: new Map([...lengths].filter(([sequence]) => tables.has(sequence)))
    };
  }
  function once(read) {
    let held;
    return () => {
      if (!held) {
        const started = read();
        started.catch(() => {
          if (held === started) {
            held = void 0;
          }
        });
        held = started;
      }
      return held;
    };
  }
  function raceAbort(promise, signal) {
    return signal ? new Promise((resolve, reject) => {
      const onAbort = () => {
        reject(signal.reason instanceof Error ? signal.reason : new Error(String(signal.reason)));
      };
      promise.then(resolve, reject).finally(() => {
        signal.removeEventListener("abort", onAbort);
      });
      signal.throwIfAborted();
      signal.addEventListener("abort", onAbort, { once: true });
    }) : promise;
  }
  var NEAR_BYTES = 64 * 1024;
  var RUN_BYTES = 4 * 1024 * 1024;
  function nearRanges(ranges) {
    const runs = [];
    for (const range2 of [...ranges].sort((a, b) => a.offset - b.offset)) {
      const run = runs.at(-1);
      const end = range2.offset + range2.length;
      if (run && range2.offset - run.end <= NEAR_BYTES && end - run.start <= RUN_BYTES) {
        run.ranges.push(range2);
        run.end = Math.max(run.end, end);
      } else {
        runs.push({ start: range2.offset, end, ranges: [range2] });
      }
    }
    return runs;
  }
  function sharedRead(read, takers) {
    let held;
    let left = takers;
    return () => {
      const reading = held !== null && held !== void 0 ? held : read();
      left -= 1;
      held = left > 0 ? reading : void 0;
      return reading;
    };
  }
  function touchingUnits(units) {
    const runs = [];
    for (const unit of [...units].sort((a, b) => a.offset - b.offset)) {
      const run = runs.at(-1);
      const last = run === null || run === void 0 ? void 0 : run.at(-1);
      if (run && last && last.offset + last.length === unit.offset) {
        run.push(unit);
      } else {
        runs.push([unit]);
      }
    }
    return runs;
  }
  var WalkContainer = class {
    constructor(data, directory, { maxCacheBytes = DEFAULT_MAX_CACHE_BYTES, cacheIdleTimeoutMs = DEFAULT_CACHE_IDLE_TIMEOUT_MS, cacheBudget } = {}, kind = "#walks") {
      this.tableReads = /* @__PURE__ */ new Map();
      this.directoryBytes = once(() => this.directory.readFile());
      this.readDirectory = once(async () => parseDirectory(decoder.decode(await this.directoryBytes()), this.kind));
      this.headerLines = once(async () => {
        var _a;
        const directory2 = await this.readDirectory();
        const { offset, length } = directory2.header;
        const header = await unitLines(await this.data.read(length, offset), "The header unit");
        if (header[0] !== directory2.walks.join("	")) {
          throw new WalkFormatError(`The ${this.noun}'s directory does not match its data: the directory states ${directory2.walks.join(" ")}, the data ${(_a = header[0]) !== null && _a !== void 0 ? _a : `no ${this.kind} line`}`);
        }
        return header;
      });
      this.header = once(async () => {
        const header = await this.headerLines();
        const { bytes } = await this.readDirectory();
        const { size } = await this.data.stat();
        if (size > 0 && bytes !== size) {
          throw new WalkFormatError(`The ${this.noun}'s directory does not match its data: the directory states ${bytes !== null && bytes !== void 0 ? bytes : "no"} bytes, the data holds ${size}`);
        }
        return header;
      });
      this.data = data;
      this.directory = directory;
      this.kind = kind;
      this.noun = kind === "#walks" ? "walk file" : "events file";
      this.unitBytes = new SharedReadCache({
        cacheKey: (unit) => `${unit.offset}:${unit.length}`,
        sizeOf: (bytes) => bytes.byteLength,
        maxSize: maxCacheBytes,
        idleTimeoutMs: typeof setInterval === "function" ? cacheIdleTimeoutMs : 0,
        budget: cacheBudget
      });
    }
    clearCache() {
      this.unitBytes.clear();
    }
    // Drops a unit's bytes, as for one whose rows a reader refused
    forget(unit) {
      this.unitBytes.delete(unit);
    }
    // The reference sequences, in the directory's order, once the directory
    // and the data agree
    async sequences() {
      await this.header();
      return this.sequenceNames();
    }
    // The same from the directory alone
    async sequenceNames() {
      return [...(await this.readDirectory()).tables.keys()];
    }
    // A sequence's units in file order, once the directory and the data
    // agree; none for a sequence the file lacks
    async units(refName) {
      const table = this.sequenceTable(refName);
      table.catch(() => void 0);
      await this.header();
      return (await table).units;
    }
    // A sequence's length and units by its table, with no stat() call; none and
    // 0 for a sequence the file lacks
    async sequenceTable(refName) {
      const [table] = await this.tables([refName]);
      return table !== null && table !== void 0 ? table : { length: 0, units: [] };
    }
    // Each sequence's length, as the directory states it or else as its
    // table does, once the directory and the data agree; 0 for a sequence
    // the file lacks
    async lengths(refNames) {
      const { lengths } = await this.readDirectory();
      const unstated = refNames.filter((refName) => !lengths.has(refName));
      const reading = this.tables(unstated);
      reading.catch(() => void 0);
      await this.header();
      const tables = await reading;
      const read = new Map(unstated.map((refName, k) => [refName, tables[k]]));
      return refNames.map((refName) => {
        var _a;
        var _b, _c;
        return (_c = (_b = lengths.get(refName)) !== null && _b !== void 0 ? _b : (_a = read.get(refName)) === null || _a === void 0 ? void 0 : _a.length) !== null && _c !== void 0 ? _c : 0;
      });
    }
    // Each sequence's table, where the tables not yet read that lie within
    // NEAR_BYTES of each other come in one read of at most RUN_BYTES
    async tables(refNames) {
      const directory = await this.readDirectory();
      const tables = [...new Set(refNames)].flatMap((refName) => {
        const range2 = directory.tables.get(refName);
        return range2 && !this.tableReads.has(refName) ? [{ refName, ...range2 }] : [];
      });
      const fetches = /* @__PURE__ */ new Map();
      for (const { start, end, ranges } of nearRanges(tables)) {
        const fetched = sharedRead(() => this.data.read(end - start, start), ranges.length);
        for (const { refName, offset, length } of ranges) {
          let taken = false;
          fetches.set(refName, async () => {
            const first = !taken;
            taken = true;
            return first ? (await fetched()).subarray(offset - start, offset - start + length) : await this.data.read(length, offset);
          });
        }
      }
      return Promise.all(refNames.map((refName) => this.tableRead(refName, directory, fetches.get(refName))()));
    }
    tableRead(refName, directory, fetch2) {
      var _a;
      const range2 = directory.tables.get(refName);
      const read = (_a = this.tableReads.get(refName)) !== null && _a !== void 0 ? _a : once(async () => {
        const [checked, table] = await Promise.allSettled([
          this.headerLines(),
          range2 && fetch2 ? this.table(refName, directory, range2, fetch2) : { length: 0, units: [] }
        ]);
        if (checked.status === "rejected") {
          throw checked.reason;
        } else if (table.status === "rejected") {
          throw table.reason;
        }
        return table.value;
      });
      this.tableReads.set(refName, read);
      return read;
    }
    async table(refName, directory, range2, fetch2) {
      const { offset } = range2;
      const [head = "", ...entries] = await unitLines(await fetch2(), `${refName}'s table`);
      const length = tableLength(head, refName);
      const stated2 = directory.lengths.get(refName);
      if (length === void 0) {
        throw new WalkFormatError(`${refName}'s table, at byte ${offset} of the walk file, starts ${JSON.stringify(head.slice(0, 80))}`);
      } else if (stated2 !== void 0 && stated2 !== length) {
        throw new WalkFormatError(`The walk file's directory does not match its data: the directory states ${refName} is ${stated2} bp, its table ${length} bp`);
      }
      const units = entries.map((line) => {
        const [tag, seq = "", start, end, kind = "", name2 = "", at2, size, ...more] = line.split("	");
        const unit = {
          refName: seq,
          start: Number(start),
          end: Number(end),
          kind,
          name: name2,
          offset: Number(at2),
          length: Number(size)
        };
        if (tag !== "#entry" || more.length > 0 || seq !== refName || ![unit.start, unit.end, unit.offset, unit.length].every(Number.isSafeInteger)) {
          throw new WalkFormatError(`${refName}'s unit table holds ${line}`);
        }
        return unit;
      });
      let covered = endOfTableBefore(directory, range2);
      for (const unit of units) {
        if (unit.offset !== covered) {
          throw new WalkFormatError(`${refName}'s unit table lists its ${unit.kind} ${unit.name} at byte ${unit.offset} of the walk file, where the bytes its entries cover so far end at byte ${covered}: a table's entries leave no gap and do not overlap`);
        }
        covered = unit.offset + unit.length;
      }
      if (covered !== offset) {
        throw new WalkFormatError(`${refName}'s unit table is at byte ${offset} of the walk file, where the bytes its entries cover end at byte ${covered}: a table's entries leave no gap and do not overlap`);
      }
      return { length, units };
    }
    // Each unit's bytes, by its offset. Units not held whose byte ranges touch
    // are fetched by one read, which stops once every caller of every unit of it
    // has aborted
    bytesOf(units, signal) {
      const wanted = [...new Map(units.map((u) => [u.offset, u])).values()].filter((u) => u.length > 0);
      const runOf = /* @__PURE__ */ new Map();
      for (const run of touchingUnits(wanted.filter((unit) => !this.unitBytes.has(unit)))) {
        for (const unit of run) {
          runOf.set(unit, run);
        }
      }
      const fetches = new SharedReadCache({
        cacheKey: (run) => {
          var _a;
          return String((_a = run[0]) === null || _a === void 0 ? void 0 : _a.offset);
        }
      });
      return wanted.map((unit) => {
        var _a, _b, _c;
        const run = (_a = runOf.get(unit)) !== null && _a !== void 0 ? _a : [unit];
        const first = (_b = run[0]) !== null && _b !== void 0 ? _b : unit;
        const last = (_c = run.at(-1)) !== null && _c !== void 0 ? _c : unit;
        const bytes = this.unitBytes.get(unit, signal, async (wantedBy) => {
          const fetched = await fetches.get(run, wantedBy, (reading) => this.data.read(last.offset + last.length - first.offset, first.offset, { signal: reading }));
          const at2 = unit.offset - first.offset;
          return new Uint8Array(fetched.subarray(at2, at2 + unit.length));
        });
        return { unit, bytes };
      });
    }
    /**
     * The lines of each unit, without its `#unit` line, in the order given.
     * Units are fetched as bytesOf does, and each is gunzipped on its own.
     */
    async read(units, signal) {
      const held = /* @__PURE__ */ new Map();
      await Promise.all(this.bytesOf(units, signal).map(async ({ unit, bytes }) => {
        const read = await bytes;
        try {
          const [head, ...rest] = await unitLines(read, unitName(unit));
          checkUnit(unit, head, rest);
          held.set(unit.offset, rest);
        } catch (error) {
          this.unitBytes.delete(unit);
          throw error;
        }
      }));
      return units.map((unit) => {
        var _a;
        return (_a = held.get(unit.offset)) !== null && _a !== void 0 ? _a : [];
      });
    }
    /**
     * Hands `use` each unit's text one after another, with where its rows start
     * past the `#unit` line, so that no more than one unit's is held. It makes
     * the requests `read` does. `lines` checks the rows and gives what `read`
     * gives, for a caller that does not check each row as it reads the text.
     */
    async each(units, signal, use) {
      const reads = [];
      const wanted = this.bytesOf(units, signal).map(({ unit, bytes }, k) => {
        reads[k] = bytes;
        bytes.catch(() => {
        });
        return unit;
      });
      for (const [k, unit] of wanted.entries()) {
        signal === null || signal === void 0 ? void 0 : signal.throwIfAborted();
        const bytes = await reads[k];
        reads[k] = void 0;
        const refuse2 = (error) => {
          this.unitBytes.delete(unit);
          throw error;
        };
        const text2 = await unitText(bytes, unitName(unit)).catch(refuse2);
        const head = `${unitHead(unit)}
`;
        const lines = () => {
          const [first, ...rest] = linesOf(text2);
          try {
            checkUnit(unit, first, rest);
          } catch (error) {
            refuse2(error);
          }
          return rest;
        };
        if (text2.startsWith(head)) {
          use(unit, text2, head.length, lines);
        } else {
          use(unit, "", 0, lines);
        }
      }
    }
  };

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/foldedRuns.js
  function foldedColumns(fragments, { threshold, changes }) {
    let stretches = 0;
    let held = 0;
    for (const f of fragments) {
      stretches += f.stretches.length;
      for (const s of f.stretches) {
        for (const range2 of s.folded) {
          held += range2.to - range2.from;
        }
      }
    }
    const from = new Int32Array(stretches);
    const to = new Int32Array(stretches);
    const order = new Int32Array(held);
    const numberOf = new Int32Array(changes.starts.length).fill(-1);
    let k = 0;
    let at2 = 0;
    for (const f of fragments) {
      for (const s of f.stretches) {
        from[k] = at2;
        for (const range2 of s.folded) {
          for (let i = range2.from; i < range2.to; i++) {
            const c = changes.order.at(i);
            numberOf[c] = 0;
            order[at2++] = c;
          }
        }
        to[k++] = at2;
      }
    }
    let listed2 = 0;
    for (let c = 0; c < numberOf.length; c++) {
      if (numberOf[c] === 0) {
        numberOf[c] = listed2++;
      }
    }
    for (let i = 0; i < held; i++) {
      order[i] = numberOf[order[i]];
    }
    const column = (values) => {
      const out = new Float64Array(listed2);
      for (let c = 0; c < values.length; c++) {
        if (numberOf[c] >= 0) {
          out[numberOf[c]] = values[c];
        }
      }
      return out;
    };
    return {
      kind: "changes",
      threshold,
      apart: APART_BP,
      from,
      to,
      order,
      starts: column(changes.starts),
      skippedBp: column(changes.skippedBp),
      addedBp: column(changes.addedBp)
    };
  }
  function breakpointsOf(fragments, { starts, skippedBp }) {
    const n = fragments.reduce((sum, f) => sum + f.stretches.length, 0);
    const ends = new Float64Array(2 * n);
    let at2 = 0;
    for (const f of fragments) {
      for (const { lo, hi } of f.stretches) {
        ends[at2++] = lo;
        ends[at2++] = hi;
      }
    }
    const changes = new Float64Array(2 * starts.length);
    starts.forEach((start, c) => {
      changes[2 * c] = start;
      changes[2 * c + 1] = start + skippedBp[c];
    });
    return { changes: changes.sort(), ends: ends.sort() };
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/walkDeparture.js
  var ATTACH_BP = 65536;
  function squeezer(holes, refName) {
    const spans = holes.filter((h) => h.refName === refName).sort((a, b) => a.start - b.start);
    return spans.length === 0 ? (bp) => bp : (bp) => {
      let out = bp;
      for (const { start, end } of spans) {
        if (end > bp) {
          break;
        }
        out -= end - start;
      }
      return out;
    };
  }
  function adjacentSteps(d, squeeze) {
    return d.ownBp === 0 && d.leaveReversed === d.rejoinReversed && squeeze(d.leavePos) === squeeze(d.rejoinPos);
  }
  function departureKind(d, squeeze = (bp) => bp) {
    if (d.leaveReversed !== d.rejoinReversed) {
      return "switch";
    }
    const leave = squeeze(d.leavePos);
    const rejoin = squeeze(d.rejoinPos);
    return leave === rejoin ? "adjacent" : (d.leaveReversed ? rejoin > leave : rejoin < leave) ? "back" : "forward";
  }
  var lacksContig = (d) => d.missingBp > 0;
  function departureStretch(d) {
    const leaveBase = d.leaveReversed ? d.leavePos : d.leavePos - 1;
    const rejoinBase = d.rejoinReversed ? d.rejoinPos - 1 : d.rejoinPos;
    const lo = Math.max(0, Math.min(leaveBase, rejoinBase));
    return [lo, Math.max(lo, leaveBase, rejoinBase) + 1];
  }
  function leavesOrRejoinsOn(d, span) {
    const [lo, hi] = departureStretch(d);
    const on2 = (base) => base >= span.start && base < span.end;
    return on2(lo) || on2(hi - 1);
  }
  var attachesOwnSteps = (d, drawn, attachBp) => d.ownBp <= attachBp && leavesOrRejoinsOn(d, drawn);
  var count = (field, row, least2 = 0) => {
    const n = Number(field);
    if (field === void 0 || field === "" || !Number.isInteger(n) || n < least2) {
      throw new WalkRowError(`not a departure row: ${row.join("	")}`);
    }
    return n;
  };
  var strand = (field, row) => {
    if (field !== "+" && field !== "-") {
      throw new WalkRowError(`not a departure row: ${row.join("	")}`);
    }
    return field === "-";
  };
  var N_TAG = "nBp:i:";
  function taggedN(cols, from) {
    const tag = cols.slice(from + 12).find((col) => col.startsWith(N_TAG));
    return tag === void 0 ? {} : { nBp: count(tag.slice(N_TAG.length), cols, 1) };
  }
  function parseDepartureRow(cols, from = 3) {
    const n = (k) => count(cols[from + k], cols);
    const passes = (k) => count(cols[from + k], cols, 1);
    return {
      name: cols[from + 1],
      hapStart: n(2),
      ownBp: n(3),
      missingBp: n(4),
      leavePos: n(5),
      leaveReversed: strand(cols[from + 6], cols),
      leavePasses: passes(7),
      rejoinPos: n(8),
      rejoinReversed: strand(cols[from + 9], cols),
      rejoinPasses: passes(10),
      fromSteps: false,
      ...taggedN(cols, from)
    };
  }
  function departureOwnTiles(cols, from = 3) {
    const field = cols[from + 11];
    const starts = field === "." || field === void 0 ? [] : field.split(",");
    return starts.map((start) => {
      const n = Number(start);
      if (start === "" || !Number.isSafeInteger(n) || n < 0) {
        throw new WalkRowError(`a departure record's ownTiles is not a list of tile starts: ${cols.join("	")}`);
      }
      return n;
    });
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/util.js
  var RegionTooLargeError = class extends Error {
    constructor(message, limit, windowBp, fitsBp, overBytes) {
      super(message);
      this.regionTooLarge = true;
      this.name = "NodeLimitError";
      this.limit = limit;
      this.windowBp = windowBp;
      this.fitsBp = fitsBp;
      this.zoomHelps = overBytes === void 0 || overBytes.zoomHelps === true;
      if (overBytes) {
        this.bytes = overBytes.bytes;
      }
    }
  };
  var SEP = "#";
  function panSNSample(refName) {
    return refName.split(SEP)[0];
  }
  function panSNContig(refName) {
    const parts = refName.split(SEP);
    return parts.length >= 3 ? parts.slice(2).join(SEP) : parts.length === 2 ? parts[1] : refName;
  }
  function panSNHaplotype(refName) {
    const parts = refName.split(SEP);
    return parts.length >= 3 ? `${parts[0]}${SEP}${parts[1]}` : void 0;
  }
  function panSNHaplotypeOrSample(refName) {
    var _a;
    return (_a = panSNHaplotype(refName)) !== null && _a !== void 0 ? _a : panSNSample(refName);
  }
  function panSNMatchesPrefix(refName, prefix) {
    return prefix !== void 0 && (refName === prefix || refName.startsWith(prefix + SEP));
  }
  var precise = (n) => Number.parseFloat(n.toPrecision(3));
  function bpString(bp) {
    const mb = precise(bp / 1e6);
    return mb >= 1 ? `${mb.toLocaleString("en-US")}Mbp` : bp >= 1e3 ? `${precise(bp / 1e3).toLocaleString("en-US")}Kbp` : `${Math.floor(bp)}bp`;
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/walkDepartures.js
  var bpOnR = (e) => {
    var _a;
    return e.hi - e.lo - ((_a = e.skipped) !== null && _a !== void 0 ? _a : 0);
  };
  var bpOfContig = (e) => {
    var _a;
    return bpOnR(e) + ((_a = e.added) !== null && _a !== void 0 ? _a : 0);
  };
  var onR = (start) => !Number.isNaN(start);
  var STRUCTURAL_BP = 50;
  var refOf = (d) => d.refEnd - d.refStart;
  var isStructural = (d) => d.altLength !== refOf(d) || d.invertedBp > 0 || d.repeatedBp > 0 || d.loaded === false;
  var isSmall = (d) => refOf(d) < STRUCTURAL_BP && d.altLength < STRUCTURAL_BP;
  function spreadGap(departures, gaps) {
    const beside2 = [];
    for (const small of [true, false]) {
      const ends = departures.filter((d) => !d.gap && isStructural(d) && isSmall(d) === small).flatMap((d) => [
        { at: d.refStart, d },
        { at: d.refEnd, d }
      ]).sort((a, b) => a.at - b.at);
      const places = [...gaps];
      for (const place2 of places) {
        let i = firstPast(ends, place2 - STRUCTURAL_BP);
        for (; i < ends.length && ends[i].at < place2 + STRUCTURAL_BP; i++) {
          const { d } = ends[i];
          if (!d.gap) {
            d.loaded = false;
            d.gap = true;
            places.push(d.refStart, d.refEnd);
            beside2.push(d.refStart, d.refEnd);
          }
        }
      }
    }
    return beside2;
  }
  function firstPast(ends, at2) {
    let [low, high] = [0, ends.length];
    while (low < high) {
      const mid = low + high >> 1;
      if (ends[mid].at > at2) {
        high = mid;
      } else {
        low = mid + 1;
      }
    }
    return low;
  }
  var overGap = (start, end, referenceGaps = []) => start < end && referenceGaps.some(([a, b]) => a < end && b > start);
  function walkDepartures(source, refName, opts = {}) {
    return chainsDepartures(cutChains(source), refName, opts);
  }
  function* cutChains({ fragments, departures, nodes }) {
    const length = (id) => {
      const node = nodes.get(id);
      return node ? node.end - node.start : 0;
    };
    const byPath2 = /* @__PURE__ */ new Map();
    const add = (name2, item) => {
      const items = byPath2.get(name2);
      if (items) {
        items.push(item);
      } else {
        byPath2.set(name2, [item]);
      }
    };
    for (const f of fragments) {
      add(f.name, {
        hap: [f.hapStart - f.trimmedBefore, f.hapEnd + f.trimmedAfter],
        fragment: f
      });
    }
    for (const d of departures) {
      add(d.name, { hap: [d.hapStart, d.hapStart + d.ownBp], departure: d });
    }
    for (const [name2, items] of byPath2) {
      const own = items.flatMap((item) => "departure" in item ? [item.departure] : []);
      yield {
        name: name2,
        events: pathEvents(items, length),
        jumps: own.filter((d) => departureKind(d) === "forward").map(jumpOf),
        gaps: own.filter(lacksContig).flatMap((d) => [d.leavePos, d.rejoinPos])
      };
    }
  }
  var jumpOf = ({ hapStart, leavePos, rejoinPos }) => ({
    at: hapStart,
    lo: Math.min(leavePos, rejoinPos),
    hi: Math.max(leavePos, rejoinPos)
  });
  function isOnReference(name2, refName) {
    return name2 === refName || panSNHaplotypeOrSample(name2) === panSNHaplotypeOrSample(refName);
  }
  function chainsDepartures(paths, refName, { referenceGaps } = {}) {
    var _a;
    const byHaplotype = /* @__PURE__ */ new Map();
    for (const { name: name2, events, jumps, gaps } of paths) {
      if (isOnReference(name2, refName)) {
        continue;
      }
      const haplotype = panSNHaplotypeOrSample(name2);
      let read = byHaplotype.get(haplotype);
      if (!read) {
        read = { h: { haplotype, covered: [], departures: [] }, passes: [] };
        byHaplotype.set(haplotype, read);
      }
      const visits = withoutFarVisits(events);
      readPath(visits, read.h);
      if (gaps.length > 0) {
        read.h.gaps = ((_a = read.h.gaps) !== null && _a !== void 0 ? _a : []).concat(gaps);
      }
      read.passes.push({ events, jumps, visits });
    }
    return [...byHaplotype.values()].map(({ h, passes }) => {
      var _a2;
      for (const d of h.departures) {
        if (overGap(d.refStart, d.refEnd, referenceGaps)) {
          d.loaded = false;
          d.gap = true;
          h.gaps = ((_a2 = h.gaps) !== null && _a2 !== void 0 ? _a2 : []).concat(d.refStart, d.refEnd);
        }
      }
      if (h.gaps) {
        h.gaps = h.gaps.concat(spreadGap(h.departures, h.gaps)).sort((a, b) => a - b);
      }
      h.departures.sort((a, b) => a.refStart - b.refStart || a.refEnd - b.refEnd);
      h.covered = coveredOnce(h.covered);
      const twice = passesTwice(passes);
      if (twice.length > 0) {
        h.passedTwice = twice;
      }
      return h;
    });
  }
  function passesTwice(paths) {
    const starts = [];
    const ends = [];
    const pass = (lo, hi) => {
      starts.push(lo);
      ends.push(hi);
    };
    for (const { events, jumps, visits } of paths) {
      for (const e of events) {
        if (e.kind === "on" && e.hi > e.lo) {
          pass(e.lo, e.hi);
        }
      }
      for (const [lo, hi] of visits.passed) {
        pass(lo, hi);
      }
      const seen = new Set(visits.jumps);
      for (const { at: at2, lo, hi } of jumps) {
        if (!seen.has(at2)) {
          seen.add(at2);
          pass(lo, hi);
        }
      }
    }
    return deeperThanOnce(starts, ends);
  }
  function deeperThanOnce(startList, endList) {
    const starts = Float64Array.from(startList).sort();
    const ends = Float64Array.from(endList).sort();
    const out = [];
    let depth = 0;
    let open = 0;
    let j = 0;
    for (const start of starts) {
      while (ends[j] <= start) {
        if (depth === 2) {
          closeSpan(out, open, ends[j]);
        }
        depth--;
        j++;
      }
      depth++;
      if (depth === 2) {
        open = start;
      }
    }
    for (; j < ends.length; j++) {
      if (depth === 2) {
        closeSpan(out, open, ends[j]);
      }
      depth--;
    }
    return out;
  }
  function closeSpan(out, lo, hi) {
    const last = out.at(-1);
    if (last && last[1] >= lo) {
      last[1] = Math.max(last[1], hi);
    } else if (hi > lo) {
      out.push([lo, hi]);
    }
  }
  function unreadEnds(items) {
    const ends = [];
    let reach = -Infinity;
    for (const { hap } of items.toSorted((a, b) => a.hap[0] - b.hap[0])) {
      if (hap[0] > reach && reach > -Infinity) {
        ends.push(hap[0]);
      }
      reach = Math.max(reach, hap[1]);
    }
    return ends;
  }
  var on = (from, to, reversed) => ({
    kind: "on",
    lo: Math.min(from, to),
    hi: Math.max(from, to),
    reversed
  });
  function turns(f, length) {
    const out = [];
    let hap = f.hapStart;
    let last;
    for (let i = 0; i < f.ids.length; i++) {
      const bp = length(f.ids[i]);
      const start = f.refStarts[i];
      if (onR(start)) {
        const reversed = f.against[i] === 1;
        if (last && last.reversed !== reversed) {
          out.push({
            hap: last.hap,
            order: 0,
            pos: last.pos,
            reversed: last.reversed,
            exit: true
          }, { hap, order: 1, pos: reversed ? start + bp : start, reversed });
        }
        last = { pos: reversed ? start : start + bp, reversed, hap: hap + bp };
      }
      hap += bp;
    }
    return out;
  }
  function pathEvents(items, length) {
    var _a, _b, _c;
    const unread = unreadEnds(items);
    const anchors = [];
    for (const item of items) {
      if ("fragment" in item) {
        const f = item.fragment;
        const n = f.ids.length;
        const sa = f.refStarts[0];
        const sb = f.refStarts[n - 1];
        const ra = f.against[0] === 1;
        const rb = f.against[n - 1] === 1;
        if (onR(sa)) {
          const pos = ra ? sa + length(f.ids[0]) : sa;
          anchors.push({ hap: f.hapStart, order: 1, pos, reversed: ra });
        }
        for (const turn of turns(f, length)) {
          anchors.push(turn);
        }
        if (onR(sb)) {
          const pos = rb ? sb : sb + length(f.ids[n - 1]);
          anchors.push({ hap: f.hapEnd, order: 0, pos, reversed: rb, exit: true });
        }
      } else {
        const d = item.departure;
        anchors.push({
          hap: d.hapStart,
          order: 0,
          pos: d.leavePos,
          reversed: d.leaveReversed,
          own: d.ownBp - ((_a = d.nBp) !== null && _a !== void 0 ? _a : 0),
          at: d.hapStart,
          gap: lacksContig(d)
        }, {
          hap: d.hapStart + d.ownBp,
          order: 1,
          pos: d.rejoinPos,
          reversed: d.rejoinReversed
        });
      }
    }
    anchors.sort((a, b) => a.hap - b.hap || a.order - b.order);
    const events = [];
    let cur;
    let end;
    const close = () => {
      if (cur) {
        events.push(on(cur.pos, end !== null && end !== void 0 ? end : cur.pos, cur.reversed));
      }
      cur = void 0;
      end = void 0;
    };
    let gap = 0;
    let before;
    for (const a of anchors) {
      const resumes = gap < unread.length && a.hap >= unread[gap];
      while (gap < unread.length && a.hap >= unread[gap]) {
        gap++;
      }
      if (resumes && before) {
        const bp = a.hap - before.hap;
        const from = (_b = end !== null && end !== void 0 ? end : cur === null || cur === void 0 ? void 0 : cur.pos) !== null && _b !== void 0 ? _b : Number.NaN;
        const followsR = (cur === null || cur === void 0 ? void 0 : cur.reversed) === a.reversed && (a.reversed ? from - a.pos : a.pos - from) === bp;
        if (!followsR) {
          close();
          events.push({ kind: "own", bp, loaded: false });
        }
      }
      before = a;
      if (cur && cur.reversed !== a.reversed) {
        close();
      }
      if (a.order === 1) {
        cur !== null && cur !== void 0 ? cur : cur = { pos: a.pos, reversed: a.reversed };
      } else if (a.exit) {
        if (cur) {
          end = a.pos;
        }
      } else {
        cur !== null && cur !== void 0 ? cur : cur = { pos: a.pos, reversed: a.reversed };
        end = a.pos;
        close();
        events.push({
          kind: "own",
          bp: (_c = a.own) !== null && _c !== void 0 ? _c : 0,
          at: a.at,
          ...a.gap === true ? { loaded: false, gap: true } : {}
        });
      }
    }
    close();
    return events;
  }
  var entry = (e) => e.reversed ? e.hi : e.lo;
  var exit = (e) => e.reversed ? e.lo : e.hi;
  var apart = (e, p, q) => Math.max(e.lo - Math.max(p, q), Math.min(p, q) - e.hi);
  var visitOrder = ({ from, to }) => {
    const p = exit(from.e);
    const q = entry(to.e);
    return [Math.min(p, q), Math.max(p, q), to.index - from.index];
  };
  function visitsFirst(a, b) {
    const x = visitOrder(a);
    const y = visitOrder(b);
    const k = x.findIndex((value, n) => value !== y[n]);
    return a.bp !== b.bp ? a.bp < b.bp : k >= 0 && x[k] < y[k];
  }
  function shortestFarVisit(events) {
    const ons = [];
    let hap = 0;
    events.forEach((e, index) => {
      if (e.kind === "on") {
        ons.push({ e, index, hap });
        hap += bpOfContig(e);
      } else {
        hap += e.bp;
      }
    });
    let best;
    for (let i = 0; i + 2 < ons.length; i++) {
      const from = ons[i];
      const left = exit(from.e);
      const leftHap = from.hap + bpOfContig(from.e);
      let limit = Infinity;
      let last;
      for (let j = i + 1; j < ons.length; j++) {
        const to = ons[j];
        const bp = to.hap - leftHap;
        if (bp >= limit || best && bp > best.bp) {
          break;
        }
        if (to.e.reversed === from.e.reversed) {
          const back = entry(to.e);
          if (!last) {
            limit = apart(to.e, left, left);
          } else if (apart(last, back, back) > bp && ons.slice(i + 1, j).every(({ e }) => e.reversed !== from.e.reversed || apart(e, left, back) > bp) && !mayFollowR(events, from.index) && !mayFollowR(events, ons[j - 1].index)) {
            const visit = { from, to, bp };
            if (!best || visitsFirst(visit, best)) {
              best = visit;
            }
          }
          last = to.e;
        }
      }
    }
    return best;
  }
  function mayFollowR(events, index) {
    const from = events[index];
    const gap = events[index + 1];
    const to = events[index + 2];
    if ((from === null || from === void 0 ? void 0 : from.kind) !== "on" || (to === null || to === void 0 ? void 0 : to.kind) !== "on" || (gap === null || gap === void 0 ? void 0 : gap.kind) !== "own" || gap.loaded !== false || from.reversed !== to.reversed) {
      return false;
    }
    const onward = from.reversed ? exit(from) - entry(to) : entry(to) - exit(from);
    return onward > 0 && Math.abs(onward - gap.bp) <= gap.bp;
  }
  function withoutFarVisits(events) {
    var _a, _b;
    const copies = [];
    const jumps = /* @__PURE__ */ new Set();
    let trunk = events;
    for (; ; ) {
      const visit = shortestFarVisit(trunk);
      if (!visit) {
        break;
      }
      const { from, to, bp } = visit;
      const inside = trunk.slice(from.index + 1, to.index);
      const own = [];
      let copy = [];
      let since = [];
      let last = from.e;
      let visiting;
      const endCopy = () => {
        if (copy.length > 0) {
          copies.push(copy);
        }
        copy = [];
      };
      for (const e of [...inside, to.e]) {
        if (e.kind === "own") {
          since.push(e);
        } else {
          const visits = e !== to.e && e.reversed === from.e.reversed;
          const gap = since.reduce((sum, o) => sum + o.bp, 0);
          const loaded = since.every((o) => o.loaded !== false);
          const acrossGap = (visiting === null || visiting === void 0 ? void 0 : visiting.gap) === true || since.some((o) => o.gap);
          const far = Math.abs(entry(e) - exit(last)) > bp;
          if (far && last.reversed === e.reversed) {
            for (const { at: at2 } of since) {
              if (at2 !== void 0) {
                jumps.add(at2);
              }
            }
          }
          if (visits) {
            const follows = copy.length > 0 && !far;
            if (!follows) {
              endCopy();
            }
            copy = follows ? [...copy, ...since, e] : [e];
            visiting = {
              bp: ((_a = visiting === null || visiting === void 0 ? void 0 : visiting.bp) !== null && _a !== void 0 ? _a : 0) + gap + bpOfContig(e),
              loaded: (_b = visiting === null || visiting === void 0 ? void 0 : visiting.loaded) !== null && _b !== void 0 ? _b : loaded,
              gap: acrossGap
            };
          } else {
            endCopy();
            if (visiting) {
              own.push({
                kind: "own",
                bp: visiting.bp + gap,
                visit: true,
                ...visiting.loaded && loaded ? {} : { loaded: false },
                ...acrossGap ? { loaded: false, gap: true } : {}
              });
            } else {
              for (const o of since) {
                own.push(o);
              }
            }
            visiting = void 0;
            if (e !== to.e) {
              own.push(e);
            }
          }
          since = [];
          last = e;
        }
      }
      trunk = [
        ...trunk.slice(0, from.index + 1),
        ...own,
        ...trunk.slice(to.index)
      ];
    }
    const passed = [trunk, ...copies].flatMap((chain2) => chain2.flatMap((e, i) => {
      const a = chain2[i - 1];
      const b = chain2[i + 1];
      if (e.kind !== "own" || !e.visit || e.loaded === false || (a === null || a === void 0 ? void 0 : a.kind) !== "on" || (b === null || b === void 0 ? void 0 : b.kind) !== "on" || a.reversed !== b.reversed) {
        return [];
      }
      const [lo, hi] = a.reversed ? [b.hi, a.lo] : [a.hi, b.lo];
      return hi > lo ? [[lo, hi]] : [];
    }));
    return { trunk, copies, jumps, passed };
  }
  function readsBackToFront(events) {
    const all = events.filter((e) => e.kind === "on");
    const walked = all.filter((e) => e.hi > e.lo);
    const stretches = walked.length > 0 ? walked : all;
    const first = all[0];
    const last = all.at(-1);
    const bp = (reversed) => stretches.filter((e) => e.reversed === reversed).reduce((sum, e) => sum + (bpOnR(e) || 1), 0);
    const along = bp(false);
    const against = bp(true);
    const progress = first && last ? (last.reversed ? last.lo : last.hi) - (first.reversed ? first.hi : first.lo) : 0;
    return along === 0 || against === 0 || progress === 0 && along !== against ? against > along : progress === 0 ? twinSortsFirst(events) : progress < 0;
  }
  function twinSortsFirst(events) {
    const key = (e, turned2) => e.kind === "on" ? [e.lo, e.hi, Number(e.reversed !== turned2)] : [-1, e.bp, 0];
    const own = events.flatMap((e) => key(e, false));
    const twin = events.toReversed().flatMap((e) => key(e, true));
    const k = own.findIndex((value, n) => value !== twin[n]);
    return k >= 0 && twin[k] < own[k];
  }
  function chainCrossings(events) {
    var _a;
    const flip2 = readsBackToFront(events);
    const crossings = [];
    const spans = [];
    let prevEnd = Number.NaN;
    let own = 0;
    let inverted = 0;
    let loaded = true;
    let gap = false;
    for (const e of flip2 ? events.toReversed() : events) {
      if (e.kind === "own") {
        own += e.bp;
        loaded && (loaded = e.loaded !== false);
        gap || (gap = e.gap === true);
      } else if (e.reversed !== flip2) {
        inverted += bpOnR(e);
        own += (_a = e.added) !== null && _a !== void 0 ? _a : 0;
      } else {
        if (!Number.isNaN(prevEnd) && (e.lo !== prevEnd || own + inverted > 0 || gap)) {
          crossings.push({
            from: prevEnd,
            to: e.lo,
            ownBp: own,
            invertedBp: inverted,
            loaded,
            gap
          });
          if (e.lo > prevEnd) {
            spans.push([prevEnd, e.lo]);
          }
        }
        if (e.hi > e.lo) {
          spans.push([e.lo, e.hi]);
        }
        prevEnd = e.hi;
        own = 0;
        inverted = 0;
        loaded = true;
        gap = false;
      }
    }
    return { flip: flip2, crossings, covered: merged(spans) };
  }
  function merged(spans) {
    const out = [];
    for (const [lo, hi] of spans.toSorted((a, b) => a[0] - b[0])) {
      const last = out.at(-1);
      if (last && lo <= last[1]) {
        last[1] = Math.max(last[1], hi);
      } else {
        out.push([lo, hi]);
      }
    }
    return out;
  }
  function readPath({ trunk, copies }, h) {
    const own = chainCrossings(trunk);
    let reached = own.covered;
    for (const c of own.crossings) {
      h.departures.push(departureOf(c));
    }
    for (const span of reached) {
      h.covered.push(span);
    }
    const read = copies.map(chainCrossings).toSorted(byPlaceOnR);
    for (const { crossings, covered } of read) {
      for (const c of crossings) {
        const [lo, hi] = [Math.min(c.from, c.to), Math.max(c.from, c.to)];
        if (!reached.some(([a, b]) => a <= hi && b >= lo)) {
          h.departures.push(departureOf(c));
        }
      }
      for (const span of covered.flatMap((c) => outside(c, reached))) {
        h.covered.push(span);
      }
      reached = merged([...reached, ...covered]);
    }
  }
  function byPlaceOnR(a, b) {
    var _a, _b, _c, _d;
    var _e, _f, _g, _h;
    const rest = () => {
      const x = JSON.stringify([a.covered, a.crossings]);
      const y = JSON.stringify([b.covered, b.crossings]);
      return x < y ? -1 : Number(x > y);
    };
    return ((_e = (_a = a.covered[0]) === null || _a === void 0 ? void 0 : _a[0]) !== null && _e !== void 0 ? _e : 0) - ((_f = (_b = b.covered[0]) === null || _b === void 0 ? void 0 : _b[0]) !== null && _f !== void 0 ? _f : 0) || ((_g = (_c = a.covered.at(-1)) === null || _c === void 0 ? void 0 : _c[1]) !== null && _g !== void 0 ? _g : 0) - ((_h = (_d = b.covered.at(-1)) === null || _d === void 0 ? void 0 : _d[1]) !== null && _h !== void 0 ? _h : 0) || rest();
  }
  function departureOf(c) {
    const repeated = c.to < c.from ? c.from - c.to : 0;
    return {
      refStart: c.from,
      refEnd: repeated > 0 ? c.from : c.to,
      altLength: c.ownBp + c.invertedBp + repeated,
      invertedBp: c.invertedBp,
      repeatedBp: repeated,
      ...repeated > 0 ? { copied: [c.to, c.from] } : {},
      ...c.loaded ? {} : { loaded: false },
      ...c.gap ? { gap: true } : {}
    };
  }
  function outside([lo, hi], spans) {
    const out = [];
    let from = lo;
    for (const [a, b] of spans) {
      if (b > from && a < hi) {
        if (a > from) {
          out.push([from, a]);
        }
        from = b;
      }
    }
    if (from < hi) {
      out.push([from, hi]);
    }
    return out;
  }
  function coveredOnce(spans) {
    const points = [...new Set(spans.flat())].sort((a, b) => a - b);
    const out = [];
    let lastPath = -1;
    for (let k = 0; k + 1 < points.length; k++) {
      const a = points[k];
      const b = points[k + 1];
      const paths = spans.flatMap(([s, e], i) => s <= a && e >= b ? [i] : []);
      const last = out.at(-1);
      if (paths.length !== 1) {
        lastPath = -1;
      } else if (last && paths[0] === lastPath && last[1] === a) {
        last[1] = b;
      } else {
        out.push([a, b]);
        lastPath = paths[0];
      }
    }
    return out;
  }
  var FORMS_STEP_BUDGET = 16e6;

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/walkGaps.js
  var GAP_KINDS = ["steps", "read", "own", "unread"];
  function groupByName(items, refName) {
    const out = /* @__PURE__ */ new Map();
    for (const item of items) {
      if (item.name !== refName) {
        const list2 = out.get(item.name);
        if (list2) {
          list2.push(item);
        } else {
          out.set(item.name, [item]);
        }
      }
    }
    return out;
  }
  function firstEnding(spans, at2, touching = false) {
    let lo = 0;
    let hi = spans.length;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      const end = spans[mid].end;
      if (touching ? end >= at2 : end > at2) {
        hi = mid;
      } else {
        lo = mid + 1;
      }
    }
    return lo;
  }
  function firstStarting(spans, at2) {
    let lo = 0;
    let hi = spans.length;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (spans[mid].start >= at2) {
        hi = mid;
      } else {
        lo = mid + 1;
      }
    }
    return lo;
  }
  var runEnd = (run, bp) => run.hapOffset + bp[run.ids.length];
  function walkGaps({ runs, attach, fragments, departures, refName, before, attached, breakpoint: breakpoint2, spans }) {
    var _a, _b, _c, _d, _e, _f;
    const inFragment = /* @__PURE__ */ new Map();
    for (const { run, first, last } of spans) {
      inFragment.set(run, [...(_a = inFragment.get(run)) !== null && _a !== void 0 ? _a : [], [first, last]]);
    }
    const fragmentStep = (run, i) => {
      var _a2;
      var _b2;
      return (_b2 = (_a2 = inFragment.get(run)) === null || _a2 === void 0 ? void 0 : _a2.some(([first, last]) => i >= first && i <= last)) !== null && _b2 !== void 0 ? _b2 : false;
    };
    const runsBy = groupByName(runs, refName);
    const attachBy = groupByName(attach, refName);
    const fragmentsBy = groupByName(fragments, refName);
    const departuresBy = groupByName(departures, refName);
    const names = [
      .../* @__PURE__ */ new Set([...fragmentsBy.keys(), ...departuresBy.keys()])
    ].sort();
    const gaps = [];
    for (const name2 of names) {
      const walkRuns = [...(_b = runsBy.get(name2)) !== null && _b !== void 0 ? _b : []].sort((a, b) => a.hapOffset - b.hapOffset);
      const attachSteps = [];
      for (const run of (_c = attachBy.get(name2)) !== null && _c !== void 0 ? _c : []) {
        const marks = attached.get(run);
        if (marks) {
          const bp = before(run);
          for (const i of marks) {
            attachSteps.push({
              start: run.hapOffset + bp[i],
              end: run.hapOffset + bp[i + 1],
              id: run.ids[i],
              rev: run.rev[i],
              attached: true
            });
          }
        }
      }
      const placed2 = ((_d = departuresBy.get(name2)) !== null && _d !== void 0 ? _d : []).map((d) => ({ d, start: d.hapStart, end: d.hapStart + d.ownBp })).sort((a, b) => a.start - b.start || a.end - b.end);
      const walkFragments = [...(_e = fragmentsBy.get(name2)) !== null && _e !== void 0 ? _e : []].sort((a, b) => a.hapStart - b.hapStart);
      let anchors;
      const anchorsOf2 = () => {
        anchors !== null && anchors !== void 0 ? anchors : anchors = walkRuns.flatMap((run) => {
          const bp = before(run);
          return [...run.ids.keys()].filter((i) => !Number.isNaN(run.refStarts[i]) || run.ids[i] === SKIPPED).map((i) => ({
            run,
            i,
            start: run.hapOffset + bp[i],
            end: run.hapOffset + bp[i + 1]
          }));
        }).sort((a, b) => a.start - b.start);
        return anchors;
      };
      const breakpointsAround = (start, end) => {
        const all = anchorsOf2();
        const back = firstEnding(all, start) - 1;
        const lastAnchor = back >= 0 ? all[back] : void 0;
        const nextAnchor = all[firstStarting(all, end)];
        const backPlaced = firstEnding(placed2, start) - 1;
        const lastPlaced = backPlaced >= 0 ? placed2[backPlaced] : void 0;
        const nextPlaced = placed2[firstStarting(placed2, end)];
        const beforeFromPlaced = lastPlaced !== void 0 && (!lastAnchor || lastPlaced.end > lastAnchor.end);
        const afterFromPlaced = nextPlaced !== void 0 && (!nextAnchor || nextPlaced.start < nextAnchor.start);
        return {
          before: beforeFromPlaced ? lastPlaced.d.rejoinPos : lastAnchor ? breakpoint2(lastAnchor.run, lastAnchor.i, true).pos : Number.NaN,
          after: afterFromPlaced ? nextPlaced.d.leavePos : nextAnchor ? breakpoint2(nextAnchor.run, nextAnchor.i, false).pos : Number.NaN
        };
      };
      const stepsIn2 = (start, end) => {
        var _a2;
        const out = [];
        for (const run of walkRuns) {
          const bp = before(run);
          if (run.hapOffset <= end && runEnd(run, bp) >= start) {
            const marks = attached.get(run);
            let read;
            let lo = 0;
            let hi = run.ids.length;
            while (lo < hi) {
              const mid = lo + hi >> 1;
              if (run.hapOffset + bp[mid + 1] >= start) {
                hi = mid;
              } else {
                lo = mid + 1;
              }
            }
            for (let i = lo; i < run.ids.length && run.hapOffset + bp[i] <= end; i++) {
              const s = run.hapOffset + bp[i];
              const e = run.hapOffset + bp[i + 1];
              const isAttached = (_a2 = marks === null || marks === void 0 ? void 0 : marks.has(i)) !== null && _a2 !== void 0 ? _a2 : false;
              const inStretch = !fragmentStep(run, i) && (e > start && s < end || s === e && isAttached);
              if (inStretch && !isAttached && (read === null || read === void 0 ? void 0 : read.end) === s) {
                read.end = e;
              } else if (inStretch) {
                const step2 = {
                  start: s,
                  end: e,
                  id: run.ids[i],
                  rev: run.rev[i],
                  attached: isAttached
                };
                out.push(step2);
                read = isAttached ? void 0 : step2;
              } else {
                read = void 0;
              }
            }
          }
        }
        for (const x of attachSteps) {
          if (x.end > start && x.start < end || x.start === x.end && x.start >= start && x.start <= end) {
            out.push(x);
          }
        }
        return out.sort((a, b) => a.start - b.start || a.end - b.end);
      };
      const reach = (start, end, forward2) => {
        let at2 = forward2 ? end : start;
        for (const x of forward2 ? placed2 : [...placed2].reverse()) {
          if (forward2 && x.end > start && x.start <= at2 && x.end > at2) {
            at2 = x.end;
          } else if (!forward2 && x.start < end && x.end >= at2 && x.start < at2) {
            at2 = x.start;
          }
        }
        return at2;
      };
      const stretches = [];
      const first = walkFragments[0];
      const last = walkFragments.at(-1);
      const rowStart = first ? reach(first.hapStart - first.trimmedBefore, first.hapStart, false) : Infinity;
      const rowEnd = last ? reach(last.hapEnd, last.hapEnd + last.trimmedAfter, true) : -Infinity;
      if (first && rowStart < first.hapStart) {
        stretches.push({
          name: name2,
          edge: 1,
          start: rowStart,
          end: first.hapStart,
          fragment: first
        });
      }
      walkFragments.forEach((f, k) => {
        const next = walkFragments[k + 1];
        if (next) {
          stretches.push({
            name: name2,
            edge: 0,
            start: f.hapEnd,
            end: next.hapStart,
            fragment: f
          });
        }
      });
      if (last && rowEnd > last.hapEnd) {
        stretches.push({
          name: name2,
          edge: 2,
          start: last.hapEnd,
          end: rowEnd,
          fragment: last
        });
      }
      for (const x of placed2) {
        const outside2 = x.end > x.start && (!first || x.end <= rowStart || x.start >= rowEnd);
        if (outside2) {
          stretches.push({ name: name2, edge: 3, start: x.start, end: x.end });
        }
      }
      stretches.sort((a, b) => a.start - b.start || a.edge - b.edge);
      for (const stretch of stretches) {
        const { start, end } = stretch;
        const inSteps = stepsIn2(start, end);
        const sized = inSteps.filter((x) => x.end > x.start);
        const zeroSteps = inSteps.filter((x) => x.end === x.start && x.attached);
        const from = firstEnding(placed2, start, true);
        const inPlaced = [];
        for (let k = from; k < placed2.length && placed2[k].start <= end; k++) {
          inPlaced.push(placed2[k]);
        }
        const sizedPlaced = inPlaced.filter((x) => x.end > start && x.start < end);
        const zeroPlaced = inPlaced.filter((x) => x.end === x.start && x.start > start && x.start < end);
        const points = /* @__PURE__ */ new Set([start, end]);
        for (const x of [...sized, ...sizedPlaced, ...zeroPlaced]) {
          for (const p2 of [x.start, x.end]) {
            if (p2 > start && p2 < end) {
              points.add(p2);
            }
          }
        }
        const sorted = [...points].sort((a, b) => a - b);
        const segments = [];
        let lastOwner;
        const add = (kind, bp, more = {}, owner) => {
          var _a2, _b2;
          const prev = segments.at(-1);
          if (bp > 0 && (prev === null || prev === void 0 ? void 0 : prev.kind) === kind && prev.bp > 0 && (kind !== "own" || lastOwner === owner)) {
            prev.bp += bp;
            prev.after = (_a2 = more.after) !== null && _a2 !== void 0 ? _a2 : prev.after;
            for (const [j, id] of ((_b2 = more.ids) !== null && _b2 !== void 0 ? _b2 : []).entries()) {
              prev.ids.push(id);
              prev.rev.push(more.rev[j]);
            }
          } else {
            segments.push({
              kind,
              bp,
              missingBp: 0,
              before: Number.NaN,
              after: Number.NaN,
              ids: [],
              rev: [],
              ...more
            });
            lastOwner = owner;
          }
        };
        let p = 0;
        let z = 0;
        const flushZeros = (at2) => {
          var _a2;
          for (; z < zeroSteps.length && zeroSteps[z].start <= at2; z++) {
            const x = zeroSteps[z];
            add("steps", 0, { ids: [x.id], rev: [x.rev] });
          }
          for (const x of zeroPlaced) {
            if (x.start === at2) {
              add("own", 0, {
                missingBp: x.d.missingBp,
                nBp: (_a2 = x.d.nBp) !== null && _a2 !== void 0 ? _a2 : 0
              }, x.d);
            }
          }
        };
        for (let k = 0; k + 1 < sorted.length; k++) {
          const a = sorted[k];
          const b = sorted[k + 1];
          flushZeros(a);
          while (p < sized.length && sized[p].end <= a) {
            p++;
          }
          const candidate = sized[p];
          const step2 = candidate && candidate.start <= a && candidate.end >= b ? candidate : void 0;
          const own = sizedPlaced.find((x) => x.start <= a && x.end >= b);
          const bp = b - a;
          if (step2) {
            add(step2.attached ? "steps" : "read", bp, step2.attached ? { ids: [step2.id], rev: [step2.rev] } : {});
          } else if (own) {
            add("own", bp, {
              missingBp: own.d.missingBp,
              nBp: (_f = own.d.nBp) !== null && _f !== void 0 ? _f : 0
            }, own.d);
          } else {
            add("unread", bp, breakpointsAround(a, b));
          }
        }
        flushZeros(end);
        gaps.push({ ...stretch, segments });
      }
    }
    return gaps;
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/walkRows.js
  var isPlaceholder = (id) => id < 0;
  function integerTag2(line, tag) {
    const match = new RegExp(`(?:^|\\t)${tag}:i:(\\d+)`).exec(line);
    return match ? +match[1] : void 0;
  }
  var INTEGER_TAGS = [
    "format",
    "tile",
    "revisited",
    "leftout",
    "nRuns"
  ];
  function stringTag(line, tag) {
    var _a;
    return (_a = new RegExp(`(?:^|\\t)${tag}:Z:([^\\t]+)`).exec(line)) === null || _a === void 0 ? void 0 : _a[1];
  }
  function walkHeader(lines) {
    var _a, _b;
    const header = {
      references: [],
      haplotypes: [],
      holes: []
    };
    for (const line of lines) {
      const [key, value = "", start = "", end = ""] = line.split("	");
      if (key === "#reference") {
        header.references.push(value);
      } else if (key === "#haplotype") {
        header.haplotypes.push(value);
      } else if (key === "#hole") {
        header.holes.push({ refName: value, start: +start, end: +end });
      } else if (key === "#walks") {
        for (const tag of INTEGER_TAGS) {
          const stated2 = integerTag2(line, tag);
          if (stated2 !== void 0) {
            (_a = header[tag]) !== null && _a !== void 0 ? _a : header[tag] = stated2;
          }
        }
        const graph = stringTag(line, "graph");
        if (graph !== void 0) {
          (_b = header.graph) !== null && _b !== void 0 ? _b : header.graph = graph;
        }
      }
    }
    return header;
  }
  function walkNameFilter(wanted, referenceHaplotype) {
    return wanted === void 0 || wanted.length === 0 ? void 0 : (name2) => panSNMatchesPrefix(name2, referenceHaplotype) || wanted.some((prefix) => panSNMatchesPrefix(name2, prefix));
  }
  function walksKept(wanted, refName) {
    return walkNameFilter(wanted, panSNHaplotypeOrSample(refName));
  }
  function consecutivePieces(pieces) {
    const byPath2 = /* @__PURE__ */ new Map();
    for (const row of pieces) {
      const key = `${row.name}	${row.fragStart}`;
      const list2 = byPath2.get(key);
      if (list2) {
        list2.push(row);
      } else {
        byPath2.set(key, [row]);
      }
    }
    const runs = [];
    for (const line of byPath2.values()) {
      line.sort((a, b) => a.piece - b.piece);
      let from = 0;
      for (let i = 1; i <= line.length; i++) {
        if (i === line.length || line[i].piece !== line[i - 1].piece + 1) {
          runs.push(line.slice(from, i));
          from = i;
        }
      }
    }
    return runs;
  }
  function joinPieces(rows) {
    return consecutivePieces(rows).map(decodeRun);
  }
  function decodeRun(pieces) {
    var _a;
    const n = pieces.reduce((sum, p) => sum + p.n, 0);
    const ids = new Int32Array(n);
    const rev = new Uint8Array(n);
    const refStarts = new Float64Array(n).fill(Number.NaN);
    const against = new Uint8Array(n);
    const pieceStarts2 = [];
    const pieceChunks = [];
    const bp = pieces.some((p) => p.steps.bp) ? new Int32Array(n).fill(-1) : void 0;
    const unloaded = [];
    const own = [];
    let at2 = 0;
    for (const p of pieces) {
      for (const steps2 of (_a = p.own) !== null && _a !== void 0 ? _a : []) {
        own.push({ ...steps2, from: at2 + steps2.from, to: at2 + steps2.to });
      }
      if (at2 > 0) {
        pieceStarts2.push(at2);
      }
      pieceChunks.push(p.chunkStart);
      if (p.steps.bp) {
        bp === null || bp === void 0 ? void 0 : bp.set(p.steps.bp, at2);
      }
      if (p.abridged) {
        unloaded.push({ from: at2, to: at2 + p.n, piece: p.abridged });
      }
      ids.set(p.steps.ids, at2);
      rev.set(p.steps.rev, at2);
      if (p.steps.refStarts) {
        refStarts.set(p.steps.refStarts, at2);
      }
      if (p.steps.against) {
        against.set(p.steps.against, at2);
      }
      at2 += p.n;
    }
    const first = pieces[0];
    return {
      name: first.name,
      fragStart: first.fragStart,
      hapOffset: first.hapOffset,
      firstPiece: first.piece,
      pieceStarts: pieceStarts2,
      pieceChunks,
      ids,
      rev,
      refStarts,
      against,
      ...bp ? { bp } : {},
      ...unloaded.length > 0 ? { unloaded } : {},
      ...own.length > 0 ? { own } : {}
    };
  }
  var MEMO_SLOTS = 1 << 16;
  var MEMO_MASK = MEMO_SLOTS - 1;
  var memoKeys = () => new Float64Array(MEMO_SLOTS).fill(Number.NaN);
  function linkHeld(memo, a, b) {
    const slot = a & MEMO_MASK;
    const same = memo.from[slot] === a;
    const held = same && (memo.to[2 * slot] === b || memo.to[2 * slot + 1] === b);
    if (!held) {
      memo.to[2 * slot + 1] = same ? memo.to[2 * slot] : Number.NaN;
      memo.to[2 * slot] = b;
      memo.from[slot] = a;
    }
    return held;
  }
  function stringOrder(x) {
    const m = Math.abs(x);
    let digits = 1;
    let pad = 1e11;
    while (m >= 10 ** digits) {
      digits++;
      pad /= 10;
    }
    return (x < 0 ? 0 : 2 ** 48) + (m * pad * 16 + digits);
  }
  function linkLines(links, kept) {
    const distinct = new PairSet();
    const chosen = [];
    const sources = [];
    const targets = [];
    for (let i = 0; i < links.length; i += 2) {
      const a = links[i];
      const b = links[i + 1];
      const source = Math.floor(a / 2);
      const target = Math.floor(b / 2);
      if (kept.has(source) && kept.has(target) && distinct.add(a, b)) {
        chosen.push(i);
        sources.push(2 * stringOrder(source) + (a & 1));
        targets.push(2 * stringOrder(target) + (b & 1));
      }
    }
    const order = Array.from(chosen.keys()).sort((x, y) => sources[x] - sources[y] || targets[x] - targets[y]);
    const lines = [];
    for (const k of order) {
      lines.push(links[chosen[k]], links[chosen[k] + 1]);
    }
    return lines;
  }
  var PairSet = class {
    constructor() {
      this.keys = new Float64Array(2048).fill(Number.NaN);
      this.size = 0;
    }
    // whether the pair is new, which the set holds from now on
    add(a, b) {
      if (4 * (this.size + 1) > this.keys.length) {
        const held = this.keys;
        this.keys = new Float64Array(2 * held.length).fill(Number.NaN);
        this.size = 0;
        for (let k = 0; k < held.length; k += 2) {
          if (!Number.isNaN(held[k])) {
            this.add(held[k], held[k + 1]);
          }
        }
      }
      const { keys } = this;
      const mask = keys.length / 2 - 1;
      const mixed = Math.imul(a | 0, 2654435761) ^ (b | 0);
      let slot = Math.imul(mixed ^ mixed >>> 16, 2246822507) & mask;
      while (!Number.isNaN(keys[2 * slot]) && !(keys[2 * slot] === a && keys[2 * slot + 1] === b)) {
        slot = slot + 1 & mask;
      }
      const fresh = Number.isNaN(keys[2 * slot]);
      if (fresh) {
        keys[2 * slot] = a;
        keys[2 * slot + 1] = b;
        this.size++;
      }
      return fresh;
    }
  };
  function linkSteps(ids, rev, from, to, memo, add) {
    const first = Math.max(from, 0);
    const end = Math.min(to, ids.length - 1);
    let before = first <= end ? ids[first] : SKIPPED;
    let a = first <= end ? before * 2 + rev[first] : 0;
    for (let k = first + 1; k <= end; k++) {
      const id = ids[k];
      const b = id * 2 + rev[k];
      if (before !== SKIPPED && id !== SKIPPED && !linkHeld(memo, a, b)) {
        add(a, b);
      }
      before = id;
      a = b;
    }
  }
  function bpBefore(ids, stated2, length) {
    const out = new Float64Array(ids.length + 1);
    for (let i = 0; i < ids.length; i++) {
      const bp = stated2 === void 0 ? -1 : stated2[i];
      out[i + 1] = out[i] + (bp < 0 ? length(ids[i]) : bp);
    }
    return out;
  }
  function stepsOver(refStarts, bp, start, end) {
    let first = -1;
    let last = -1;
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < refStarts.length; i++) {
      const at2 = refStarts[i];
      const to = at2 + bp[i + 1] - bp[i];
      if (at2 < end && to > start) {
        first = first < 0 ? i : first;
        last = i;
        lo = at2 < lo ? at2 : lo;
        hi = to > hi ? to : hi;
      }
    }
    return { first, last, lo, hi };
  }
  function keepSteps(ids, first, last, kept, lastKept) {
    for (let i = first; i <= last; i++) {
      const id = ids[i];
      const slot = id & MEMO_MASK;
      if (lastKept[slot] !== id) {
        lastKept[slot] = id;
        kept.add(id);
      }
    }
  }
  function indexSteps(ids, into, at2, lastId, lastIndex, indexOf) {
    for (let j = 0; j < ids.length; j++) {
      const id = ids[j];
      const slot = id & MEMO_MASK;
      if (lastId[slot] !== id) {
        lastId[slot] = id;
        lastIndex[slot] = indexOf(id);
      }
      into[at2 + j] = lastIndex[slot];
    }
  }
  function firstOnR(refStarts, from, to) {
    let i = from;
    while (i < to && Number.isNaN(refStarts[i])) {
      i++;
    }
    return i < to ? i : -1;
  }
  function lastOnR(refStarts, from, to) {
    let i = to - 1;
    while (i >= from && Number.isNaN(refStarts[i])) {
      i--;
    }
    return i >= from ? i : -1;
  }
  function departingPairs(refStarts, against, bp, from, to, squeeze, out) {
    let last = -1;
    for (let i = from; i < to; i++) {
      const start = refStarts[i];
      if (!Number.isNaN(start)) {
        if (last >= 0) {
          const leaveReversed = against[last] === 1;
          const rejoinReversed = against[i] === 1;
          const leavePos = leaveReversed ? refStarts[last] : refStarts[last] + bp[last + 1] - bp[last];
          const rejoinPos = rejoinReversed ? start + bp[i + 1] - bp[i] : start;
          const ownBp = bp[i] - bp[last + 1];
          const adjacent = ownBp === 0 && leaveReversed === rejoinReversed && (leavePos === rejoinPos || squeeze(leavePos) === squeeze(rejoinPos));
          if (!adjacent) {
            out.push(last, i);
          }
        }
        last = i;
      }
    }
  }
  var edgeKey = (name2, pos, reversed, hap) => `${name2}	${pos}	${reversed ? "-" : "+"}	${hap}`;
  function walkCut(readRuns2, nodes, refName, records, options = {}) {
    var _a, _b;
    const { squeeze = (bp) => bp, attach = [], links: linked = true } = options;
    const { windowStart, windowEnd, passesOf: passesOf2, before, attaches, breakpoint: breakpoint2, runs, spans } = walkSpans(readRuns2, nodes, options);
    const links = [];
    const linkedTo = new PairSet();
    const linkMemo = {
      from: memoKeys(),
      to: new Float64Array(2 * MEMO_SLOTS).fill(Number.NaN)
    };
    const link = (a, b) => {
      if (linked && linkedTo.add(a, b)) {
        links.push(a, b);
      }
    };
    const walk = (run, from, to) => {
      if (linked) {
        linkSteps(run.ids, run.rev, from, to, linkMemo, link);
      }
    };
    const kept = /* @__PURE__ */ new Set();
    for (const [id, node] of nodes) {
      if (node.onWindow) {
        kept.add(id);
      }
    }
    const lastKept = memoKeys();
    for (const span of spans) {
      keepSteps(span.run.ids, span.first, span.last, kept, lastKept);
    }
    const runEnd2 = (run) => run.hapOffset + before(run)[run.ids.length];
    const spansOf = /* @__PURE__ */ new Map();
    for (const span of spans) {
      const held = (_a = spansOf.get(span.run)) !== null && _a !== void 0 ? _a : [];
      spansOf.set(span.run, held);
      held.push(span);
    }
    const returned = (run, i) => {
      var _a2;
      return ((_a2 = spansOf.get(run)) === null || _a2 === void 0 ? void 0 : _a2.some(({ first, last }) => first <= i && i <= last)) === true;
    };
    const fragments = [];
    for (const { run, first, last } of spans) {
      const { ids, rev } = run;
      const bp = before(run);
      walk(run, first, last);
      const hapStart = run.hapOffset + bp[first];
      const hapEnd = run.hapOffset + bp[last + 1];
      const held = ((_b = run.unloaded) !== null && _b !== void 0 ? _b : []).filter(({ from, to }) => from <= last && to > first);
      const unloadedSteps = held.reduce((sum, { from, to }) => sum + Math.min(to, last + 1) - Math.max(from, first), 0);
      fragments.push({
        name: run.name,
        fragStart: run.fragStart,
        hapStart,
        hapEnd,
        ids: ids.subarray(first, last + 1),
        rev: rev.subarray(first, last + 1),
        refStarts: run.refStarts.subarray(first, last + 1),
        against: run.against.subarray(first, last + 1),
        trimmedBefore: hapStart - run.hapOffset,
        trimmedAfter: runEnd2(run) - hapEnd,
        ...held.length > 0 ? { abridged: held.map((u) => u.piece), unloadedSteps } : {}
      });
    }
    const departures = [];
    const attached = /* @__PURE__ */ new Map();
    const markAttached = (run, from, to) => {
      var _a2;
      const marks = (_a2 = attached.get(run)) !== null && _a2 !== void 0 ? _a2 : /* @__PURE__ */ new Set();
      attached.set(run, marks);
      for (let k = from; k < to; k++) {
        marks.add(k);
        const id = run.ids[k];
        const slot = id & MEMO_MASK;
        if (lastKept[slot] !== id) {
          lastKept[slot] = id;
          kept.add(id);
        }
      }
    };
    const unloadedIn = (run, from, to) => {
      var _a2;
      return ((_a2 = run.unloaded) !== null && _a2 !== void 0 ? _a2 : []).filter((u) => u.from < to && u.to > from).map((u) => u.piece);
    };
    const pairs = [];
    for (const run of runs) {
      if (run.name === refName) {
        continue;
      }
      const { ids, rev, refStarts, against } = run;
      const bp = before(run);
      const bounds = pieceBounds(run);
      for (let p = 0; p + 1 < bounds.length; p++) {
        pairs.length = 0;
        departingPairs(refStarts, against, bp, bounds[p], bounds[p + 1], squeeze, pairs);
        for (let q = 0; q < pairs.length; q += 2) {
          const last = pairs[q];
          const i = pairs[q + 1];
          const leaveReversed = against[last] === 1;
          const rejoinReversed = against[i] === 1;
          const ends = {
            ownBp: bp[i] - bp[last + 1],
            leavePos: leaveReversed ? refStarts[last] : refStarts[last] + bp[last + 1] - bp[last],
            leaveReversed,
            rejoinPos: rejoinReversed ? refStarts[i] + bp[i + 1] - bp[i] : refStarts[i],
            rejoinReversed
          };
          const [lo, hi] = departureStretch(ends);
          if (lo < windowEnd && hi > windowStart) {
            const d = {
              name: run.name,
              hapStart: run.hapOffset + bp[last + 1],
              ownBp: ends.ownBp,
              missingBp: 0,
              leavePos: ends.leavePos,
              leaveReversed,
              leavePasses: passesOf2(ids[last]),
              rejoinPos: ends.rejoinPos,
              rejoinReversed,
              rejoinPasses: passesOf2(ids[i]),
              fromSteps: true
            };
            if (i > last + 1 && attaches(ends)) {
              d.steps = {
                ids: ids.subarray(last + 1, i),
                rev: rev.subarray(last + 1, i)
              };
              const held = unloadedIn(run, last + 1, i);
              if (held.length > 0) {
                d.abridged = held;
              }
              markAttached(run, last + 1, i);
              walk(run, returned(run, last) ? last : last + 1, returned(run, i) ? i : i - 1);
            }
            departures.push(d);
          }
        }
      }
    }
    const { leaves, rejoins } = recordEnds([...runs, ...attach], before, breakpoint2);
    const unattached = [];
    for (const record of records) {
      const d = { ...record };
      if (attaches(d)) {
        const ids = [];
        const rev = [];
        const held = [];
        const leave = leaves.get(edgeKey(d.name, d.leavePos, d.leaveReversed, d.hapStart));
        if (leave) {
          const [run, i, end] = leave;
          for (let k = i + 1; k < end; k++) {
            ids.push(run.ids[k]);
            rev.push(run.rev[k]);
          }
          markAttached(run, i + 1, end);
          walk(run, returned(run, i) ? i : i + 1, end - 1);
          for (const piece of unloadedIn(run, i + 1, end)) {
            held.push(piece);
          }
        }
        const rejoin = rejoins.get(edgeKey(d.name, d.rejoinPos, d.rejoinReversed, d.hapStart + d.ownBp));
        if (rejoin) {
          const [run, i, start] = rejoin;
          for (let k = start; k < i; k++) {
            ids.push(run.ids[k]);
            rev.push(run.rev[k]);
          }
          markAttached(run, start, i);
          walk(run, start, returned(run, i) ? i : i - 1);
          for (const piece of unloadedIn(run, start, i)) {
            held.push(piece);
          }
        }
        const oneRun = leave !== void 0 && rejoin !== void 0 && leave[0].fragStart === rejoin[0].fragStart && pieceOf(leave[0], leave[1]) + 1 === pieceOf(rejoin[0], rejoin[1]) && (leave[2] - 1 > leave[1] || returned(leave[0], leave[1])) && (rejoin[2] < rejoin[1] || returned(rejoin[0], rejoin[1]));
        if (leave && rejoin && oneRun && ids.length > 0) {
          const [left, , end] = leave;
          const [right, , start] = rejoin;
          const last = left.ids[end - 1];
          const next = right.ids[start];
          if (last !== void 0 && next !== void 0 && last !== SKIPPED && next !== SKIPPED) {
            link(last * 2 + left.rev[end - 1], next * 2 + right.rev[start]);
          }
        }
        if (ids.length > 0) {
          d.steps = { ids: Int32Array.from(ids), rev: Uint8Array.from(rev) };
          if (!oneRun) {
            d.breakAt = leave ? leave[2] - leave[1] - 1 : 0;
          }
          if (held.length > 0) {
            d.abridged = held;
          }
        }
        if (!leave || !rejoin) {
          unattached.push({ departure: record });
        }
      }
      departures.push(d);
    }
    sortByWalk(departures);
    let gaps;
    const gapsOf = () => {
      gaps !== null && gaps !== void 0 ? gaps : gaps = walkGaps({
        runs,
        attach,
        fragments,
        departures,
        refName,
        before,
        attached,
        breakpoint: breakpoint2,
        spans
      });
      return gaps;
    };
    return { kept, fragments, departures, unattached, gapsOf, links };
  }
  function walkSpans(readRuns2, nodes, { contained = false, context = 0, attachBp = ATTACH_BP, drawn, placeholder }) {
    var _a, _b;
    let windowStart = (_a = drawn === null || drawn === void 0 ? void 0 : drawn.start) !== null && _a !== void 0 ? _a : Infinity;
    let windowEnd = (_b = drawn === null || drawn === void 0 ? void 0 : drawn.end) !== null && _b !== void 0 ? _b : -Infinity;
    for (const node of nodes.values()) {
      if (node.onWindow) {
        windowStart = Math.min(windowStart, node.start);
        windowEnd = Math.max(windowEnd, node.end);
      }
    }
    const length = (id) => {
      const node = nodes.get(id);
      return node === void 0 ? 0 : node.end - node.start;
    };
    const passesSeen = memoKeys();
    const passesHeld = new Float64Array(MEMO_SLOTS);
    const passesOf2 = (id) => {
      var _a2;
      var _b2;
      const slot = id & MEMO_MASK;
      if (passesSeen[slot] !== id) {
        passesSeen[slot] = id;
        passesHeld[slot] = (_b2 = (_a2 = nodes.get(id)) === null || _a2 === void 0 ? void 0 : _a2.passes) !== null && _b2 !== void 0 ? _b2 : 0;
      }
      return passesHeld[slot];
    };
    const onR2 = (run, i) => !Number.isNaN(run.refStarts[i]);
    const prefixes = /* @__PURE__ */ new Map();
    const before = (run) => {
      let out = prefixes.get(run);
      if (!out) {
        out = bpBefore(run.ids, run.bp, length);
        prefixes.set(run, out);
      }
      return out;
    };
    if (drawn) {
      for (const run of readRuns2) {
        const over = stepsOver(run.refStarts, before(run), drawn.start, drawn.end);
        windowStart = Math.min(windowStart, over.lo);
        windowEnd = Math.max(windowEnd, over.hi);
      }
    }
    const attaches = (d) => attachesOwnSteps(d, drawn !== null && drawn !== void 0 ? drawn : { start: windowStart, end: windowEnd }, attachBp);
    const stepOnWindow = (run, i) => {
      const start = run.refStarts[i];
      const bp = before(run);
      return !Number.isNaN(start) && start < windowEnd && start + bp[i + 1] - bp[i] > windowStart;
    };
    const spans = [];
    const containedSpans = (run) => {
      const { ids } = run;
      const bp = before(run);
      const found = [];
      const splits = [];
      const take2 = (i, left, tail2) => {
        const stepBp2 = bp[i + 1] - bp[i];
        if (stepBp2 > left && ids[i] < 0 && ids[i] !== SKIPPED) {
          splits.push({ at: i, keep: left, tail: tail2 });
        }
        return left - stepBp2;
      };
      let from = 0;
      let first = -1;
      let last = -1;
      for (let i = 0; i <= ids.length; i++) {
        const on2 = i < ids.length && stepOnWindow(run, i);
        if (i === ids.length || ids[i] === SKIPPED || onR2(run, i) && !on2) {
          if (first >= 0) {
            for (let left = context; first > from && left > 0; ) {
              left = take2(--first, left, true);
            }
            for (let left = context; last < i - 1 && left > 0; ) {
              left = take2(++last, left, false);
            }
            found.push({ run, first, last });
          }
          from = i + 1;
          first = -1;
        } else if (on2) {
          if (first < 0) {
            first = i;
          }
          last = i;
        }
      }
      return { found, splits };
    };
    const splitRun = (run, splits, mint) => {
      var _a2, _b2;
      const bp = before(run);
      const n = run.ids.length + splits.length;
      const ids = new Int32Array(n);
      const rev = new Uint8Array(n);
      const refStarts = new Float64Array(n).fill(Number.NaN);
      const against = new Uint8Array(n);
      const stepBp2 = new Int32Array(n);
      const shifted = new Int32Array(run.ids.length + 1);
      let s = 0;
      let out = 0;
      for (let i = 0; i < run.ids.length; i++) {
        shifted[i] = out;
        const split2 = splits[s];
        const start = run.hapOffset + bp[i];
        const end = run.hapOffset + bp[i + 1];
        if ((split2 === null || split2 === void 0 ? void 0 : split2.at) === i) {
          s++;
          const edge = split2.tail ? end - split2.keep : start + split2.keep;
          const part = (a, b) => {
            const id = mint(run.name, a, b);
            nodes.set(id, {
              refName: run.name,
              start: a,
              end: b,
              rank: 1,
              passes: 0,
              onWindow: false,
              placeholder: true
            });
            ids[out] = id;
            stepBp2[out++] = b - a;
          };
          part(start, edge);
          part(edge, end);
        } else {
          ids[out] = run.ids[i];
          rev[out] = run.rev[i];
          refStarts[out] = run.refStarts[i];
          against[out] = run.against[i];
          stepBp2[out++] = end - start;
        }
      }
      shifted[run.ids.length] = out;
      return {
        ...run,
        ids,
        rev,
        refStarts,
        against,
        bp: stepBp2,
        pieceStarts: run.pieceStarts.map((at2) => shifted[at2]),
        unloaded: (_a2 = run.unloaded) === null || _a2 === void 0 ? void 0 : _a2.map((u) => ({
          ...u,
          from: shifted[u.from],
          to: shifted[u.to]
        })),
        own: (_b2 = run.own) === null || _b2 === void 0 ? void 0 : _b2.map((steps2) => ({
          ...steps2,
          from: shifted[steps2.from],
          to: shifted[steps2.to]
        }))
      };
    };
    const stretchSpan = (run) => {
      const { first, last } = stepsOver(run.refStarts, before(run), windowStart, windowEnd);
      if (first >= 0) {
        spans.push({ run, first, last });
      }
    };
    const runs = readRuns2.map((run) => {
      const scan = contained ? containedSpans(run) : void 0;
      const split2 = scan && placeholder && scan.splits.length > 0 ? splitRun(run, scan.splits, placeholder) : run;
      if (!scan) {
        stretchSpan(run);
      } else {
        for (const span of split2 === run ? scan.found : containedSpans(split2).found) {
          spans.push(span);
        }
      }
      return split2;
    });
    const breakpoint2 = (run, i, leave) => {
      const reversed = run.against[i] === 1;
      const start = run.refStarts[i];
      return {
        pos: reversed === leave ? start : start + before(run)[i + 1] - before(run)[i],
        reversed
      };
    };
    return {
      windowStart,
      windowEnd,
      passesOf: passesOf2,
      before,
      attaches,
      breakpoint: breakpoint2,
      runs,
      spans
    };
  }
  function recordEnds(runs, before, breakpoint2) {
    var _a;
    const leaves = /* @__PURE__ */ new Map();
    const rejoins = /* @__PURE__ */ new Map();
    for (const run of runs) {
      const bp = before(run);
      const bounds = pieceBounds(run);
      for (let p = 0; p + 1 < bounds.length; p++) {
        const first = firstOnR(run.refStarts, bounds[p], bounds[p + 1]);
        const last = lastOnR(run.refStarts, bounds[p], bounds[p + 1]);
        if (first < 0) {
          continue;
        }
        const leave = breakpoint2(run, last, true);
        leaves.set(edgeKey(run.name, leave.pos, leave.reversed, run.hapOffset + bp[last + 1]), [run, last, bounds[p + 1]]);
        const rejoin = breakpoint2(run, first, false);
        rejoins.set(edgeKey(run.name, rejoin.pos, rejoin.reversed, run.hapOffset + bp[first]), [run, first, bounds[p]]);
      }
    }
    for (const run of runs) {
      for (const { key, leave, from, to } of (_a = run.own) !== null && _a !== void 0 ? _a : []) {
        if (leave) {
          leaves.set(key, [run, from - 1, to]);
        } else {
          rejoins.set(key, [run, to, from]);
        }
      }
    }
    return { leaves, rejoins };
  }
  function unattachedRecords(readRuns2, nodes, records, options = {}) {
    const { runs, before, attaches, breakpoint: breakpoint2 } = walkSpans(readRuns2, nodes, options);
    const { leaves, rejoins } = recordEnds(runs, before, breakpoint2);
    return records.filter((d) => attaches(d) && (!leaves.has(edgeKey(d.name, d.leavePos, d.leaveReversed, d.hapStart)) || !rejoins.has(edgeKey(d.name, d.rejoinPos, d.rejoinReversed, d.hapStart + d.ownBp))));
  }
  function sortByWalk(departures) {
    const n = departures.length;
    const names = /* @__PURE__ */ new Set();
    let last;
    for (const { name: name2 } of departures) {
      if (name2 !== last) {
        names.add(name2);
        last = name2;
      }
    }
    const rank = new Map([...names].sort().map((name2, k) => [name2, k]));
    const ranks = new Float64Array(n);
    const haps = new Float64Array(n);
    const leaves = new Float64Array(n);
    let lastRank = 0;
    last = void 0;
    departures.forEach((d, k) => {
      if (d.name !== last) {
        lastRank = rank.get(d.name);
        last = d.name;
      }
      ranks[k] = lastRank;
      haps[k] = d.hapStart;
      leaves[k] = d.leavePos;
    });
    const order = Array.from(departures.keys()).sort((a, b) => ranks[a] - ranks[b] || haps[a] - haps[b] || leaves[a] - leaves[b] || a - b);
    const sorted = order.map((k) => departures[k]);
    sorted.forEach((d, k) => {
      departures[k] = d;
    });
  }
  var pieceOf = (run, step2) => run.firstPiece + run.pieceStarts.filter((start) => start <= step2).length;
  function pieceBounds(run) {
    const bounds = [0];
    for (const start of run.pieceStarts) {
      bounds.push(start);
    }
    bounds.push(run.ids.length);
    return bounds;
  }
  function surelyKept(chunk, nodes, { contained, start, end }, into, placeholders) {
    var _a;
    for (const id of chunk.nodes.keys()) {
      if (((_a = nodes.get(id)) === null || _a === void 0 ? void 0 : _a.onWindow) === true) {
        into.add(id);
      }
    }
    for (const { steps: steps2 } of chunk.rows) {
      const { ids, refStarts } = steps2;
      let last = -1;
      for (let i = 0; i < ids.length; i++) {
        const node = nodes.get(ids[i]);
        const at2 = refStarts === null || refStarts === void 0 ? void 0 : refStarts[i];
        const onR2 = at2 !== void 0 && !Number.isNaN(at2);
        if ((node === null || node === void 0 ? void 0 : node.onWindow) === true && onR2 && at2 < end && at2 + node.end - node.start > start) {
          if (last >= 0) {
            for (let j = last + 1; j < i; j++) {
              const id = ids[j];
              if (!isPlaceholder(id)) {
                into.add(id);
              } else if (id !== SKIPPED) {
                placeholders === null || placeholders === void 0 ? void 0 : placeholders.add(id);
              }
            }
          }
          last = i;
        } else if (contained && onR2) {
          last = -1;
        }
      }
    }
  }
  var runName = (name2, start, end) => `${name2}:${start}-${end}`;
  var statedPlaces = (placed2, n) => {
    var _a;
    return (_a = placed2 === null || placed2 === void 0 ? void 0 : placed2.subarray(0, n)) !== null && _a !== void 0 ? _a : new Float64Array();
  };
  var nodeName = (id, node) => (node === null || node === void 0 ? void 0 : node.placeholder) ? runName(node.refName, node.start, node.end) : String(id);
  var outranks = (node, held) => node.onWindow !== held.onWindow ? node.onWindow : node.rank === 0 && (held.rank !== 0 || node.refName < held.refName || node.refName === held.refName && node.start < held.start);
  var WalkGraph = class {
    constructor(window, revisited = Number.NaN) {
      this.nodes = /* @__PURE__ */ new Map();
      this.sequences = /* @__PURE__ */ new Map();
      this.links = [];
      this.window = window;
      this.revisited = revisited;
    }
    // A node with its position, unless the cut already holds it at one that
    // outranks it
    placeNode(id, node) {
      const { window } = this;
      const held = this.nodes.get(id);
      if (!held || node.rank === 0) {
        const placed2 = {
          ...node,
          onWindow: node.rank === 0 && node.refName === window.refName && node.end > window.start - window.context && node.start < window.end + window.context
        };
        if (!held || outranks(placed2, held)) {
          this.nodes.set(id, placed2);
        }
      }
    }
    // A link between two endpoints, each id * 2 + 1 when reversed
    addLinkEnds(source, target) {
      this.links.push(source, target);
    }
    // Bases of nodes a chunk's rows give, for a window that asks for them
    addSequences(sequences) {
      if (this.window.sequences === true) {
        for (const [id, bases] of sequences) {
          this.sequences.set(id, bases);
        }
      }
    }
    /**
     * The cut as typed arrays, which the worker transfers rather than copies:
     * nodes by reference position, each link once in the order its L line
     * sorts, then a walk per fragment, the reference's first and the rest by
     * name, and the departures with their own steps. graphTablesGFA writes
     * them as the GFA they stand for, the same bytes for the same rows.
     */
    tables(kept, fragments, departures, gaps = []) {
      this.placeOffReference(kept, fragments, departures);
      const held = [];
      for (const id of kept) {
        const node = this.nodes.get(id);
        if (node) {
          held.push({ ...node, id });
        }
      }
      held.sort((x, y) => x.refName < y.refName ? -1 : x.refName > y.refName ? 1 : x.start - y.start || x.id - y.id);
      const index = /* @__PURE__ */ new Map();
      const names = [];
      const refNames = [];
      const refIndex = /* @__PURE__ */ new Map();
      const lengths = new Int32Array(held.length);
      const refs = new Int32Array(held.length);
      const starts = new Float64Array(held.length);
      const ranks = new Int32Array(held.length);
      const passes = new Int32Array(held.length);
      const placeholders = Uint8Array.from(held, (node) => node.placeholder ? 1 : 0);
      const reversedOnReference = Uint8Array.from(held, (node) => node.reversed === true ? 1 : 0);
      held.forEach((node, i) => {
        const { id, refName, start, end, rank, passes: n } = node;
        index.set(id, i);
        names.push(nodeName(id, node));
        let ref = refIndex.get(refName);
        if (ref === void 0) {
          ref = refNames.length;
          refIndex.set(refName, ref);
          refNames.push(refName);
        }
        lengths[i] = end - start;
        refs[i] = ref;
        starts[i] = start;
        ranks[i] = rank;
        passes[i] = n;
      });
      const lastId = memoKeys();
      const lastIndex = new Int32Array(MEMO_SLOTS);
      const indexOf = (id) => {
        let i = index.get(id);
        if (i === void 0) {
          i = names.length;
          index.set(id, i);
          names.push(nodeName(id, this.nodes.get(id)));
        }
        return i;
      };
      const nodeIndex = (id) => {
        const slot = id & MEMO_MASK;
        if (lastId[slot] !== id) {
          lastId[slot] = id;
          lastIndex[slot] = indexOf(id);
        }
        return lastIndex[slot];
      };
      const lines = linkLines(this.links, kept);
      const from = new Int32Array(lines.length / 2);
      const to = new Int32Array(lines.length / 2);
      const strands = new Uint8Array(lines.length / 2);
      for (let k = 0; k < lines.length; k += 2) {
        const a = lines[k];
        const b = lines[k + 1];
        from[k / 2] = nodeIndex(Math.floor(a / 2));
        to[k / 2] = nodeIndex(Math.floor(b / 2));
        strands[k / 2] = a & 1 | (b & 1) << 1;
      }
      const walks = this.referenceFirst(fragments);
      const counted2 = /* @__PURE__ */ new Set();
      const stepsOf3 = (pieces) => {
        let steps3 = pieces ? 0 : Number.NaN;
        for (const piece of pieces !== null && pieces !== void 0 ? pieces : []) {
          if (!counted2.has(piece)) {
            counted2.add(piece);
            steps3 += piece.steps;
          }
        }
        return steps3;
      };
      const abridgedSteps = Float64Array.from(walks, (f) => stepsOf3(f.abridged));
      const offsets = new Int32Array(walks.length + 1);
      walks.forEach(({ ids }, p) => {
        offsets[p + 1] = offsets[p] + ids.length;
      });
      const steps2 = new Int32Array(offsets[walks.length]);
      const reversed = new Uint8Array(steps2.length);
      const refStarts = new Float64Array(steps2.length).fill(Number.NaN);
      walks.forEach(({ ids, rev, refStarts: placed2 }, p) => {
        const at2 = offsets[p];
        indexSteps(ids, steps2, at2, lastId, lastIndex, indexOf);
        reversed.set(rev, at2);
        refStarts.set(statedPlaces(placed2, ids.length), at2);
      });
      return {
        nodes: {
          names,
          lengths,
          refs,
          starts,
          ranks,
          refNames,
          passes,
          reversed: reversedOnReference,
          placeholders
        },
        links: { from, to, strands },
        walks: {
          names: walks.map((f) => f.name),
          starts: Float64Array.from(walks, (f) => f.hapStart),
          ends: Float64Array.from(walks, (f) => f.hapEnd),
          offsets,
          steps: steps2,
          reversed,
          refStarts,
          trimmedBefore: Float64Array.from(walks, (f) => f.trimmedBefore),
          trimmedAfter: Float64Array.from(walks, (f) => f.trimmedAfter),
          abridgedSteps
        },
        departures: departureTable(departures, nodeIndex, stepsOf3),
        gaps: gapTable(gaps, new Map(walks.map((f, p) => [f, p])), nodeIndex),
        revisited: this.revisited
      };
    }
    placeOffReference(kept, fragments, departures) {
      var _a;
      const lengthOf = (id) => {
        const node = this.nodes.get(id);
        return node ? node.end - node.start : 0;
      };
      const placed2 = /* @__PURE__ */ new Map();
      const passedId = memoKeys();
      const passedLength = new Float64Array(MEMO_SLOTS);
      const visit = (name2, ids, start) => {
        let at2 = start;
        for (const id of ids) {
          const slot = id & MEMO_MASK;
          if (passedId[slot] === id) {
            at2 += passedLength[slot];
          } else {
            const node = this.nodes.get(id);
            const length = node ? node.end - node.start : 0;
            if (node && node.rank !== 0 && !node.placeholder && kept.has(id)) {
              const held = placed2.get(id);
              if (!held || name2 < held.refName || name2 === held.refName && at2 < held.start) {
                placed2.set(id, {
                  ...node,
                  refName: name2,
                  start: at2,
                  end: at2 + length
                });
              }
            } else {
              passedId[slot] = id;
              passedLength[slot] = length;
            }
            at2 += length;
          }
        }
      };
      for (const f of fragments) {
        visit(f.name, f.ids, f.hapStart);
      }
      for (const d of departures) {
        if (d.steps) {
          const { ids } = d.steps;
          const leaving = ids.subarray(0, (_a = d.breakAt) !== null && _a !== void 0 ? _a : ids.length);
          const rejoining = ids.subarray(leaving.length);
          const rejoiningBp = rejoining.reduce((sum, id) => sum + lengthOf(id), 0);
          visit(d.name, leaving, d.hapStart);
          visit(d.name, rejoining, d.hapStart + d.ownBp - rejoiningBp);
        }
      }
      for (const [id, node] of placed2) {
        this.nodes.set(id, node);
      }
    }
    // The view anchors on the first walk when no walk names the assembly, as
    // gbz-base's cut has it; in file order that was whichever haplotype the
    // chunk listed first, CHM13 on a GRCh38 window
    referenceFirst(fragments) {
      const { refName } = this.window;
      return [...fragments].sort((a, b) => Number(b.name === refName) - Number(a.name === refName) || (a.name < b.name ? -1 : a.name > b.name ? 1 : a.hapStart - b.hapStart));
    }
  };
  function gapTable(gaps, walkIndex, nodeIndex) {
    const segments = gaps.flatMap((g) => g.segments);
    const segmentOffsets = new Int32Array(gaps.length + 1);
    gaps.forEach((g, k) => {
      segmentOffsets[k + 1] = segmentOffsets[k] + g.segments.length;
    });
    const stepOffsets = new Int32Array(segments.length + 1);
    segments.forEach((x, k) => {
      stepOffsets[k + 1] = stepOffsets[k] + x.ids.length;
    });
    const steps2 = new Int32Array(stepOffsets[segments.length]);
    const reversed = new Uint8Array(steps2.length);
    segments.forEach((x, k) => {
      const at2 = stepOffsets[k];
      x.ids.forEach((id, j) => {
        steps2[at2 + j] = nodeIndex(id);
      });
      reversed.set(x.rev, at2);
    });
    return {
      names: gaps.map((g) => g.name),
      walks: Int32Array.from(gaps, (g) => {
        var _a;
        return g.fragment ? (_a = walkIndex.get(g.fragment)) !== null && _a !== void 0 ? _a : -1 : -1;
      }),
      edges: Uint8Array.from(gaps, (g) => g.edge),
      starts: Float64Array.from(gaps, (g) => g.start),
      ends: Float64Array.from(gaps, (g) => g.end),
      segmentOffsets,
      segments: {
        kinds: Uint8Array.from(segments, (x) => GAP_KINDS.indexOf(x.kind)),
        bp: Float64Array.from(segments, (x) => x.bp),
        missingBp: Float64Array.from(segments, (x) => x.missingBp),
        nBp: Float64Array.from(segments, (x) => {
          var _a;
          return (_a = x.nBp) !== null && _a !== void 0 ? _a : 0;
        }),
        before: Float64Array.from(segments, (x) => x.before),
        after: Float64Array.from(segments, (x) => x.after),
        stepOffsets,
        steps: steps2,
        reversed
      }
    };
  }
  function departureTable(departures, nodeIndex, stepsOf3) {
    var _a, _b;
    const n = departures.length;
    const offsets = new Int32Array(n + 1);
    departures.forEach((d, k) => {
      var _a2;
      var _b2;
      offsets[k + 1] = offsets[k] + ((_b2 = (_a2 = d.steps) === null || _a2 === void 0 ? void 0 : _a2.ids.length) !== null && _b2 !== void 0 ? _b2 : 0);
    });
    const steps2 = new Int32Array(offsets[n]);
    const reversed = new Uint8Array(steps2.length);
    departures.forEach((d, k) => {
      if (d.steps) {
        const at2 = offsets[k];
        for (let j = 0; j < d.steps.ids.length; j++) {
          steps2[at2 + j] = nodeIndex(d.steps.ids[j]);
        }
        reversed.set(d.steps.rev, at2);
      }
    });
    const names = new Array(n);
    const hapStarts = new Float64Array(n);
    const ownBp = new Float64Array(n);
    const missingBp = new Float64Array(n);
    const nBp = new Float64Array(n);
    const leavePos = new Float64Array(n);
    const leaveReversed = new Uint8Array(n);
    const leavePasses = new Int32Array(n);
    const rejoinPos = new Float64Array(n);
    const rejoinReversed = new Uint8Array(n);
    const rejoinPasses = new Int32Array(n);
    const fromSteps = new Uint8Array(n);
    const breakAt = new Int32Array(n);
    const abridgedSteps = new Float64Array(n);
    for (let k = 0; k < n; k++) {
      const d = departures[k];
      names[k] = d.name;
      hapStarts[k] = d.hapStart;
      ownBp[k] = d.ownBp;
      missingBp[k] = d.missingBp;
      nBp[k] = (_a = d.nBp) !== null && _a !== void 0 ? _a : 0;
      leavePos[k] = d.leavePos;
      leaveReversed[k] = d.leaveReversed ? 1 : 0;
      leavePasses[k] = d.leavePasses;
      rejoinPos[k] = d.rejoinPos;
      rejoinReversed[k] = d.rejoinReversed ? 1 : 0;
      rejoinPasses[k] = d.rejoinPasses;
      fromSteps[k] = d.fromSteps ? 1 : 0;
      breakAt[k] = (_b = d.breakAt) !== null && _b !== void 0 ? _b : -1;
      abridgedSteps[k] = stepsOf3(d.abridged);
    }
    return {
      names,
      hapStarts,
      ownBp,
      missingBp,
      nBp,
      leavePos,
      leaveReversed,
      leavePasses,
      rejoinPos,
      rejoinReversed,
      rejoinPasses,
      fromSteps,
      breakAt,
      offsets,
      steps: steps2,
      reversed,
      abridgedSteps
    };
  }
  var BUDGET_NAMES = {
    steps: "the step budget",
    bytes: "a byte budget of"
  };
  var ALONG_R_PER_STEP = 4;
  var readSteps = (row) => {
    var _a;
    const interior = (_a = row.interior) !== null && _a !== void 0 ? _a : 0;
    return interior + (row.n - interior) / ALONG_R_PER_STEP;
  };
  function stepBudgetError(rows, stepBudget, readPerKept, window, tile, filtered, names = BUDGET_NAMES) {
    const budget = stepBudget * readPerKept;
    const over = readStepsOver(rows, budget, window, tile);
    const fewerFit = over !== void 0 && !filtered && over.walks > 2 && 2 * over.total / over.walks <= budget;
    return over ? new RegionTooLargeError(over.fitsBp > 0 ? `Zoom in to about ${bpString(over.fitsBp)}${fewerFit ? ", or choose fewer haplotypes," : ""} to see the graph` : `Too many haplotype steps here to draw ${filtered ? "these haplotypes" : "every haplotype"} (${Math.round(over.read).toLocaleString()} steps read, a step along the reference counting a quarter, over ${readPerKept} \xD7 ${names.steps} of ${stepBudget.toLocaleString()}); choose fewer haplotypes`, budget, window.end - window.start, Math.max(over.fitsBp, 1)) : void 0;
  }
  function countStepsError(rows, stepBudget, readPerKept, window, tile, names = BUDGET_NAMES) {
    const over = readStepsOver(rows, stepBudget * readPerKept, window, tile);
    return over ? new RegionTooLargeError(`Too many haplotype steps in this window to count: its walk rows hold ${Math.round(over.total).toLocaleString()} steps, a step along the reference counting a quarter, over ${readPerKept} \xD7 ${names.steps} of ${stepBudget.toLocaleString()}. ${over.fitsBp > 0 ? `Count a window of about ${bpString(over.fitsBp)} or less, or leave this one uncounted` : `Its first tile alone is over, so leave this window uncounted or raise ${names.steps}`}`, stepBudget * readPerKept, window.end - window.start, Math.max(over.fitsBp, 1)) : void 0;
  }
  function readStepsOver(rows, budget, window, tile) {
    var _a;
    let total = 0;
    const perChunk = /* @__PURE__ */ new Map();
    const walks = /* @__PURE__ */ new Set();
    for (const row of rows) {
      const steps2 = readSteps(row);
      total += steps2;
      perChunk.set(row.chunkStart, ((_a = perChunk.get(row.chunkStart)) !== null && _a !== void 0 ? _a : 0) + steps2);
      walks.add(row.name);
    }
    let read = 0;
    let fitsBp = 0;
    for (const cs of [...perChunk.keys()].sort((a, b) => a - b)) {
      read += perChunk.get(cs);
      if (read > budget) {
        break;
      }
      fitsBp = Math.max(fitsBp, cs + tile - window.start);
    }
    return total > budget ? { total, read, fitsBp, walks: walks.size } : void 0;
  }
  function keptStepsError(fragments, departures, budget, window, filtered) {
    const total = fragments.reduce((sum, f) => sum + f.ids.length, 0) + departures.reduce((sum, d) => {
      var _a;
      var _b;
      return sum + ((_b = (_a = d.steps) === null || _a === void 0 ? void 0 : _a.ids.length) !== null && _b !== void 0 ? _b : 0);
    }, 0);
    return keptOverError(total, budget, window, filtered);
  }
  function keptNodesError(nodes, limit, window, filtered, readTo = window.end) {
    return keptOverError(nodes, limit, window, filtered, readTo);
  }
  function keptOverError(kept, limit, window, filtered, readTo = window.end) {
    const readBp2 = Math.min(readTo, window.end) - window.start;
    return kept > limit ? zoomInError(Math.floor(readBp2 * limit / kept), limit, window, filtered) : void 0;
  }
  function zoomInError(fitsBp, limit, window, filtered) {
    const fits = Math.max(1, fitsBp);
    return new RegionTooLargeError(`Zoom in to about ${bpString(fits)}${filtered ? "" : ", or choose fewer haplotypes,"} to see the graph`, limit, window.end - window.start, fits);
  }
  function surelyKeptError(tiles, budget, window, context, filtered) {
    var _a;
    let steps2 = 0;
    let likely = 0;
    let bp = 0;
    for (const tile of tiles) {
      if (tile.steps !== void 0) {
        steps2 += tile.steps;
        likely += Math.max(tile.steps, (_a = tile.likely) !== null && _a !== void 0 ? _a : 0);
        bp += tile.end - tile.start;
      }
    }
    const drawn = {
      start: Math.max(0, window.start - context),
      end: window.end + context
    };
    return steps2 > budget ? zoomInError(budgetReach(tiles.map((tile) => {
      var _a2;
      return tile.steps === void 0 ? tile : { ...tile, steps: Math.max(tile.steps, (_a2 = tile.likely) !== null && _a2 !== void 0 ? _a2 : 0) };
    }), bp > 0 ? likely / bp : 0, budget, drawn) - context - window.start, budget, window, filtered) : void 0;
  }
  function budgetReach(tiles, perBp, budget, drawn) {
    let held = 0;
    let reach;
    for (const tile of tiles) {
      const from = Math.max(tile.start, drawn.start);
      const bp = Math.max(0, Math.min(tile.end, drawn.end) - from);
      const share = tile.steps === void 0 ? perBp * bp : tile.end > tile.start ? tile.steps * bp / (tile.end - tile.start) : tile.steps;
      if (reach === void 0 && held + share > budget) {
        reach = bp > 0 ? from + (budget - held) * bp / share : from;
      }
      held += share;
    }
    return Math.floor(reach !== null && reach !== void 0 ? reach : drawn.end);
  }
  function byteBudgetError(bytesTo, budget, window, tile, names = BUDGET_NAMES, attaching = false) {
    const over = bytesOver(bytesTo, budget, window, tile);
    const windowBp = window.end - window.start;
    return over === void 0 ? void 0 : over.fitsBp > 0 ? new RegionTooLargeError(`Zoom in to about ${bpString(over.fitsBp)} to see the graph`, budget, windowBp, over.fitsBp, { bytes: over.bytes, zoomHelps: true }) : new RegionTooLargeError(attaching ? `Too many departures here whose own steps the cut must fetch, even zoomed in (${megabytes(over.least)} against ${names.bytes} ${megabytes(budget)}); choose fewer haplotypes or a smaller attachBp` : `Too much graph here to fetch, even zoomed in (${megabytes(over.least)} against ${names.bytes} ${megabytes(budget)}). A satellite or rDNA array usually causes this: the graph folds the repeat into a few nodes that each haplotype loops through many times`, budget, windowBp, 1, { bytes: over.bytes });
  }
  function countBytesError(bytesTo, budget, window, tile, names = BUDGET_NAMES, attaching = false) {
    const over = bytesOver(bytesTo, budget, window, tile);
    const windowBp = window.end - window.start;
    const against = `against ${names.bytes} ${megabytes(budget)}`;
    const own = attaching ? " with the tiles holding its departures' own steps" : "";
    const instead = attaching ? ". Count with a smaller attachBp, or leave this window uncounted" : ", so leave this window uncounted";
    return over === void 0 ? void 0 : new RegionTooLargeError(`Too many bytes to read to count this window: ${over.fitsBp === 0 ? `${megabytes(over.least)} for its first tile alone${own}, ${against}${instead}` : `${megabytes(over.bytes)} ${against}. Count a window of about ${bpString(over.fitsBp)} or less, or leave this one uncounted`}`, budget, windowBp, Math.max(over.fitsBp, 1), over.fitsBp > 0 ? { bytes: over.bytes, zoomHelps: true } : { bytes: over.bytes });
  }
  function narrowerFit(bytesTo, budget, window) {
    let fits = window.start;
    let over = window.end;
    while (over - fits > 1) {
      const middle = Math.floor((fits + over) / 2);
      if (bytesTo(middle) <= budget) {
        fits = middle;
      } else {
        over = middle;
      }
    }
    return fits - window.start;
  }
  function bytesOver(bytesTo, budget, window, tile) {
    const bytes = bytesTo(window.end);
    let fitsBp = 0;
    let least2;
    let more = bytes > budget;
    for (let cs = Math.floor(window.start / tile) * tile; more && cs < window.end; cs += tile) {
      const read = bytesTo(cs + 1);
      least2 !== null && least2 !== void 0 ? least2 : least2 = read;
      more = read <= budget;
      fitsBp = more ? cs + tile - window.start : fitsBp;
    }
    const reaches = fitsBp >= window.end - window.start;
    const narrower = reaches ? narrowerFit(bytesTo, budget, window) : fitsBp;
    return bytes > budget ? {
      bytes,
      fitsBp: narrower,
      least: reaches && narrower === 0 ? bytesTo(window.start + 1) : least2 !== null && least2 !== void 0 ? least2 : bytes
    } : void 0;
  }
  var megabytes = (bytes) => `${(bytes / 1e6).toFixed(1)} MB`;

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/walkRuns.js
  var END_KINDS = ["beyond", "elsewhere", "edge", "nowhere"];
  var RunsRefusedError = class extends Error {
    constructor() {
      super(...arguments);
      this.name = "RunsRefusedError";
    }
  };
  var refuseRevisited = (revisited) => revisited === 0 ? void 0 : new RunsRefusedError(`The walk file's header states ${revisited === void 0 || Number.isNaN(revisited) ? "no revisited:i:" : `revisited:i:${revisited}`}, and runs are read only from a file stating revisited:i:0; cut the window instead`);
  var holesOf = (holes, refName) => holes.filter((h) => h.refName === refName).map(({ start, end }) => ({ start, end })).sort((a, b) => a.start - b.start);
  var breaksHeld = /* @__PURE__ */ new WeakMap();
  function breaksOf(path) {
    const n = path.starts.length;
    let held = breaksHeld.get(path);
    if ((held === null || held === void 0 ? void 0 : held.n) !== n) {
      const breaks = [];
      for (let i = 1; i < n; i++) {
        if (path.starts[i] !== path.end(i - 1)) {
          breaks.push(i);
        }
      }
      held = { n, breaks };
      breaksHeld.set(path, held);
    }
    return held.breaks;
  }
  function firstAbove(sorted, value) {
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (sorted[mid] <= value) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return lo;
  }
  var holeBetween = (breaks, a, b) => breaks[firstAbove(breaks, Math.max(a, b) - 1)] === Math.max(a, b);
  var PieceItems = class {
    constructor(path, piece) {
      this.items = [];
      this.path = path;
      this.piece = piece;
    }
    // R's positions `from` to `to`, in the walk's order
    along(from, to, against) {
      const breaks = breaksOf(this.path);
      const lo = Math.min(from, to);
      const hi = Math.max(from, to);
      const cuts = [];
      for (let k = firstAbove(breaks, lo); k < breaks.length && breaks[k] <= hi; k++) {
        cuts.push(breaks[k]);
      }
      let at2 = from;
      for (const cut of against ? cuts.toReversed() : cuts) {
        const end = against ? cut : cut - 1;
        this.add(at2, end, against);
        at2 = against ? end - 1 : end + 1;
      }
      this.add(at2, to, against);
    }
    add(from, to, against) {
      const last = this.items.at(-1);
      if ((last === null || last === void 0 ? void 0 : last.kind) === "on" && last.path === this.path && last.against === against && last.b + (against ? -1 : 1) === from && !holeBetween(breaksOf(this.path), last.b, from)) {
        last.b = to;
      } else {
        this.items.push({
          kind: "on",
          piece: this.piece,
          path: this.path,
          a: from,
          b: to,
          against
        });
      }
    }
    off(bp, loaded) {
      const last = this.items.at(-1);
      if ((last === null || last === void 0 ? void 0 : last.kind) === "off" && last.loaded === loaded) {
        last.bp.push(bp);
      } else {
        this.items.push({ kind: "off", piece: this.piece, bp: [bp], loaded });
      }
    }
  };
  function runsTile(rows, tileStart, keep, ref) {
    var _a, _b, _c;
    const path = (_a = ref === null || ref === void 0 ? void 0 : ref.path) !== null && _a !== void 0 ? _a : new RefPath();
    const lengths = new Map(ref === null || ref === void 0 ? void 0 : ref.lengths);
    const routes = [];
    const pieces = [];
    const abridged = [];
    const kept = (name2) => keep === void 0 || keep(name2);
    const references2 = (ref ? [] : refRows(rows)).map((cols) => {
      const handles = tokens(cols[9], { id: 0 }, []);
      const first = path.handles.length;
      path.add(handles, numbers(cols[10]), +cols[6]);
      return { cols, first, n: handles.length };
    });
    for (const { cols, first, n } of references2) {
      if (kept(cols[4]) && n > 0) {
        const items = new PieceItems(path, +cols[7]);
        items.along(first, first + n - 1, false);
        pieces.push({
          name: cols[4],
          fragStart: +cols[5],
          piece: +cols[7],
          hapOffset: +cols[6],
          items: items.items
        });
      }
    }
    const previous = { id: 0 };
    for (const cols of rows) {
      if (cols[3] === "nodes") {
        const ids = numbers(cols[4]);
        const nodeLengths = numbers(cols[5]);
        let id = 0;
        for (let k = 0; k < ids.length; k++) {
          id = checkedId(id + ids[k]);
          lengths.set(id, nodeLengths[k]);
        }
      } else if (cols[3] === "route") {
        const entry2 = tokens(cols[4], previous, []);
        const interior = tokens(cols[5], previous, []);
        const exit2 = tokens(cols[6], previous, []);
        routes.push({ entry: (_b = entry2[0]) !== null && _b !== void 0 ? _b : NONE, interior, exit: (_c = exit2[0]) !== null && _c !== void 0 ? _c : NONE });
      }
    }
    for (const cols of rows) {
      const name2 = cols[4];
      if (cols[3] === "abridged" && kept(name2)) {
        abridged.push(abridgedPiece(cols, tileStart));
      } else if (cols[3] === "walk" && kept(name2)) {
        const piece = +cols[7];
        const items = new PieceItems(path, piece);
        const [start, startCopy] = parseCopy(cols[9]);
        const n = +cols[8];
        let steps2 = 0;
        traverse(path, routes, start, startCopy, parseChoices(cols[10]), n, {
          step(h, i) {
            items.along(i, i, path.handles[i] !== h);
            steps2++;
          },
          stretch(from, to, forward2) {
            items.along(forward2 ? from + 1 : from - 1, to, !forward2);
            steps2 += Math.abs(to - from);
          },
          route(index, flip2) {
            var _a2;
            const route = routes[index];
            for (let k = 0; k < route.interior.length; k++) {
              items.off((_a2 = lengths.get(idOf(interiorAt(route, flip2, k)))) !== null && _a2 !== void 0 ? _a2 : 0, true);
            }
            steps2 += route.interior.length;
            return true;
          }
        });
        if (steps2 !== n) {
          throw new WalkRowError(`a walk row decodes to ${steps2} steps, not ${n}`);
        }
        pieces.push({
          name: name2,
          fragStart: +cols[5],
          piece,
          hapOffset: +cols[6],
          items: items.items,
          span: { start: +cols[1], end: +cols[2] }
        });
      }
    }
    return { path, lengths, pieces, abridged };
  }
  function blocksPiece(piece, cols, path) {
    const blocks = parseBlocks(cols);
    if (blocks.before + blocks.bp + blocks.after !== piece.hapBp) {
      throw new WalkRowError(`the blocks row of ${piece.name}, piece ${piece.piece}, adds up to ${blocks.before + blocks.bp + blocks.after} bp, and its abridged row states a hapBp of ${piece.hapBp}`);
    }
    const { from, to } = blockPositions(piece, blocks, path);
    const items = new PieceItems(path, piece.piece);
    if (blocks.before > 0) {
      items.off(blocks.before, false);
    }
    for (let k = 0; k < from.length; k++) {
      if (blocks.off[k] > 0) {
        items.off(blocks.off[k], false);
      }
      const against = blocks.against[k];
      items.along(against ? to[k] - 1 : from[k], against ? from[k] : to[k] - 1, against);
    }
    if (blocks.after > 0) {
      items.off(blocks.after, false);
    }
    return {
      name: piece.name,
      fragStart: piece.fragStart,
      piece: piece.piece,
      hapOffset: piece.hapOffset,
      items: items.items
    };
  }
  var skippedPiece = (piece) => ({
    name: piece.name,
    fragStart: piece.fragStart,
    piece: piece.piece,
    hapOffset: piece.hapOffset,
    items: [{ kind: "skip", piece: piece.piece, bp: piece.hapBp }]
  });
  var stepsIn = (item) => item.kind === "on" ? Math.abs(item.b - item.a) + 1 : item.kind === "off" ? item.bp.length : 1;
  var positionAt = (item, k) => item.against ? item.a - k : item.a + k;
  var stepBp = (item, k) => item.kind === "on" ? item.path.end(positionAt(item, k)) - item.path.starts[positionAt(item, k)] : item.kind === "off" ? item.bp[k] : item.bp;
  function netBefore(item, k) {
    const { folded, path, against } = item;
    if (folded === void 0 || k === 0) {
      return 0;
    } else if (k === stepsIn(item)) {
      return folded.netBp;
    }
    const { starts, skippedBp, addedBp, order } = folded.changes;
    const p = positionAt(item, k);
    let bp = 0;
    for (let i = folded.from; i < folded.to; i++) {
      const c = order.at(i);
      bp += (against ? starts[c] >= path.end(p) : starts[c] + skippedBp[c] <= path.starts[p]) ? addedBp[c] - skippedBp[c] : 0;
    }
    return bp;
  }
  var bpBefore2 = (item, k) => item.kind === "on" ? (item.against ? item.path.before[item.a + 1] - item.path.before[item.a + 1 - k] : item.path.before[item.a + k] - item.path.before[item.a]) + netBefore(item, k) : item.kind === "off" ? item.bp.slice(0, k).reduce((sum, bp) => sum + bp, 0) : k > 0 ? item.bp : 0;
  var itemBp = (item) => bpBefore2(item, stepsIn(item));
  function stepsOver2(item, start, end) {
    const { path } = item;
    const lo = Math.min(item.a, item.b);
    const hi = Math.max(item.a, item.b);
    let from = lo;
    let past = hi + 1;
    while (from < past) {
      const mid = from + past >> 1;
      if (path.end(mid) > start) {
        past = mid;
      } else {
        from = mid + 1;
      }
    }
    let low = from;
    let high = hi + 1;
    while (low < high) {
      const mid = low + high >> 1;
      if (path.starts[mid] < end) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }
    const p1 = from;
    const p2 = low - 1;
    return item.against ? { first: item.a - p2, last: item.a - p1 } : { first: p1 - item.a, last: p2 - item.a };
  }
  function stepPast(items, at2, backward) {
    let { i, k } = at2;
    if (backward) {
      k--;
      while (k < 0 && i > 0) {
        i--;
        k = stepsIn(items[i]) - 1;
      }
    } else {
      k++;
      while (i < items.length && k >= stepsIn(items[i])) {
        i++;
        k = 0;
      }
    }
    return { i, k };
  }
  function contextBp(items, from, to, context, backward) {
    let left = context;
    let bp = 0;
    let loaded = true;
    const before = (a, b) => a.i < b.i || a.i === b.i && a.k < b.k;
    let at2 = stepPast(items, from, backward);
    while (left > 0 && at2.i >= 0 && at2.i < items.length && at2.k >= 0 && (backward ? !before(at2, to) : before(at2, to))) {
      const item = items[at2.i];
      const size = stepBp(item, at2.k);
      const placeholder = item.kind === "off" && !item.loaded;
      bp += placeholder && size > left ? left : size;
      loaded && (loaded = item.kind === "off" && item.loaded);
      left -= size;
      at2 = stepPast(items, at2, backward);
    }
    return { bp, loaded };
  }
  function runSpans(items, window, contained, context) {
    const over = items.map((item) => item.kind === "on" ? { item, ...stepsOver2(item, window.start, window.end) } : void 0);
    const spans = [];
    let from = { i: 0, k: 0 };
    let first;
    let last;
    const close = (at2) => {
      if (first && last) {
        const lead = contained ? contextBp(items, first, from, context, true) : { bp: 0, loaded: true };
        const tail2 = contained ? contextBp(items, last, at2, context, false) : { bp: 0, loaded: true };
        spans.push({
          first,
          last,
          firstItem: first.item,
          lastItem: last.item,
          leadBp: lead.bp,
          leadLoaded: lead.loaded,
          tailBp: tail2.bp,
          tailLoaded: tail2.loaded
        });
      }
      first = void 0;
      last = void 0;
    };
    items.forEach((item, i) => {
      const on2 = over[i];
      const n = stepsIn(item);
      if (!contained) {
        if (on2 && on2.first <= on2.last) {
          first !== null && first !== void 0 ? first : first = { i, k: on2.first, item: on2.item };
          last = { i, k: on2.last, item: on2.item };
        }
      } else if (item.kind === "skip") {
        close({ i, k: 0 });
        from = { i: i + 1, k: 0 };
      } else if (on2) {
        if (on2.first > on2.last) {
          close({ i, k: 0 });
          from = { i: i + 1, k: 0 };
        } else {
          if (on2.first > 0) {
            close({ i, k: 0 });
            from = { i, k: on2.first };
          }
          first !== null && first !== void 0 ? first : first = { i, k: on2.first, item: on2.item };
          last = { i, k: on2.last, item: on2.item };
          if (on2.last < n - 1) {
            close({ i, k: on2.last + 1 });
            from = { i: i + 1, k: 0 };
          }
        }
      }
    });
    close({ i: items.length, k: 0 });
    return spans;
  }
  function departingTable(departing) {
    const sorted = departing.toSorted((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0) || a.hapStart - b.hapStart || a.leavePos - b.leavePos || Number(a.record) - Number(b.record));
    return {
      names: sorted.map((d) => d.name),
      hapStarts: Float64Array.from(sorted, (d) => d.hapStart),
      ownBp: Float64Array.from(sorted, (d) => d.ownBp),
      missingBp: Float64Array.from(sorted, (d) => d.missingBp),
      nBp: Float64Array.from(sorted, (d) => {
        var _a;
        return (_a = d.nBp) !== null && _a !== void 0 ? _a : 0;
      }),
      leavePos: Float64Array.from(sorted, (d) => d.leavePos),
      leaveReversed: Uint8Array.from(sorted, (d) => d.leaveReversed ? 1 : 0),
      rejoinPos: Float64Array.from(sorted, (d) => d.rejoinPos),
      rejoinReversed: Uint8Array.from(sorted, (d) => d.rejoinReversed ? 1 : 0)
    };
  }
  var departed = (d, leave) => d ? {
    pos: leave ? d.rejoinPos : d.leavePos,
    reversed: leave ? d.rejoinReversed : d.leaveReversed,
    ownBp: d.ownBp,
    missingBp: d.missingBp,
    nBp: d.nBp
  } : void 0;
  var breakpoint = (lo, hi, against, leave) => against === leave ? lo : hi;
  function windowRuns({ refName, pieces, records, window, contained, context, holes, revisited, folding }) {
    const squeeze = squeezer(holes, refName);
    const leaves = /* @__PURE__ */ new Map();
    const rejoins = /* @__PURE__ */ new Map();
    for (const d of records) {
      leaves.set(edgeKey(d.name, d.leavePos, d.leaveReversed, d.hapStart), d);
      rejoins.set(edgeKey(d.name, d.rejoinPos, d.rejoinReversed, d.hapStart + d.ownBp), d);
    }
    const fragments = [];
    const jumping = [];
    for (const run of consecutivePieces(pieces)) {
      const items = run.flatMap((piece) => piece.items);
      const { name: name2 } = run[0];
      const runStart = run[0].hapOffset;
      const haps = new Float64Array(items.length + 1);
      haps[0] = runStart;
      items.forEach((item, i) => {
        haps[i + 1] = haps[i] + itemBp(item);
      });
      const runEnd2 = haps[items.length];
      const hapAt = ({ i, k }) => haps[i] + bpBefore2(items[i], k);
      const coordinates = (item, k) => {
        const p = positionAt(item, k);
        return { lo: item.path.starts[p], hi: item.path.end(p) };
      };
      const spans = runSpans(items, window, contained, context);
      if (spans.length === 0 && run[0].name !== refName) {
        for (const d of pieceDepartures(items, haps, window, squeeze)) {
          jumping.push({ ...d, name: run[0].name });
        }
      }
      for (const span of spans) {
        const { first, last, firstItem, lastItem } = span;
        const start = hapAt(first) - span.leadBp;
        const lastEnd = hapAt({ i: last.i, k: last.k + 1 });
        const end = lastEnd + span.tailBp;
        const stretches = [];
        let off = 0;
        let offLoaded = true;
        let offSteps = false;
        for (let i = first.i; i <= last.i; i++) {
          const item = items[i];
          if (item.kind === "on") {
            const from = i === first.i ? first.k : 0;
            const to = i === last.i ? last.k : stepsIn(item) - 1;
            const a = coordinates(item, from);
            const b = coordinates(item, to);
            const lo = Math.min(a.lo, b.lo);
            const hi = Math.max(a.hi, b.hi);
            const held2 = stretches.at(-1);
            if (held2 && !offSteps && held2.against === item.against && (item.against ? hi === held2.lo : lo === held2.hi)) {
              held2.lo = Math.min(held2.lo, lo);
              held2.hi = Math.max(held2.hi, hi);
            } else {
              stretches.push({
                lo,
                hi,
                against: item.against,
                offBefore: off,
                loaded: offLoaded,
                folded: []
              });
            }
            if (item.folded) {
              const { from: listed2, to: past } = item.folded;
              stretches.at(-1).folded.push({ from: listed2, to: past });
            }
            off = 0;
            offLoaded = true;
            offSteps = false;
          } else {
            off += itemBp(item);
            offLoaded && (offLoaded = item.kind === "off" && item.loaded);
            offSteps = true;
          }
        }
        const head = coordinates(firstItem, first.k);
        const tail2 = coordinates(lastItem, last.k);
        const firstBreak = breakpoint(head.lo, head.hi, firstItem.against, false);
        const lastBreak = breakpoint(tail2.lo, tail2.hi, lastItem.against, true);
        const computed = (own, item, k, leave, at2, against) => {
          const c = coordinates(item, k);
          const pos = breakpoint(c.lo, c.hi, item.against, !leave);
          return own === 0 && item.against === against && squeeze(pos) === squeeze(at2) ? void 0 : { pos, reversed: item.against, ownBp: own, missingBp: 0 };
        };
        const nearestOn = (i, by) => {
          var _a, _b;
          const { piece } = items[i];
          let j = i + by;
          let own = 0;
          while (((_a = items[j]) === null || _a === void 0 ? void 0 : _a.piece) === piece && ((_b = items[j]) === null || _b === void 0 ? void 0 : _b.kind) !== "on") {
            own += itemBp(items[j]);
            j += by;
          }
          const found = items[j];
          return (found === null || found === void 0 ? void 0 : found.kind) === "on" && found.piece === piece ? { item: found, own } : void 0;
        };
        const next = nearestOn(last.i, 1);
        const previous = nearestOn(first.i, -1);
        const after = last.k < stepsIn(lastItem) - 1 ? void 0 : next ? computed(next.own, next.item, 0, true, lastBreak, lastItem.against) : departed(leaves.get(edgeKey(name2, lastBreak, lastItem.against, lastEnd)), true);
        const before = first.k > 0 ? void 0 : previous ? computed(previous.own, previous.item, stepsIn(previous.item) - 1, false, firstBreak, firstItem.against) : departed(rejoins.get(edgeKey(name2, firstBreak, firstItem.against, hapAt(first))), false);
        const reference = name2 === refName ? (breakpoints) => breakpoints ? joinedSteps(items, first, last, breakpoints) : referenceSteps(items, first, last) : void 0;
        fragments.push({
          name: name2,
          start,
          end,
          trimmedBefore: start - runStart,
          trimmedAfter: runEnd2 - end,
          leadBp: span.leadBp,
          leadLoaded: span.leadLoaded,
          tailBp: span.tailBp,
          tailLoaded: span.tailLoaded,
          stretches,
          firstBreak,
          lastBreak,
          before,
          after,
          readBefore: hapAt(first) - runStart,
          readAfter: runEnd2 - lastEnd,
          reference
        });
      }
    }
    const held = new Set(fragments.map((f) => f.name));
    const recorded = records.map((d) => ({ ...d, record: true }));
    return runsTables(fragments, refName, revisited, holes, [...jumping, ...recorded].filter((d) => !held.has(d.name)), folding);
  }
  function pieceDepartures(items, haps, window, squeeze) {
    const out = [];
    let leave;
    let own = 0;
    items.forEach((item, i) => {
      if (item.kind === "on") {
        if ((leave === null || leave === void 0 ? void 0 : leave.item.piece) === item.piece) {
          const from = leave.item;
          const p = positionAt(from, stepsIn(from) - 1);
          const leavePos = from.against ? from.path.starts[p] : from.path.end(p);
          const q = positionAt(item, 0);
          const rejoinPos = item.against ? item.path.end(q) : item.path.starts[q];
          const ends = {
            ownBp: own,
            leavePos,
            leaveReversed: from.against,
            rejoinPos,
            rejoinReversed: item.against
          };
          const [lo, hi] = departureStretch(ends);
          if (!adjacentSteps(ends, squeeze) && lo < window.end && hi > window.start) {
            out.push({
              ...ends,
              hapStart: haps[leave.i + 1],
              missingBp: 0,
              record: false
            });
          }
        }
        leave = { item, i };
        own = 0;
      } else {
        own += itemBp(item);
      }
    });
    return out;
  }
  function referenceSteps(items, first, last) {
    const names = [];
    const starts = [];
    const lengths = [];
    for (let i = first.i; i <= last.i; i++) {
      const item = items[i];
      if (item.kind === "on") {
        const from = i === first.i ? first.k : 0;
        const to = i === last.i ? last.k : stepsIn(item) - 1;
        for (let k = from; k <= to; k++) {
          const p = positionAt(item, k);
          names.push(String(idOf(item.path.handles[p])));
          starts.push(item.path.starts[p]);
          lengths.push(item.path.end(p) - item.path.starts[p]);
        }
      }
    }
    return { names, starts, lengths };
  }
  function finder(sorted) {
    let k = 0;
    return (place2) => {
      while (k < sorted.length && sorted[k] < place2) {
        k++;
      }
      return sorted[k] === place2;
    };
  }
  function joinedSteps(items, first, last, breakpoints) {
    const names = [];
    const starts = [];
    const lengths = [];
    const isChange = finder(breakpoints.changes);
    const isEnd = finder(breakpoints.ends);
    let start = 0;
    let end = 0;
    let alone = false;
    let from = -1;
    let to = -1;
    const close = () => {
      if (from >= 0) {
        names.push(from === to ? String(from) : `${from}~${to}`);
        starts.push(start);
        lengths.push(end - start);
      }
    };
    for (let i = first.i; i <= last.i; i++) {
      const item = items[i];
      if (item.kind === "on") {
        const { path } = item;
        const stop = i === last.i ? last.k : stepsIn(item) - 1;
        for (let k = i === first.i ? first.k : 0; k <= stop; k++) {
          const p = positionAt(item, k);
          const id = idOf(path.handles[p]);
          const place2 = path.starts[p];
          const startsStretch = isEnd(place2);
          const past = path.end(p);
          const endsStretch = isEnd(past);
          if (from < 0 || place2 !== end || isChange(place2) || alone || startsStretch || endsStretch) {
            close();
            from = id;
            start = place2;
          }
          alone = startsStretch || endsStretch;
          to = id;
          end = past;
        }
      }
    }
    close();
    return { names, starts, lengths };
  }
  var byWalk = (refName) => (a, b) => Number(b.name === refName) - Number(a.name === refName) || (a.name < b.name ? -1 : a.name > b.name ? 1 : a.start - b.start);
  function endsTable(n) {
    return {
      kinds: new Uint8Array(n),
      pos: new Float64Array(n),
      reversed: new Uint8Array(n),
      ownBp: new Float64Array(n),
      missingBp: new Float64Array(n),
      nBp: new Float64Array(n)
    };
  }
  function runsTables(unsorted, refName, revisited, holes, departing, folding) {
    const fragments = unsorted.toSorted(byWalk(refName));
    const foldedAway = folding ? foldedColumns(fragments, folding) : void 0;
    const breakpoints = foldedAway ? breakpointsOf(fragments, foldedAway) : void 0;
    const names = [];
    const starts = [];
    const lengths = [];
    let drawnStart = Infinity;
    let drawnEnd = -Infinity;
    for (const f of fragments) {
      if (f.reference) {
        const nodes = f.reference(breakpoints);
        for (let k = 0; k < nodes.names.length; k++) {
          names.push(nodes.names[k]);
          starts.push(nodes.starts[k]);
          lengths.push(nodes.lengths[k]);
        }
        for (const s of f.stretches) {
          drawnStart = Math.min(drawnStart, s.lo);
          drawnEnd = Math.max(drawnEnd, s.hi);
        }
      }
    }
    const drawn = {
      refName,
      start: Number.isFinite(drawnStart) ? drawnStart : Number.NaN,
      end: Number.isFinite(drawnEnd) ? drawnEnd : Number.NaN
    };
    const n = fragments.length;
    const offsets = new Int32Array(n + 1);
    fragments.forEach((f, p) => {
      offsets[p + 1] = offsets[p] + f.stretches.length;
    });
    const total = offsets[n];
    const stretches = {
      starts: new Float64Array(total),
      bp: new Float64Array(total),
      against: new Uint8Array(total),
      offBefore: new Float64Array(total),
      loaded: new Uint8Array(total)
    };
    const before = endsTable(n);
    const after = endsTable(n);
    const setEnd = (ends, p, d, at2, against, leading, readBp2) => {
      var _a;
      const highSide = against === leading;
      const pastDrawn = (pos) => highSide ? pos >= drawn.end : pos <= drawn.start;
      const kind = d ? d.reversed === against && pastDrawn(d.pos) ? "beyond" : "elsewhere" : pastDrawn(at2) ? "edge" : "nowhere";
      ends.kinds[p] = END_KINDS.indexOf(kind);
      ends.pos[p] = d ? d.pos : Number.NaN;
      ends.reversed[p] = (d === null || d === void 0 ? void 0 : d.reversed) === true ? 1 : 0;
      ends.ownBp[p] = d ? d.ownBp : kind === "nowhere" ? readBp2 : Number.NaN;
      ends.missingBp[p] = d ? d.missingBp : 0;
      ends.nBp[p] = (_a = d === null || d === void 0 ? void 0 : d.nBp) !== null && _a !== void 0 ? _a : 0;
    };
    fragments.forEach((f, p) => {
      f.stretches.forEach((s, k) => {
        const at2 = offsets[p] + k;
        stretches.starts[at2] = s.lo;
        stretches.bp[at2] = s.hi - s.lo;
        stretches.against[at2] = s.against ? 1 : 0;
        stretches.offBefore[at2] = s.offBefore;
        stretches.loaded[at2] = s.loaded ? 1 : 0;
      });
      const head = f.stretches[0];
      const tail2 = f.stretches.at(-1);
      setEnd(before, p, f.before, f.firstBreak, head.against, true, f.readBefore);
      setEnd(after, p, f.after, f.lastBreak, tail2.against, false, f.readAfter);
    });
    return {
      refName,
      drawn,
      revisited,
      holes: holesOf(holes, refName),
      reference: {
        names,
        starts: Float64Array.from(starts),
        lengths: Int32Array.from(lengths)
      },
      walks: {
        names: fragments.map((f) => f.name),
        starts: Float64Array.from(fragments, (f) => f.start),
        ends: Float64Array.from(fragments, (f) => f.end),
        trimmedBefore: Float64Array.from(fragments, (f) => f.trimmedBefore),
        trimmedAfter: Float64Array.from(fragments, (f) => f.trimmedAfter),
        offsets,
        leadBp: Float64Array.from(fragments, (f) => f.leadBp),
        leadLoaded: Uint8Array.from(fragments, (f) => f.leadLoaded ? 1 : 0),
        tailBp: Float64Array.from(fragments, (f) => f.tailBp),
        tailLoaded: Uint8Array.from(fragments, (f) => f.tailLoaded ? 1 : 0),
        before,
        after
      },
      stretches,
      departing: departingTable(departing),
      ...foldedAway ? { foldedAway } : {}
    };
  }
  function fragmentRuns({ nodes, walks, departures, revisited }, refName, holes) {
    var _a;
    const refStarts = (_a = walks.refStarts) !== null && _a !== void 0 ? _a : new Float64Array(walks.steps.length);
    const leaving = /* @__PURE__ */ new Map();
    const rejoining = /* @__PURE__ */ new Map();
    departures.names.forEach((name2, k) => {
      leaving.set(edgeKey(name2, departures.leavePos[k], departures.leaveReversed[k] === 1, departures.hapStarts[k]), k);
      rejoining.set(edgeKey(name2, departures.rejoinPos[k], departures.rejoinReversed[k] === 1, departures.hapStarts[k] + departures.ownBp[k]), k);
    });
    const recorded = (k, leave) => {
      var _a2;
      return k === void 0 ? void 0 : {
        pos: leave ? departures.rejoinPos[k] : departures.leavePos[k],
        reversed: (leave ? departures.rejoinReversed[k] : departures.leaveReversed[k]) === 1,
        ownBp: departures.ownBp[k],
        missingBp: departures.missingBp[k],
        nBp: (_a2 = departures.nBp) === null || _a2 === void 0 ? void 0 : _a2[k]
      };
    };
    const fragments = walks.names.map((name2, p) => {
      var _a2, _b, _c, _d;
      var _e, _f, _g;
      const from = walks.offsets[p];
      const to = walks.offsets[p + 1];
      const stretches = [];
      let off = 0;
      let offLoaded = true;
      let offSteps = false;
      let lead = 0;
      let leadLoaded = true;
      let firstOn = -1;
      let lastOn = -1;
      for (let s = from; s < to; s++) {
        const node = walks.steps[s];
        const bp = nodes.lengths[node];
        const placeholder = ((_a2 = nodes.placeholders) === null || _a2 === void 0 ? void 0 : _a2[node]) === 1;
        const at2 = refStarts[s];
        if (Number.isNaN(at2)) {
          if (firstOn < 0) {
            lead += bp;
            leadLoaded && (leadLoaded = !placeholder);
          } else {
            off += bp;
            offLoaded && (offLoaded = !placeholder);
            offSteps = true;
          }
        } else {
          const against = (walks.reversed[s] ^ ((_e = (_b = nodes.reversed) === null || _b === void 0 ? void 0 : _b[node]) !== null && _e !== void 0 ? _e : 0)) === 1;
          const lo = at2;
          const hi = at2 + bp;
          const held2 = stretches.at(-1);
          if (held2 && !offSteps && held2.against === against && (against ? hi === held2.lo : lo === held2.hi)) {
            held2.lo = Math.min(held2.lo, lo);
            held2.hi = Math.max(held2.hi, hi);
          } else {
            stretches.push({
              lo,
              hi,
              against,
              offBefore: firstOn < 0 ? 0 : off,
              loaded: firstOn < 0 ? true : offLoaded,
              folded: []
            });
          }
          firstOn = firstOn < 0 ? s : firstOn;
          lastOn = s;
          off = 0;
          offLoaded = true;
          offSteps = false;
        }
      }
      const stepAt = (s) => {
        var _a3;
        var _b2;
        const node = walks.steps[s];
        const lo = refStarts[s];
        return {
          lo,
          hi: lo + nodes.lengths[node],
          against: (walks.reversed[s] ^ ((_b2 = (_a3 = nodes.reversed) === null || _a3 === void 0 ? void 0 : _a3[node]) !== null && _b2 !== void 0 ? _b2 : 0)) === 1
        };
      };
      const head = stepAt(firstOn);
      const tail2 = stepAt(lastOn);
      const firstBreak = breakpoint(head.lo, head.hi, head.against, false);
      const lastBreak = breakpoint(tail2.lo, tail2.hi, tail2.against, true);
      const start = walks.starts[p];
      const end = walks.ends[p];
      const trimmedBefore = (_f = (_c = walks.trimmedBefore) === null || _c === void 0 ? void 0 : _c[p]) !== null && _f !== void 0 ? _f : 0;
      const trimmedAfter = (_g = (_d = walks.trimmedAfter) === null || _d === void 0 ? void 0 : _d[p]) !== null && _g !== void 0 ? _g : 0;
      const tailBp = off;
      const reference = name2 === refName ? () => ({
        names: Array.from(walks.steps.subarray(from, to), (node) => nodes.names[node]),
        starts: Array.from(refStarts.subarray(from, to)),
        lengths: Array.from(walks.steps.subarray(from, to), (node) => nodes.lengths[node])
      }) : void 0;
      return {
        name: name2,
        start,
        end,
        trimmedBefore,
        trimmedAfter,
        leadBp: lead,
        leadLoaded,
        tailBp,
        tailLoaded: offLoaded,
        stretches,
        firstBreak,
        lastBreak,
        before: recorded(rejoining.get(edgeKey(name2, firstBreak, head.against, start + lead)), false),
        after: recorded(leaving.get(edgeKey(name2, lastBreak, tail2.against, end - tailBp)), true),
        readBefore: trimmedBefore + lead,
        readAfter: trimmedAfter + tailBp,
        reference
      };
    });
    const held = new Set(walks.names);
    const departing = departures.names.flatMap((name2, k) => {
      var _a2;
      return held.has(name2) ? [] : [
        {
          name: name2,
          hapStart: departures.hapStarts[k],
          ownBp: departures.ownBp[k],
          missingBp: departures.missingBp[k],
          nBp: (_a2 = departures.nBp) === null || _a2 === void 0 ? void 0 : _a2[k],
          leavePos: departures.leavePos[k],
          leaveReversed: departures.leaveReversed[k] === 1,
          rejoinPos: departures.rejoinPos[k],
          rejoinReversed: departures.rejoinReversed[k] === 1,
          record: departures.fromSteps[k] === 0
        }
      ];
    });
    return runsTables(fragments, refName, revisited, holes, departing);
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/foldedTile.js
  var APART_BP = 50;
  var COLUMNS = /* @__PURE__ */ new Map([
    ["ref", 12],
    ["nodes", 6],
    ["route", 7],
    ["walk", 11],
    ["abridged", 11]
  ]);
  var Ints = class {
    constructor() {
      this.held = new Int32Array(1024);
      this.length = 0;
    }
    push(value) {
      if (this.length === this.held.length) {
        const more = new Int32Array(2 * this.held.length);
        more.set(this.held);
        this.held = more;
      }
      this.held[this.length++] = value;
    }
    at(k) {
      return this.held[k];
    }
    clear() {
      this.length = 0;
    }
  };
  var FoldedChanges = class {
    constructor() {
      this.starts = [];
      this.skippedBp = [];
      this.addedBp = [];
      this.order = new Ints();
    }
    add(start, skippedBp, addedBp) {
      this.starts.push(start);
      this.skippedBp.push(skippedBp);
      this.addedBp.push(addedBp);
      return this.starts.length - 1;
    }
  };
  var ById = class {
    constructor(ids, values) {
      this.sparse = /* @__PURE__ */ new Map();
      this.repeats = false;
      let low = Infinity;
      let high = -Infinity;
      for (const id of ids) {
        low = Math.min(low, id);
        high = Math.max(high, id);
      }
      this.base = low;
      if (ids.length > 0 && high - low < 16 * ids.length + 4096) {
        this.dense = new Int32Array(high - low + 1).fill(-1);
      }
      for (let k = 0; k < ids.length; k++) {
        const id = ids[k];
        this.repeats || (this.repeats = this.get(id) !== void 0);
        if (this.dense) {
          this.dense[id - low] = values(k);
        } else {
          this.sparse.set(id, values(k));
        }
      }
    }
    // adds each number to `into`, by its id
    addTo(into) {
      var _a;
      (_a = this.dense) === null || _a === void 0 ? void 0 : _a.forEach((value, k) => {
        if (value >= 0) {
          into.set(this.base + k, value);
        }
      });
      for (const [id, value] of this.sparse) {
        into.set(id, value);
      }
    }
    get(id) {
      if (this.dense) {
        const value = this.dense[id - this.base];
        return value === void 0 || value < 0 ? void 0 : value;
      }
      return this.sparse.get(id);
    }
  };
  function lengthsById({ lengths }) {
    const byId = /* @__PURE__ */ new Map();
    for (const held of lengths.toReversed()) {
      held.addTo(byId);
    }
    return byId;
  }
  function rowsOf(text2, at2, refName) {
    const rows = {
      ref: [],
      abridged: [],
      nodes: [],
      routes: new Ints(),
      walks: new Ints()
    };
    const head = `${refName}	`;
    const n = text2.length;
    for (let from = at2; from < n; ) {
      const newline = text2.indexOf("\n", from);
      const end = newline < 0 ? n : newline;
      if (end > from) {
        if (!text2.startsWith(head, from)) {
          return void 0;
        }
        const second = text2.indexOf("	", from + head.length);
        const third = text2.indexOf("	", second + 1);
        const kindEnd = text2.indexOf("	", third + 1);
        if (second < 0 || third < 0 || kindEnd < 0 || kindEnd > end) {
          return void 0;
        }
        const kind = text2.slice(third + 1, kindEnd);
        const columns2 = COLUMNS.get(kind);
        if (columns2 === void 0) {
          return void 0;
        } else if (kind === "walk" || kind === "route") {
          const into = kind === "walk" ? rows.walks : rows.routes;
          if (kind === "walk") {
            into.push(from + head.length);
            into.push(second + 1);
          }
          let start = kindEnd + 1;
          for (let k = 4; k < columns2 - 1; k++) {
            into.push(start);
            start = text2.indexOf("	", start) + 1;
            if (start === 0 || start > end) {
              return void 0;
            }
          }
          const past = text2.indexOf("	", start);
          into.push(start);
          into.push(end);
          if (past >= 0 && past < end) {
            return void 0;
          }
        } else {
          const row = text2.slice(from, end);
          const cols = row.split("	");
          if (cols.length < columns2 || cols.slice(columns2).some((col) => !TAG.test(col))) {
            return void 0;
          }
          const into = kind === "ref" ? rows.ref : kind === "nodes" ? rows.nodes : rows.abridged;
          into.push(row);
        }
      }
      from = end + 1;
    }
    return rows;
  }
  function integers(text2, at2, end, out) {
    if (end - at2 === 1 && text2.charCodeAt(at2) === 46) {
      return true;
    }
    let value = 0;
    let negative = false;
    let digits = 0;
    for (let p = at2; p <= end; p++) {
      const ch = p < end ? text2.charCodeAt(p) : 44;
      if (ch >= 48 && ch <= 57) {
        value = value * 10 + ch - 48;
        digits++;
      } else if (ch === 44 && digits > 0 && digits < 11) {
        out.push(negative ? -value : value);
        value = 0;
        negative = false;
        digits = 0;
      } else if (ch === 45 && digits === 0 && !negative) {
        negative = true;
      } else {
        return false;
      }
    }
    return true;
  }
  var integer = (text2, at2, end) => Number(text2.slice(at2, end));
  function bestScore(count2, changed, matched) {
    let score = 0;
    let peak = 0;
    let best = 0;
    for (let k = 0; k < count2; k++) {
      const left = k === 0 ? 0 : score - matched(k);
      if (left <= 0 || left <= peak - APART_BP) {
        score = changed(k);
        peak = score;
      } else {
        score = left + changed(k);
        peak = Math.max(peak, score);
      }
      best = Math.max(best, score);
    }
    return best;
  }
  var OPEN = -1;
  function foldedTile(text2, at2, options) {
    var _a, _b, _c;
    var _d, _e, _f;
    const { refName, tileStart, nameOf, threshold, window, changes } = options;
    const rows = rowsOf(text2, at2, refName);
    if (!rows || (options.ref ? rows.ref.length > 0 : rows.ref.length !== 1)) {
      return void 0;
    }
    const plain = options.ref ? void 0 : runsTile([...rows.ref, ...rows.abridged].map((row) => {
      var _a2;
      const [, from, to, kind, name2 = "", ...rest] = row.split("	");
      return [refName, from, to, kind, (_a2 = nameOf(name2)) !== null && _a2 !== void 0 ? _a2 : name2, ...rest];
    }), tileStart, (name2) => nameOf(name2) !== void 0);
    const path = (_d = (_a = options.ref) === null || _a === void 0 ? void 0 : _a.path) !== null && _d !== void 0 ? _d : plain.path;
    const { handles, before, starts } = path;
    const steps2 = handles.length;
    for (let i = 1; i < steps2; i++) {
      if (starts[i] !== path.end(i - 1)) {
        return void 0;
      }
    }
    const placeOf = (_e = (_b = options.ref) === null || _b === void 0 ? void 0 : _b.placeOf) !== null && _e !== void 0 ? _e : new ById(handles.map(idOf), (position) => position);
    if (placeOf.repeats) {
      return void 0;
    }
    const own = lengthsOf(rows.nodes);
    if (!own) {
      return void 0;
    }
    const lengths = [own, ...(_f = (_c = options.ref) === null || _c === void 0 ? void 0 : _c.lengths) !== null && _f !== void 0 ? _f : []];
    const lengthOf = (id2) => {
      for (const held of lengths) {
        const bp = held.get(id2);
        if (bp !== void 0) {
          return bp;
        }
      }
      return 0;
    };
    const n = rows.routes.length / 4;
    const entry2 = new Int32Array(n);
    const exit2 = new Int32Array(n);
    const entryAlong = new Uint8Array(n);
    const exitAlong = new Uint8Array(n);
    const insideFrom = new Int32Array(n + 1);
    const inside = [];
    const ownBp = new Float64Array(n);
    const skippedBp = new Float64Array(n);
    const small = new Uint8Array(n);
    const numberOf = new Int32Array(n).fill(-1);
    const list2 = new Ints();
    let id = 0;
    for (let r = 0; r < n; r++) {
      insideFrom[r] = inside.length;
      for (let column = 0; column < 3; column++) {
        list2.clear();
        const from = rows.routes.at(4 * r + column);
        const end = rows.routes.at(4 * r + column + 1) - (column < 2 ? 1 : 0);
        if (!integers(text2, from, end, list2) || column !== 1 && list2.length > 1) {
          return void 0;
        }
        let place2 = OPEN;
        let along2 = 0;
        for (let k = 0; k < list2.length; k++) {
          const delta = list2.at(k);
          const reversed = delta & 1;
          id += (delta - reversed) / 2;
          if (id < 0 || id >= 2 ** 31) {
            return void 0;
          }
          if (column === 1) {
            const bp = lengthOf(id);
            inside.push(bp);
            ownBp[r] += bp;
          } else {
            const found = placeOf.get(id);
            if (found === void 0) {
              return void 0;
            }
            place2 = found;
            along2 = handles[found] === 2 * id + reversed ? 1 : 0;
          }
        }
        if (column === 0) {
          entry2[r] = place2;
          entryAlong[r] = along2;
        } else if (column === 2) {
          exit2[r] = place2;
          exitAlong[r] = along2;
        }
      }
      const a = entry2[r];
      const b = exit2[r];
      const along = entryAlong[r];
      if (a !== OPEN && b !== OPEN && along === exitAlong[r] && (along ? b > a : b < a)) {
        const low = Math.min(a, b);
        const high = Math.max(a, b);
        skippedBp[r] = before[high] - before[low + 1];
        small[r] = ownBp[r] < threshold && skippedBp[r] < threshold && starts[low] >= window.start && path.end(high) <= window.end ? 1 : 0;
      }
    }
    insideFrom[n] = inside.length;
    const pieces = plain ? plain.pieces : [];
    const tally = {
      kept: 0,
      n: 0,
      interior: 0
    };
    for (const piece of pieces) {
      for (const item of piece.items) {
        if (item.kind === "on") {
          const held = Math.abs(item.b - item.a) + 1;
          tally.kept += held;
          tally.n += held;
        }
      }
    }
    const { walks } = rows;
    const route = new Ints();
    const turned2 = new Ints();
    const group = [];
    const apart2 = [];
    for (let w = 0; w < walks.length; w += 10) {
      const column = (k2) => walks.at(w + k2);
      const field = (k2) => integer(text2, column(k2), column(k2 + 1) - 1);
      const name2 = nameOf(text2.slice(column(2), column(3) - 1));
      if (name2 === void 0) {
        continue;
      }
      const piece = field(5);
      const count2 = field(6);
      const first = field(7);
      route.clear();
      turned2.clear();
      list2.clear();
      if (!Number.isInteger(first) || !integers(text2, column(8), column(9), list2)) {
        return void 0;
      }
      let number = 0;
      let interior = 0;
      for (let k2 = 0; k2 < list2.length; k2++) {
        const delta = list2.at(k2);
        const flip2 = delta & 1;
        number += (delta - flip2) / 2;
        if (number < 0 || number >= n) {
          return void 0;
        }
        route.push(number);
        turned2.push(flip2);
        interior += insideFrom[number + 1] - insideFrom[number];
      }
      const leaves = (k2) => turned2.at(k2) ? exit2[route.at(k2)] : entry2[route.at(k2)];
      const rejoins = (k2) => turned2.at(k2) ? entry2[route.at(k2)] : exit2[route.at(k2)];
      const stepsIn2 = (k2) => insideFrom[route.at(k2) + 1] - insideFrom[route.at(k2)];
      const items = [];
      const off = (k2) => {
        if (stepsIn2(k2) > 0) {
          const bp = inside.slice(insideFrom[route.at(k2)], insideFrom[route.at(k2) + 1]);
          items.push({
            kind: "off",
            piece,
            bp: turned2.at(k2) ? bp.reverse() : bp,
            loaded: true
          });
        }
      };
      const choices = route.length;
      let k = 0;
      let taken = 0;
      let ends = 0;
      if (choices > 0 && leaves(0) === OPEN) {
        off(0);
        taken = stepsIn2(0);
        ends = taken;
        k = 1;
      }
      const start = placeOf.get(idOf(first));
      if (start === void 0) {
        return void 0;
      }
      taken++;
      let here = start;
      let forward2 = handles[start] === first;
      let from = start;
      let held = changes.order.length;
      let netBp = 0;
      group.length = 0;
      apart2.length = 0;
      let rejoined = start;
      let beside2 = true;
      let addedBp = 0;
      let missedBp = 0;
      const stretch = (to) => {
        const on2 = {
          kind: "on",
          piece,
          path,
          a: from,
          b: to,
          against: !forward2
        };
        if (changes.order.length > held) {
          on2.folded = {
            changes,
            from: held,
            to: changes.order.length,
            netBp
          };
        }
        items.push(on2);
        held = changes.order.length;
        netBp = 0;
      };
      const close = (kept) => {
        const size = group.length;
        if (size === 0) {
          return;
        }
        const member = (i) => group[forward2 ? i : size - 1 - i];
        const between = (i) => apart2[forward2 ? i : size - i];
        const reaches = (changed) => bestScore(size, (i) => changed[route.at(member(i))], between) >= threshold;
        const joined = addedBp >= threshold && reaches(ownBp) || missedBp >= threshold && reaches(skippedBp);
        for (const c of group) {
          const r = route.at(c);
          if (kept || joined) {
            stretch(leaves(c));
            off(c);
            from = rejoins(c);
          } else {
            if (numberOf[r] < 0) {
              const low = Math.min(entry2[r], exit2[r]);
              numberOf[r] = changes.add(path.end(low), skippedBp[r], ownBp[r]);
            }
            changes.order.push(numberOf[r]);
            netBp += ownBp[r] - skippedBp[r];
          }
        }
        group.length = 0;
        apart2.length = 0;
        addedBp = 0;
        missedBp = 0;
      };
      const readTo = (to) => forward2 ? before[to + 1] - before[rejoined] : before[rejoined + 1] - before[to];
      let open = false;
      for (; k < choices; k++) {
        const r = route.at(k);
        const leave = leaves(k);
        const back = rejoins(k);
        const along = turned2.at(k) ? exitAlong[r] === 0 : entryAlong[r] === 1;
        if (open || leave === OPEN || along !== forward2 || (forward2 ? leave < here : leave > here)) {
          return void 0;
        }
        taken += Math.abs(leave - here) + stepsIn2(k);
        const matched = readTo(leave);
        if (matched >= APART_BP) {
          close(beside2);
          beside2 = false;
        }
        if (small[r] === 1) {
          taken++;
          if (stepsIn2(k) > 0 || Math.abs(back - leave) > 1) {
            group.push(k);
            apart2.push(matched);
            addedBp += ownBp[r];
            missedBp += skippedBp[r];
            rejoined = back;
          }
        } else {
          close(true);
          stretch(leave);
          off(k);
          beside2 = true;
          if (back === OPEN) {
            ends += stepsIn2(k);
            open = true;
          } else {
            taken++;
            forward2 = turned2.at(k) ? entryAlong[r] === 0 : exitAlong[r] === 1;
            from = back;
            rejoined = back;
          }
        }
        here = back;
      }
      const left = count2 - taken;
      if (open) {
        if (left !== 0) {
          return void 0;
        }
      } else {
        const last = here + (forward2 ? left : -left);
        if (!(left >= 0) || last < 0 || last >= steps2) {
          return void 0;
        }
        close(beside2 || readTo(last) < APART_BP);
        stretch(last);
      }
      tally.kept += count2 - ends;
      tally.n += count2;
      tally.interior += interior;
      pieces.push({
        name: name2,
        fragStart: field(3),
        piece,
        hapOffset: field(4),
        items,
        span: {
          start: integer(text2, column(0), column(1) - 1),
          end: integer(text2, column(1), text2.indexOf("	", column(1)))
        }
      });
    }
    return {
      path,
      placeOf,
      lengths,
      pieces,
      abridged: plain ? plain.abridged : [],
      tally
    };
  }
  function lengthsOf(rows) {
    const ids = [];
    const lengths = [];
    const list2 = new Ints();
    for (const row of rows) {
      const cols = row.split("	");
      for (const [column, into] of [
        [cols[4], ids],
        [cols[5], lengths]
      ]) {
        list2.clear();
        if (!integers(column, 0, column.length, list2)) {
          return void 0;
        }
        let id = 0;
        for (let k = 0; k < list2.length; k++) {
          id = into === ids ? id + list2.at(k) : list2.at(k);
          if (id < 0 || id >= 2 ** 31) {
            return void 0;
          }
          into.push(id);
        }
      }
      if (ids.length !== lengths.length) {
        return void 0;
      }
    }
    return new ById(ids, (k) => lengths[k]);
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/inFull.js
  var NO_NODES = { nodes: 0, held: 0 };
  var COUNTS = ["nodes", "held"];
  var BINS = 512;
  function placedSteps(fragments, departures, drawn) {
    var _a, _b;
    const byName = /* @__PURE__ */ new Map();
    const binBp = (drawn.end - drawn.start) / BINS;
    const add = (name2, at2) => {
      var _a2;
      const held = (_a2 = byName.get(name2)) !== null && _a2 !== void 0 ? _a2 : {
        outside: 0,
        bins: new Uint32Array(BINS)
      };
      byName.set(name2, held);
      const bin = Math.floor((at2 - drawn.start) / binBp);
      if (bin >= 0 && bin < BINS) {
        held.bins[bin]++;
      } else {
        held.outside++;
      }
    };
    for (const { name: name2, refStarts } of fragments) {
      let last = (_a = refStarts.find((at2) => !Number.isNaN(at2))) !== null && _a !== void 0 ? _a : Number.NaN;
      for (const at2 of refStarts) {
        last = Number.isNaN(at2) ? last : at2;
        add(name2, last);
      }
    }
    const middle = (drawn.start + drawn.end) / 2;
    for (const { name: name2, leavePos, rejoinPos, steps: steps2 } of departures) {
      const at2 = Math.abs(leavePos - middle) <= Math.abs(rejoinPos - middle) ? leavePos : rejoinPos;
      for (let k = 0; k < ((_b = steps2 === null || steps2 === void 0 ? void 0 : steps2.ids.length) !== null && _b !== void 0 ? _b : 0); k++) {
        add(name2, at2);
      }
    }
    return byName;
  }
  var placedWithin = ({ outside: outside2, bins }, drawn, span) => {
    const binBp = (drawn.end - drawn.start) / BINS;
    let steps2 = outside2;
    for (let k = 0; k < BINS; k++) {
      const from = drawn.start + k * binBp;
      const share = Math.max(0, Math.min(from + binBp, span.end) - Math.max(from, span.start)) / binBp;
      steps2 += bins[k] * share;
    }
    return steps2;
  };
  var emptyBins = () => ({ outside: 0, bins: new Float64Array(BINS) });
  var addInto = (into, from, times = 1) => {
    into.outside += from.outside * times;
    for (let k = 0; k < BINS; k++) {
      into.bins[k] += from.bins[k] * times;
    }
  };
  var totalOf = ({ outside: outside2, bins }) => {
    let total = outside2;
    for (let k = 0; k < BINS; k++) {
      total += bins[k];
    }
    return total;
  };
  var CAP_MARGIN = 0.98;
  var DECODED_MARGIN = 0.75;
  var SCALED_TRIES = 2;
  var MAX_TRIES = 12;
  var MIN_REGION_BP = 1e3;
  var UNLIMITED = { steps: Infinity, bytes: Infinity };
  var InFullTries = class {
    constructor() {
      this.unread = /* @__PURE__ */ new Map();
      this.tooLarge = /* @__PURE__ */ new Set();
      this.crowded = /* @__PURE__ */ new Set();
      this.fill = Infinity;
      this.named = Infinity;
      this.kept = 1;
      this.nodeShare = 0;
      this.inFull = /* @__PURE__ */ new Map();
      this.hollow = /* @__PURE__ */ new Map();
      this.gaveWay = /* @__PURE__ */ new Set();
      this.counted = [];
      this.scaled = 0;
      this.count = 0;
      this.noneFit = false;
    }
    get none() {
      return this.noneFit || this.count >= MAX_TRIES;
    }
  };
  var FillTookRoom = class extends Error {
    constructor() {
      super("The fill took the room of a walk asked for");
    }
  };
  var shareOf = (unit, drawn) => unit.end > unit.start ? Math.max(0, Math.min(unit.end, drawn.end) - Math.max(unit.start, drawn.start)) / (unit.end - unit.start) : unit.start >= drawn.start && unit.start <= drawn.end ? 1 : 0;
  var drawnOver = (window, context) => ({
    start: Math.max(0, window.start - context),
    end: window.end + context
  });
  var haplotypesOf = (walks) => [
    ...new Set(Array.from(walks, panSNHaplotypeOrSample))
  ];
  var stepsOf = (pieces) => pieces.reduce((sum, piece) => sum + piece.steps, 0);
  var finiteOr = (budget, fallback) => Number.isFinite(budget) ? budget : fallback;
  var KEYWORDS = /* @__PURE__ */ new Map([
    ["auto", { asked: "auto", fills: true }],
    ["all", { asked: "all", fills: false }],
    ["none", { asked: "none", fills: false }]
  ]);
  var AUTO = { asked: "auto", fills: true };
  var NONE2 = { asked: "none", fills: false };
  var ALL = { asked: "all", fills: false };
  var refused = (given) => {
    throw new TypeError(`unabridged is "auto", "all", "none", a list of names, or { only: names }, not ${JSON.stringify(given)}`);
  };
  var isNames = (value) => Array.isArray(value) && value.every((item) => typeof item === "string");
  var isRecord = (value) => typeof value === "object" && value !== null;
  var replayOf = (sameAs) => isRecord(sameAs) && isRecord(sameAs.replay) && isNames(sameAs.replay.read) && isNames(sameAs.replay.windowOnly) ? { read: sameAs.replay.read, windowOnly: sameAs.replay.windowOnly } : void 0;
  var replayPlan = (replay) => replay ? { asked: replay.read, fills: false, exactly: replay } : void 0;
  var planOf = (given) => {
    var _a, _b;
    return given === void 0 || given === null ? AUTO : typeof given === "string" ? (_a = KEYWORDS.get(given)) !== null && _a !== void 0 ? _a : refused(given) : typeof given === "boolean" ? given ? ALL : NONE2 : isNames(given) ? given.length === 0 ? AUTO : { asked: given, fills: true } : isRecord(given) && isNames(given.only) ? given.only.length === 0 ? NONE2 : { asked: given.only, fills: false } : isRecord(given) && "sameAs" in given ? (_b = replayPlan(replayOf(given.sameAs))) !== null && _b !== void 0 ? _b : refused(given) : refused(given);
  };
  var askedOf = (given) => planOf(given).asked;
  var REGION_KEYS = [
    "refName",
    "start",
    "end",
    "context",
    "contained",
    "attachBp"
  ];
  function checkSameAs(given, region) {
    const stated2 = isRecord(given) && isRecord(given.sameAs) ? given.sameAs.region : void 0;
    if (isRecord(given) && "sameAs" in given && !(isRecord(stated2) && REGION_KEYS.every((key) => stated2[key] === region[key]))) {
      throw new TypeError(`unabridged: { sameAs } is of ${JSON.stringify(stated2)}, and this read is of ${JSON.stringify(region)}`);
    }
  }
  var InFullChoice = class {
    constructor(options) {
      var _a;
      this.inFull = 0;
      this.walks = /* @__PURE__ */ new Map();
      this.units = /* @__PURE__ */ new Set();
      this.used = { likely: 0, read: 0, bytes: 0 };
      this.filled = { likely: 0, read: 0, bytes: 0 };
      this.named = [];
      this.stages = 0;
      const { budgets, fallback } = options;
      const plan = planOf(options.asked);
      this.asked = plan.asked;
      this.fillsAsked = plan.fills;
      this.exactly = plan.exactly ? {
        read: new Set(plan.exactly.read),
        windowOnly: new Set(plan.exactly.windowOnly)
      } : void 0;
      this.drawn = options.drawn;
      this.readPerKept = budgets.readPerKept;
      this.inFullCap = plan.exactly || budgets.inFullSteps === void 0 || Number.isNaN(budgets.inFullSteps) ? Infinity : budgets.inFullSteps;
      this.tries = (_a = options.tries) !== null && _a !== void 0 ? _a : new InFullTries();
      this.baseOf = options.baseOf;
      this.certain = {
        steps: budgets.stepBudget,
        bytes: budgets.byteBudget
      };
      this.fill = {
        steps: finiteOr(budgets.stepBudget, fallback.stepBudget),
        bytes: finiteOr(budgets.byteBudget, fallback.byteBudget)
      };
    }
    get fills() {
      return this.exactly === void 0 && this.fillsAsked;
    }
    rankOf(name2) {
      return typeof this.asked === "object" ? this.asked.findIndex((prefix) => panSNMatchesPrefix(name2, prefix)) : this.asked === "all" ? 0 : -1;
    }
    held() {
      if (this.base === void 0) {
        this.base = this.baseOf();
        this.used.likely += this.baseLikely(this.drawn);
        this.used.read += this.base.read;
      }
      return this.base;
    }
    baseLikely(drawn) {
      return this.held().tiles.reduce((sum, { unit, kept }) => sum + kept * shareOf(unit, drawn), 0);
    }
    walk(name2) {
      var _a;
      const walk = (_a = this.walks.get(name2)) !== null && _a !== void 0 ? _a : {
        name: name2,
        order: this.walks.size,
        rank: this.rankOf(name2),
        pieces: [],
        left: false,
        read: false,
        likely: 0
      };
      this.walks.set(name2, walk);
      return walk;
    }
    need(pieces, drawn) {
      const units = /* @__PURE__ */ new Set();
      let likely = this.baseLikely(drawn);
      let read = this.held().read;
      for (const piece of pieces) {
        const share = piece.tile ? shareOf(piece.tile, drawn) : 1;
        if (share > 0) {
          likely += piece.steps * share;
          read += piece.steps;
          if (piece.detail) {
            units.add(piece.detail);
          }
        }
      }
      let bytes = 0;
      for (const unit of units) {
        bytes += unit.length;
      }
      return { likely, read, bytes };
    }
    within(need, likely = need.likely) {
      return likely <= this.certain.steps && need.read <= this.certain.steps * this.readPerKept && need.bytes <= this.certain.bytes;
    }
    get bounded() {
      return Number.isFinite(this.certain.steps) || Number.isFinite(this.certain.bytes) || Number.isFinite(this.inFullCap) || this.tries.nodeShare > 0;
    }
    // the steps `pieces` are likely to add where the read draws `drawn`
    likelyOf(pieces, drawn) {
      return pieces.reduce((sum, piece) => sum + piece.steps * (piece.tile ? shareOf(piece.tile, drawn) : 1), 0);
    }
    // whether reading `pieces` in full keeps to the cap on steps read in full
    // and, as far as the read measured, to its node limits
    withinOwn(pieces, need, drawn, nodeShare = this.tries.nodeShare) {
      return this.likelyOf(pieces, drawn) <= this.inFullCap && need.likely * nodeShare <= 1;
    }
    mayRead(walk, certain) {
      return !this.tries.unread.has(walk.name) && (this.exactly ? this.exactly.read.has(walk.name) && (this.stages === 1 || !this.exactly.windowOnly.has(walk.name)) : (certain || this.fills) && !this.tries.none && !walk.left && !this.tries.tooLarge.has(walk.name) && !this.tries.crowded.has(walk.name));
    }
    // the walks this try reads in full, each as far as it reads it, and `more`
    // read whole with them
    readingWith(more = []) {
      return JSON.stringify([
        ...[...this.walks.values()].filter((walk) => walk.read).map((walk) => walk.left ? `${walk.name} in part` : walk.name),
        ...more
      ].sort());
    }
    // Lowers the fill so a walk asked for, `over` the limits by what it lacks,
    // fits where the fill taken at earlier stages can make the room
    refill(over) {
      const lacking2 = [
        { lack: over.likely, held: this.filled.likely },
        { lack: over.read, held: this.filled.read },
        { lack: over.bytes, held: this.filled.bytes }
      ].filter(({ lack }) => lack > 0);
      const filled = this.filled.likely > 0 || this.filled.read > 0 || this.filled.bytes > 0;
      if (filled && lacking2.every(({ lack, held }) => held >= lack)) {
        const share = lacking2.reduce((most2, { lack, held }) => Math.max(most2, lack / held), 0);
        const cap = this.filled.likely * (1 - share) * CAP_MARGIN;
        this.tries.fill = Math.min(this.tries.fill, cap > 0 ? cap : -1);
        throw new FillTookRoom();
      }
    }
    /**
     * The walks among `pieces`, those a cut builds at one stage, that it reads
     * in full there. A walk left out at an earlier stage stays out, and a walk
     * asked for that a later stage refuses for room the fill took earlier
     * throws FillTookRoom.
     */
    choose(pieces) {
      var _a;
      const later = this.stages > 0;
      this.stages++;
      const stage = /* @__PURE__ */ new Map();
      for (const piece of pieces) {
        const walk = this.walk(piece.name);
        const held = (_a = stage.get(walk)) !== null && _a !== void 0 ? _a : [];
        stage.set(walk, held);
        held.push(piece);
      }
      const candidates = [...stage].map(([walk, held]) => ({ walk, held, steps: stepsOf(held) })).sort((a, b) => Number(a.walk.rank < 0) - Number(b.walk.rank < 0) || a.walk.rank - b.walk.rank || a.steps - b.steps || a.walk.order - b.walk.order);
      const reading = /* @__PURE__ */ new Set();
      for (const { walk, held, steps: steps2 } of candidates) {
        const certain = walk.rank >= 0;
        const eligible = this.mayRead(walk, certain) && held.every((piece) => piece.detail !== void 0);
        const limits = this.exactly ? UNLIMITED : certain ? this.certain : this.fill;
        if (eligible && (Number.isFinite(limits.steps) || Number.isFinite(limits.bytes))) {
          this.held();
        }
        const units = [
          ...new Set(held.flatMap((piece) => {
            var _a2;
            return (_a2 = piece.detail) !== null && _a2 !== void 0 ? _a2 : [];
          }))
        ].filter((unit) => !this.units.has(unit));
        const more = {
          likely: held.reduce((sum, piece) => sum + piece.steps * (piece.tile ? shareOf(piece.tile, this.drawn) : 1), 0),
          read: steps2,
          bytes: units.reduce((sum, unit) => sum + unit.length, 0)
        };
        const over = {
          likely: Math.max(this.used.likely + more.likely - limits.steps, this.inFull + more.likely - this.inFullCap),
          read: this.used.read + more.read - limits.steps * this.readPerKept,
          bytes: this.used.bytes + more.bytes - limits.bytes
        };
        const fits = over.likely <= 0 && over.read <= 0 && over.bytes <= 0;
        const fitsCap = certain ? this.named.length === 0 || this.named.includes(walk) || this.namedLikely + more.likely <= this.tries.named : this.filled.likely + more.likely <= this.tries.fill;
        if (eligible && certain && !fits && later && !this.exactly) {
          this.refill(over);
        }
        const taken = eligible && fits && fitsCap;
        for (const piece of held) {
          walk.pieces.push(piece);
        }
        walk.left || (walk.left = !taken);
        if (taken) {
          walk.read = true;
          walk.likely += more.likely;
          this.inFull += more.likely;
          if (certain && !this.named.includes(walk)) {
            this.named.push(walk);
          }
          const uses = certain ? [this.used] : [this.used, this.filled];
          for (const use of uses) {
            use.likely += more.likely;
            use.read += more.read;
            use.bytes += more.bytes;
          }
          for (const unit of units) {
            this.units.add(unit);
          }
          reading.add(walk.name);
        }
      }
      return reading;
    }
    // the walks this try reads in full
    get reading() {
      return new Set([...this.walks.values()].filter((walk) => walk.read).map((walk) => walk.name));
    }
    get namedLikely() {
      return this.named.reduce((sum, walk) => sum + walk.likely, 0);
    }
    /**
     * The read kept `nodes` against `nodeLimit`: the share of that limit each
     * step it was likely to keep took, so the walks it calls loadable keep to
     * the limit as the walks it read did
     */
    keptNodes(nodes, nodeLimit) {
      if (Number.isFinite(nodeLimit)) {
        const likely = this.baseLikely(this.drawn) + this.namedLikely + this.filled.likely;
        if (likely > 0) {
          this.tries.nodeShare = Math.max(this.tries.nodeShare, nodes / nodeLimit / likely);
        }
      }
    }
    /**
     * The read kept `counted` nodes against `limits`, those on a cut that
     * reads walks in full
     */
    kept(counted2, limits) {
      this.final = { counted: counted2, limits };
      for (const count2 of COUNTS) {
        this.keptNodes(counted2[count2], limits[count2]);
      }
    }
    /**
     * Sets what the next try reads after this one proved too large once it had
     * read the walks chosen. The fill yields first: `fill` drops to the room
     * left beside the walks asked for, the lesser of what the steps the walks
     * read in full kept leave and the likely steps scaled by how far over the
     * cut was, or by how much of them it had decoded, for its first tries, and
     * half of it after, or none where lowering it beside walks asked for kept no fewer
     * steps. A lone walk of the fill, beside walks asked for that fit the room,
     * is too large, with `fill` kept, so the next of its size can take its
     * place. With no fill, `named` drops to the room for the walks asked for
     * after the first, or the first, read alone, is too large, and the fill
     * goes back to what it was before them. A lone walk of the fill with no
     * walk asked for beside it is too large, as the first asked for is.
     */
    overflowed({ over, kept, inFull, limit, decoded, nodes, nodeLimit, placed: placed2, counted: counted2 }) {
      for (const [name2, places] of placed2 !== null && placed2 !== void 0 ? placed2 : []) {
        const walk = this.walks.get(name2);
        if ((walk === null || walk === void 0 ? void 0 : walk.read) !== true) {
          this.tries.hollow.set(name2, places);
        } else if (this.readWhole(walk)) {
          this.tries.inFull.set(name2, places);
        }
      }
      for (const name2 of this.reading) {
        this.tries.gaveWay.add(name2);
      }
      if (counted2) {
        this.tries.counted.push({ reading: this.readingWith(), counted: counted2 });
      }
      const base = this.baseLikely(this.drawn);
      const named = this.namedLikely;
      const total = named + this.filled.likely;
      if (nodes !== void 0 && nodeLimit !== void 0) {
        this.keptNodes(nodes, nodeLimit);
      }
      const measured = kept !== void 0 && inFull !== void 0 && limit !== void 0 && inFull > 0 ? total * (limit * CAP_MARGIN - (kept - inFull)) / inFull : Infinity;
      const room = Math.min(measured, over !== void 0 && over > 1 ? (base + total) * CAP_MARGIN / over - base : decoded === void 0 ? total / 2 : total * decoded * DECODED_MARGIN);
      const capped = this.tries.scaled < SCALED_TRIES ? room : Math.min(room, total / 2);
      const filling = [...this.walks.values()].filter((walk) => walk.read && walk.rank < 0);
      this.tries.kept = Math.max(this.tries.kept, kept === void 0 ? 1 : kept / (base + total));
      const [sole, second] = filling;
      if (sole && second === void 0 && this.named.length === 0) {
        this.tries.tooLarge.add(sole.name);
      } else if (sole && second === void 0 && capped > named) {
        this.tries.crowded.add(sole.name);
      } else if (sole) {
        const stalled = this.named.length > 0 && kept !== void 0 && this.tries.lowered !== void 0 && kept >= this.tries.lowered;
        const fill = capped - named;
        const lower = fill < this.filled.likely ? fill : this.filled.likely / 2;
        this.tries.fill = lower > 0 && !stalled ? lower : -1;
        this.tries.lowered = kept;
        this.tries.scaled++;
      } else {
        const [first, next] = this.named;
        if (first && next === void 0) {
          this.tries.tooLarge.add(first.name);
        } else {
          this.tries.named = room < named ? room : named / 2;
        }
        this.tries.fill = Infinity;
        this.tries.crowded.clear();
        this.tries.lowered = void 0;
        this.tries.scaled = 0;
      }
    }
    readWhole(walk) {
      return walk.read && !walk.left;
    }
    requestedAs(name2) {
      const rank = this.exactly === void 0 ? this.rankOf(name2) : -1;
      return rank < 0 ? void 0 : typeof this.asked === "object" ? this.asked[rank] : panSNHaplotypeOrSample(name2);
    }
    // whether the estimate has the walks of `haplotype` fit beside the walks
    // asked for that the read took: none was asked for and missed, left for
    // room, or read by a try too large and then left beside a walk asked for,
    // and their stated steps keep to the budgets and, by the read's share for
    // each step, to its node limits
    loadable(haplotype, missed) {
      const walks = [...this.walks.values()].filter((walk) => panSNHaplotypeOrSample(walk.name) === haplotype);
      const pieces = walks.flatMap((walk) => walk.pieces);
      const together = [
        ...this.named.filter((walk) => this.readWhole(walk) && !walks.includes(walk)).flatMap((walk) => walk.pieces),
        ...pieces
      ];
      const need = () => this.need(together, this.drawn);
      const besideNamed = this.named.some((walk) => this.readWhole(walk));
      return walks.every((walk) => !missed.has(walk.name) && !this.tries.crowded.has(walk.name) && !(besideNamed && this.tries.gaveWay.has(walk.name))) && pieces.length > 0 && pieces.every((piece) => piece.detail !== void 0) && (!this.bounded || this.within(need(), need().likely * this.tries.kept) && this.withinOwn(together, need(), this.drawn));
    }
    // whether a cut that names `walk` alone leaves it hollow before it reads
    // it: it has a piece with no detail unit, or its stated steps, read alone,
    // are over a budget
    refusedAlone(walk) {
      return walk.pieces.length === 0 || walk.pieces.some((piece) => piece.detail === void 0) || this.bounded && !(this.within(this.need(walk.pieces, this.drawn)) && this.likelyOf(walk.pieces, this.drawn) <= this.inFullCap);
    }
    // The most of a node limit `walk` read alone is known to take, over 1
    // where it is over the limit: by how many more nodes than this read a try
    // counted that read the walk beside the walks this read took, since a walk
    // adds no fewer nodes alone than beside others
    aloneNodes(walk) {
      var _a;
      const { final } = this;
      const reading = this.readingWith([walk.name]);
      const base = final && this.reading.size === 0 ? final.counted : (_a = this.tries.hollowCounted) !== null && _a !== void 0 ? _a : NO_NODES;
      return final === void 0 || walk.read ? 0 : this.tries.counted.filter((tried) => tried.reading === reading).flatMap((tried) => COUNTS.map((count2) => (base[count2] + tried.counted[count2] - final.counted[count2]) / final.limits[count2])).reduce((most2, share) => Math.max(most2, share), 0);
    }
    // the share of a node limit each likely step of `walks` read alone takes,
    // the read's or what is known of a walk where that is more
    nodeShareOf(walks) {
      return walks.reduce((most2, walk) => {
        const { likely } = this.need(walk.pieces, this.drawn);
        const alone = this.aloneNodes(walk);
        return alone > 0 && likely > 0 ? Math.max(most2, alone / likely) : most2;
      }, this.tries.nodeShare);
    }
    // whether the steps a try kept of `walk` in full, with those this read or
    // a try kept of every walk it left hollow, are over the step budget
    overStepBudget(walk, kept) {
      var _a;
      const own = this.tries.inFull.get(walk.name);
      const hollow = new Map(this.tries.hollow);
      for (const [name2, places] of own ? kept() : []) {
        if (((_a = this.walks.get(name2)) === null || _a === void 0 ? void 0 : _a.read) !== true) {
          hollow.set(name2, places);
        }
      }
      hollow.delete(walk.name);
      return own !== void 0 && [...hollow.values()].reduce((sum, places) => sum + totalOf(places), totalOf(own)) > this.certain.steps;
    }
    // Where the steps lie that a cut reading no walk in full keeps of each
    // walk, and of all of them: as this cut or a try too large kept it
    // hollow, or else as a try kept it in full less the steps its abridged
    // pieces state
    hollowPlaced(kept) {
      var _a;
      var _b;
      const each = new Map(this.tries.hollow);
      const inFull = new Map(this.tries.inFull);
      for (const [name2, places] of kept !== null && kept !== void 0 ? kept : []) {
        const walk = this.walks.get(name2);
        (walk && this.readWhole(walk) ? inFull : each).set(name2, places);
      }
      for (const [name2, places] of inFull) {
        if (!each.has(name2)) {
          const total = totalOf(places);
          const stated2 = stepsOf((_b = (_a = this.walks.get(name2)) === null || _a === void 0 ? void 0 : _a.pieces) !== null && _b !== void 0 ? _b : []);
          const hollow = emptyBins();
          addInto(hollow, places, total > 0 ? Math.max(0, 1 - stated2 / total) : 0);
          each.set(name2, hollow);
        }
      }
      const all = emptyBins();
      for (const places of each.values()) {
        addInto(all, places);
      }
      return { each, all };
    }
    // Where the steps lie that a cut reading `missed` in full and no other walk
    // would keep: those a try too large kept of each missed walk, and those of
    // every other walk hollow. Undefined where a missed walk was read in full
    // by no try that built its cut
    placedAlone(missed, hollow) {
      const own = missed.flatMap((walk) => {
        var _a;
        return (_a = this.tries.inFull.get(walk.name)) !== null && _a !== void 0 ? _a : [];
      });
      const alone = emptyBins();
      addInto(alone, hollow.all);
      for (const walk of missed) {
        const places = hollow.each.get(walk.name);
        if (places) {
          addInto(alone, places, -1);
        }
      }
      for (const places of own) {
        addInto(alone, places);
      }
      return missed.length > 0 && own.length === missed.length ? alone : void 0;
    }
    // How wide a region about the window's middle, as a viewer zooms, would
    // read the walks missed for their size, those alone with what every cut
    // keeps: by where a try too large kept their steps, or else from what
    // their pieces state counted as many times over as a try too large kept;
    // a region below MIN_REGION_BP does not help
    advice(window, context, missed, hollow) {
      const pieces = missed.flatMap((walk) => walk.pieces);
      const middle = (window.start + window.end) / 2;
      const placed2 = this.placedAlone(missed, hollow);
      const nodeShare = this.nodeShareOf(missed);
      const fitsAt = (bp) => {
        const drawn = drawnOver({ start: middle - bp / 2, end: middle + bp / 2 }, context);
        const need = this.need(pieces, drawn);
        const likely = placed2 ? placedWithin(placed2, this.drawn, drawn) / CAP_MARGIN : need.likely * this.tries.kept;
        return this.within(need, likely) && this.withinOwn(pieces, need, drawn, nodeShare);
      };
      const windowBp = window.end - window.start;
      const search = () => {
        let fits = 1;
        let over = windowBp;
        while (over - fits > 1) {
          const mid = Math.floor((fits + over) / 2);
          if (fitsAt(mid)) {
            fits = mid;
          } else {
            over = mid;
          }
        }
        return fits;
      };
      const fitsBp = !this.bounded || fitsAt(windowBp) ? windowBp : fitsAt(1) ? search() : 1;
      return {
        fitsBp,
        zoomHelps: fitsBp < windowBp && fitsBp >= MIN_REGION_BP
      };
    }
    /**
     * What a read did with its abridged walks: `hollow` its walks with a
     * stretch not read and the bp of it, `names` every walk in the read but
     * the reference's, and `kept` where the steps the read kept of each walk
     * lie, where it built a cut.
     */
    result(hollow, names, region, kept) {
      const window = { start: region.start, end: region.end };
      let held;
      let keptPlaces;
      const keptOnce = () => {
        var _a;
        keptPlaces !== null && keptPlaces !== void 0 ? keptPlaces : keptPlaces = (_a = kept === null || kept === void 0 ? void 0 : kept()) !== null && _a !== void 0 ? _a : /* @__PURE__ */ new Map();
        return keptPlaces;
      };
      const placed2 = () => {
        held !== null && held !== void 0 ? held : held = this.hollowPlaced(keptOnce());
        return held;
      };
      const read = [...this.walks.values()].filter((walk) => walk.read);
      const every = [...new Set(names)];
      const unmatched = this.exactly === void 0 && typeof this.asked === "object" ? [...new Set(this.asked)].filter((prefix) => !panSNMatchesPrefix(region.refName, prefix) && !every.some((name2) => panSNMatchesPrefix(name2, prefix))) : [];
      const hollowNames = new Set(hollow.map((walk) => walk.name));
      const missed = new Set(hollow.map((walk) => walk.name).filter((name2) => this.requestedAs(name2) !== void 0));
      const loadable = new Map(haplotypesOf(hollowNames).map((haplotype) => [
        haplotype,
        this.loadable(haplotype, missed)
      ]));
      const alone = (name2) => {
        const walk = this.walks.get(name2);
        return walk ? [walk] : [];
      };
      const others2 = !this.tries.none && read.some((walk) => this.readWhole(walk));
      const knownTooLarge = (name2) => {
        const walk = this.walks.get(name2);
        return this.tries.noneFit || this.tries.tooLarge.has(name2) || walk === void 0 || this.refusedAlone(walk) || this.aloneNodes(walk) > 1 || this.overStepBudget(walk, keptOnce);
      };
      const statusOf2 = (name2) => this.tries.unread.has(name2) ? "failed" : knownTooLarge(name2) ? "tooLarge" : loadable.get(panSNHaplotypeOrSample(name2)) === true ? "loadable" : others2 ? "crowded" : missed.has(name2) ? "tooLarge" : "loadable";
      const walkOf = (name2, bp, status, fragmentBp = 0) => {
        const requestedAs = this.requestedAs(name2);
        return {
          name: name2,
          haplotype: panSNHaplotypeOrSample(name2),
          bp,
          fragmentBp,
          status,
          ...requestedAs === void 0 ? {} : { requestedAs },
          ...status === "failed" ? { error: this.tries.unread.get(name2) } : {},
          ...status === "tooLarge" ? {
            advice: this.advice(window, region.context, alone(name2), placed2())
          } : {}
        };
      };
      const tooLarge = [...missed].flatMap((name2) => {
        const walk = this.walks.get(name2);
        return walk && statusOf2(name2) === "tooLarge" ? [walk] : [];
      });
      return {
        walks: [
          ...hollow.map((walk) => walkOf(walk.name, walk.bp, statusOf2(walk.name), walk.fragmentBp)),
          ...[...this.walks.values()].filter((walk) => this.readWhole(walk) && !hollowNames.has(walk.name)).map((walk) => walkOf(walk.name, 0, "full")),
          ...[...this.tries.unread.keys()].filter((name2) => !hollowNames.has(name2)).map((name2) => walkOf(name2, 0, "failed"))
        ],
        haplotypes: haplotypesOf(every).length,
        requested: this.exactly !== void 0 || typeof this.asked === "string" ? this.asked === "all" && this.exactly === void 0 ? "all" : [] : this.asked,
        unmatched,
        ...[...missed].some((name2) => statusOf2(name2) === "tooLarge") ? { advice: this.advice(window, region.context, tooLarge, placed2()) } : {},
        region,
        replay: {
          read: read.map((walk) => walk.name),
          windowOnly: read.filter((walk) => walk.left).map((walk) => walk.name)
        }
      };
    }
  };

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/lineRuns.js
  var EDGE = END_KINDS.indexOf("edge");
  var NOWHERE = END_KINDS.indexOf("nowhere");
  var kindOf = (kind) => END_KINDS.indexOf(kind);
  var FLOATS = [
    "starts",
    "bp",
    "offBefore",
    "hapStarts",
    "addedBp",
    "skippedBp"
  ];
  var Stretches = class {
    constructor() {
      this.n = 0;
      this.size = 1024;
      this.starts = new Float64Array(this.size);
      this.bp = new Float64Array(this.size);
      this.offBefore = new Float64Array(this.size);
      this.hapStarts = new Float64Array(this.size);
      this.addedBp = new Float64Array(this.size);
      this.skippedBp = new Float64Array(this.size);
      this.against = new Uint8Array(this.size);
    }
    // a row's number, its columns 0
    push() {
      if (this.n === this.size) {
        this.resize(this.size * 2);
      }
      return this.n++;
    }
    resize(size) {
      for (const key of FLOATS) {
        const next2 = new Float64Array(size);
        next2.set(this[key].subarray(0, this.n));
        this[key] = next2;
      }
      const next = new Uint8Array(size);
      next.set(this.against.subarray(0, this.n));
      this.against = next;
      this.size = size;
    }
    columns() {
      this.resize(this.n);
      const { starts, bp, against, offBefore, hapStarts } = this;
      const { addedBp, skippedBp } = this;
      const loaded = new Uint8Array(this.n).fill(1);
      return {
        stretches: { starts, bp, against, offBefore, loaded, hapStarts },
        foldedBp: { addedBp, skippedBp }
      };
    }
  };
  var Ends = class {
    constructor() {
      this.kinds = [];
      this.pos = [];
      this.reversed = [];
      this.ownBp = [];
      this.missingBp = [];
      this.nBp = [];
    }
    push(kind, own, far) {
      this.kinds.push(kind);
      this.pos.push(far ? far.pos : Number.NaN);
      this.reversed.push(far ? far.against : 0);
      this.ownBp.push(own);
      this.missingBp.push(far ? far.missing : 0);
      this.nBp.push(far ? far.n : 0);
    }
    columns() {
      return {
        kinds: Uint8Array.from(this.kinds),
        pos: Float64Array.from(this.pos),
        reversed: Uint8Array.from(this.reversed),
        ownBp: Float64Array.from(this.ownBp),
        missingBp: Float64Array.from(this.missingBp),
        nBp: Float64Array.from(this.nBp)
      };
    }
  };
  function countBelow(sorted, value, orAt) {
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (sorted[mid] < value || orAt && sorted[mid] === value) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return lo;
  }
  var ascending = (a, b) => a - b;
  var noPlaces = () => ({ at: [], run: [] });
  function inOrder({ at: at2, run }) {
    const order = [...at2.keys()].sort((a, b) => at2[a] - at2[b]);
    return { at: order.map((i) => at2[i]), run: order.map((i) => run[i]) };
  }
  var WalkEndsOfRuns = class {
    constructor() {
      this.count = 0;
      this.marks = [];
      this.starts = [noPlaces(), noPlaces()];
      this.ends = [noPlaces(), noPlaces()];
    }
    add(strand3, start, end) {
      const run = this.count++;
      for (const [places, pos] of [
        [this.starts[strand3], start],
        [this.ends[strand3], end]
      ]) {
        this.marks.push(pos);
        places.at.push(pos);
        places.run.push(run);
      }
    }
    sorted() {
      this.marks.sort(ascending);
      for (const strand3 of [0, 1]) {
        this.starts[strand3] = inOrder(this.starts[strand3]);
        this.ends[strand3] = inOrder(this.ends[strand3]);
      }
      return this;
    }
  };
  var Followed = class {
    constructor(sequence) {
      this.n = 0;
      this.drawn = 0;
      this.first = [];
      this.lo = [];
      this.hi = [];
      this.against = [];
      this.own = [];
      this.by = [];
      this.hap = [];
      this.added = [];
      this.skipped = [];
      this.sequence = sequence;
    }
    add(from, to, against, own, by) {
      const k = this.n++;
      this.lo[k] = against === 1 ? to : from;
      this.hi[k] = against === 1 ? from : to;
      this.against[k] = against;
      this.own[k] = own;
      this.by[k] = by;
      this.added[k] = 0;
      this.skipped[k] = 0;
    }
    // the bp of the reference from `from` to `to`, below 0 where `to` is before it
    read(from, to) {
      const bp = this.sequence.holes.between(from, to);
      return to - from - (to < from ? -bp : bp);
    }
    follow(lines, r) {
      const { leave, rejoin, own, strands } = this.sequence.changes;
      const { taken, takenAt, foldedAt, foldedIn: foldedIn2 } = lines;
      const last = takenAt[r + 1];
      this.n = 0;
      let pos = lines.enter[r];
      let against = lines.against[r];
      let before = lines.lead[r];
      let by = -1;
      for (let t = takenAt[r]; t < last; t++) {
        const turned2 = (taken[t] & 1) === 1;
        const c = taken[t] >>> 1;
        this.add(pos, turned2 ? rejoin[c] : leave[c], against, before, by);
        pos = turned2 ? leave[c] : rejoin[c];
        against = turned2 ? 1 - (strands[c] & 1) : strands[c] >> 1;
        before = own[c];
        by = c;
      }
      this.add(pos, lines.exit[r], against, before, by);
      for (let f = foldedAt[r]; f < foldedAt[r + 1]; f++) {
        const k = foldedIn2[f];
        this.added[k] = lines.foldedAdded[f];
        this.skipped[k] = lines.foldedSkipped[f];
      }
      let hap = lines.start[r];
      for (let k = 0; k < this.n; k++) {
        hap += this.own[k];
        this.hap[k] = hap;
        hap += this.read(this.lo[k], this.hi[k]) + this.added[k] - this.skipped[k];
      }
      for (let k = 0; k <= this.n; k++) {
        this.first[k] = k;
      }
      this.drawn = this.n;
    }
    // Whether stretch k reads on the way the one before it does, from where that
    // ends or further on
    readsOn(k) {
      return this.against[k] === this.against[k - 1] && (this.against[k] === 1 ? this.read(this.hi[k], this.lo[k - 1]) >= 0 : this.read(this.hi[k - 1], this.lo[k]) >= 0);
    }
    // the reference that the change before stretch k of a run skips
    skips(k) {
      return this.against[k] === 1 ? [this.hi[k], this.lo[k - 1]] : [this.hi[k - 1], this.lo[k]];
    }
    // The first stretch of each of the line's runs, and one past the last's end
    runStarts() {
      const runAt = [0];
      for (let k = 1; k < this.n; k++) {
        if (!this.readsOn(k)) {
          runAt.push(k);
        }
      }
      runAt.push(this.n);
      return runAt;
    }
    // Puts where the line's runs start and end in `walk`
    addRuns(walk) {
      const { lo, hi, against } = this;
      const runAt = this.runStarts();
      for (let run = 0; run + 1 < runAt.length; run++) {
        const from = runAt[run];
        const to = runAt[run + 1] - 1;
        const [low, high] = against[from] === 1 ? [to, from] : [from, to];
        walk.add(against[from], this.read(0, lo[low]), this.read(0, hi[high]));
      }
    }
    /**
     * Folds away what a fold at `threshold` has no use for, by the rule the file's
     * writer keeps changes by at its floor ("What is folded away" in the format's
     * page). That rule asks of a group of changes how much it adds and skips, and
     * where the runs lie of the walk the line is in, which no folding moves. So doing
     * it again at more bp leaves what doing it once would. A group not wholly on
     * `window`, or near its edge, stays, for the window cuts it. The line's first run is
     * number `base` of `walk`.
     */
    fold(threshold, window, { marks, starts, ends }, base) {
      const { apart: apart2 } = this.sequence.header;
      const { n, lo, hi, against, own } = this;
      const flat = (pos) => this.read(0, pos);
      const runAt = this.runStarts();
      const cutIn = (k, run, earlier) => {
        const strand3 = against[k];
        const places = (strand3 === 1 === earlier ? starts : ends)[strand3];
        const [low, high] = [flat(lo[k]), flat(hi[k])];
        const withHigh = strand3 === 0 === earlier;
        const isEnd = k === (earlier ? runAt[run + 1] - 1 : runAt[run]);
        const from = countBelow(places.at, low, withHigh || isEnd);
        const to = countBelow(places.at, high, withHigh && !isEnd);
        for (let i = from; i < to; i++) {
          const other = places.run[i] - base;
          if (earlier ? other < run : other > run) {
            return true;
          }
        }
        return false;
      };
      const foldable = (first, next, run) => {
        let adds = 0;
        let skips = 0;
        let from = Infinity;
        let to = -Infinity;
        for (let k = first; k < next; k++) {
          const [a, b] = this.skips(k);
          adds += own[k];
          skips += this.read(a, b);
          from = Math.min(from, a);
          to = Math.max(to, b);
        }
        if (adds >= threshold || skips >= threshold || from < window.start + apart2 || to > window.end - apart2) {
          return false;
        }
        const [left, right] = [flat(from), flat(to)];
        const near3 = marks[countBelow(marks, left - apart2, true)];
        const strand3 = against[first];
        return !(near3 !== void 0 && near3 < right + apart2) && // the run it is in starts below it and stops above it, and so does one
        // that reads that reference again
        countBelow(starts[strand3].at, right, false) - countBelow(ends[strand3].at, left, true) === 1 && // a fold cuts a run back to where an earlier one stopped, or where a
        // later one begins, and what is folded away in the stretch it cuts can't
        // be told apart
        !cutIn(next - 1, run, true) && !cutIn(first - 1, run, false);
      };
      this.drawn = 0;
      for (let run = 0; run + 1 < runAt.length; run++) {
        const end = runAt[run + 1];
        let first = runAt[run] + 1;
        this.first[this.drawn++] = first - 1;
        for (let k = first; k < end; k++) {
          if (k + 1 === end || this.read(lo[k], hi[k]) >= apart2) {
            for (const stays = !foldable(first, k + 1, run); first <= k; first++) {
              if (stays) {
                this.first[this.drawn++] = first;
              }
            }
          }
        }
      }
      this.first[this.drawn] = n;
    }
    /**
     * The part of stretch k over [from, to): its share by length of the bp the file
     * folded away in the stretch, and where on the contig it starts and ends. That
     * is exact at an end the stretch has too
     */
    part(k, from, to) {
      const [lo, hi] = [this.lo[k], this.hi[k]];
      const [allAdded, allSkipped, hap] = [
        this.added[k],
        this.skipped[k],
        this.hap[k]
      ];
      const bp = this.read(from, to);
      if (from === lo && to === hi) {
        return {
          added: allAdded,
          skipped: allSkipped,
          start: hap,
          end: hap + bp + allAdded - allSkipped
        };
      }
      const whole = this.read(lo, hi);
      const before = this.against[k] === 1 ? this.read(to, hi) : this.read(lo, from);
      const share = (all, at2) => Math.floor(all * at2 / whole);
      const shareOf3 = (all) => share(all, before + bp) - share(all, before);
      const added = shareOf3(allAdded);
      const skipped = Math.min(bp - 1, shareOf3(allSkipped));
      const start = before + bp === whole ? hap + before + allAdded - allSkipped - added + skipped : hap + before + share(allAdded, before) - share(allSkipped, before);
      return { added, skipped, start, end: start + bp + added - skipped };
    }
  };
  function lineRuns(sequence, { start, end, context, contained, threshold }) {
    var _a, _b;
    var _c, _d;
    const { refName, holes, changes, header, keep } = sequence;
    const window = {
      start: Math.max(0, start - context),
      end: Math.min(sequence.length, end + context)
    };
    const segments = betweenHoles(holes, window.start, window.end, sequence.length);
    const drawn = {
      refName,
      start: (_c = (_a = segments[0]) === null || _a === void 0 ? void 0 : _a.start) !== null && _c !== void 0 ? _c : Number.NaN,
      end: (_d = (_b = segments.at(-1)) === null || _b === void 0 ? void 0 : _b.end) !== null && _d !== void 0 ? _d : Number.NaN
    };
    const names = [];
    const starts = [];
    const ends = [];
    const trimmedBefore = [];
    const trimmedAfter = [];
    const offsets = [0];
    const leadBp = [];
    const tailBp = [];
    const before = new Ends();
    const after = new Ends();
    const out = new Stretches();
    const departing = new Departing(sequence, window);
    const bounding = new Uint8Array(changes.leave.length);
    const places = [];
    const line = new Followed(sequence);
    let hapEnd = 0;
    const pushStretch = ([head, foot], [from, to], own) => {
      const row = out.push();
      out.starts[row] = from;
      out.bp[row] = line.read(from, to);
      out.against[row] = line.against[head];
      out.offBefore[row] = own;
      for (let k = head; k <= foot; k++) {
        const part = line.part(k, Math.max(line.lo[k], from), Math.min(line.hi[k], to));
        out.addedBp[row] += part.added;
        out.skippedBp[row] += part.skipped;
        if (k > head) {
          const [left, right] = line.skips(k);
          out.addedBp[row] += line.own[k];
          out.skippedBp[row] += line.read(left, right);
        } else {
          out.hapStarts[row] = part.start;
        }
        hapEnd = part.end;
      }
    };
    const pushEnd = (table, leading, at2, against, readBp2, far) => {
      const pastDrawn = (pos) => against === 1 === leading ? pos >= drawn.end : pos <= drawn.start;
      if (far) {
        const beyond = far.against === against && pastDrawn(far.pos);
        table.push(kindOf(beyond ? "beyond" : "elsewhere"), far.own, far);
      } else if (pastDrawn(at2)) {
        table.push(EDGE, Number.NaN);
      } else {
        table.push(NOWHERE, readBp2);
      }
    };
    for (const segment of segments) {
      const { start: low, end: high, from, to } = segment;
      names.push(refName);
      starts.push(low);
      ends.push(high);
      trimmedBefore.push(low - from);
      trimmedAfter.push(to - high);
      leadBp.push(0);
      tailBp.push(0);
      const row = out.push();
      out.starts[row] = low;
      out.bp[row] = high - low;
      out.hapStarts[row] = low;
      offsets.push(out.n);
      pushEnd(before, true, low, 0, 0, void 0);
      pushEnd(after, false, high, 0, 0, void 0);
    }
    for (const [lines, first, last] of byPath(sequence.lines, keep)) {
      const fragments = names.length;
      const onDrawn = (r) => lines.low[r] < drawn.end && lines.high[r] > drawn.start;
      let walk;
      let bases = [];
      let past = first;
      const joins = (r) => {
        const own = lines.start[r] + lines.lead[r] - (lines.end[r - 1] - lines.tail[r - 1]);
        const against = lines.against[r];
        const further = lines.lastAgainst[r - 1] === against && (against === 1 ? lines.exit[r - 1] > lines.enter[r] : lines.enter[r] > lines.exit[r - 1]);
        return !(lines.n[r] > 0) && own < threshold && !(lines.missing[r] > 0 && further);
      };
      const foldLine = (r) => {
        if (!walk || r >= past) {
          past = r + 1;
          while (past < last && joins(past)) {
            past++;
          }
          walk = new WalkEndsOfRuns();
          bases = [];
          for (let other = r; other < past; other++) {
            if (onDrawn(other)) {
              bases[other] = walk.count;
              line.follow(lines, other);
              line.addRuns(walk);
            }
          }
          walk.sorted();
        }
        line.follow(lines, r);
        line.fold(threshold, drawn, walk, bases[r]);
      };
      for (let r = first; r < last; r++) {
        if (!onDrawn(r)) {
          continue;
        }
        if (threshold > header.floor) {
          foldLine(r);
        } else {
          line.follow(lines, r);
        }
        const { n, lo, hi, against, own } = line;
        let m = 0;
        const on2 = (k) => lo[k] < drawn.end && hi[k] > drawn.start;
        const entry2 = (k) => against[k] === 1 ? hi[k] : lo[k];
        const exit2 = (k) => against[k] === 1 ? lo[k] : hi[k];
        const inDrawn = (pos) => pos >= drawn.start && pos <= drawn.end;
        const farBefore = (k) => {
          var _a2;
          return k > 0 ? {
            pos: exit2(k - 1),
            against: against[k - 1],
            own: own[k],
            missing: 0,
            n: 0
          } : (_a2 = brokenFrom(sequence, lines, r, first)) === null || _a2 === void 0 ? void 0 : _a2.leaves;
        };
        const farAfter = (k) => {
          var _a2;
          return k < n - 1 ? {
            pos: entry2(k + 1),
            against: against[k + 1],
            own: own[k + 1],
            missing: 0,
            n: 0
          } : r + 1 < last ? (_a2 = brokenFrom(sequence, lines, r + 1, first)) === null || _a2 === void 0 ? void 0 : _a2.rejoins : void 0;
        };
        const fragment = (from2, to2) => {
          const enters = against[from2] === 1 ? Math.min(hi[from2], drawn.end) : Math.max(lo[from2], drawn.start);
          const leaves = against[to2] === 1 ? Math.max(lo[to2], drawn.start) : Math.min(hi[to2], drawn.end);
          const cutIn = enters !== entry2(from2);
          const cutOut = leaves !== exit2(to2);
          while (line.first[m] < from2) {
            m++;
          }
          for (; m < line.drawn && line.first[m] <= to2; m++) {
            const k = line.first[m];
            const foot = line.first[m + 1] - 1;
            const a = k === from2 ? enters : entry2(k);
            const b = foot === to2 ? leaves : exit2(foot);
            pushStretch([k, foot], [Math.min(a, b), Math.max(a, b)], k === from2 ? 0 : own[k]);
            if (k > 0) {
              bounding[line.by[k]] = 1;
            }
            if (foot < n - 1) {
              bounding[line.by[foot + 1]] = 1;
            }
          }
          places.push(enters, leaves);
          const hapFrom = out.hapStarts[offsets.at(-1)];
          const hapTo = hapEnd;
          const lead = contained && !cutIn ? Math.min(own[from2], context) : 0;
          const tailOwn = to2 < n - 1 ? own[to2 + 1] : lines.tail[r];
          const tail2 = contained && !cutOut ? Math.min(tailOwn, context) : 0;
          names.push(lines.names[r]);
          starts.push(hapFrom - lead);
          ends.push(hapTo + tail2);
          trimmedBefore.push(hapFrom - lead - lines.start[r]);
          trimmedAfter.push(lines.end[r] - hapTo - tail2);
          leadBp.push(lead);
          tailBp.push(tail2);
          offsets.push(out.n);
          pushEnd(before, true, enters, against[from2], hapFrom - lines.start[r], cutIn ? void 0 : farBefore(from2));
          pushEnd(after, false, leaves, against[to2], lines.end[r] - hapTo, cutOut ? void 0 : farAfter(to2));
        };
        let from = -1;
        let to = -1;
        for (let k = 0; k < n; k++) {
          if (on2(k)) {
            if (contained && from >= 0 && !inDrawn(entry2(k))) {
              fragment(from, to);
              from = -1;
            }
            from = from < 0 ? k : from;
            to = k;
            if (contained && !inDrawn(exit2(k))) {
              fragment(from, to);
              from = -1;
            }
          } else if (contained && from >= 0) {
            fragment(from, to);
            from = -1;
          }
        }
        if (from >= 0) {
          fragment(from, to);
        }
      }
      if (names.length === fragments) {
        departing.jumps(lines, first, last, line);
      }
    }
    for (let c = 0; c < bounding.length; c++) {
      if (bounding[c] === 1) {
        places.push(changes.leave[c], changes.rejoin[c]);
      }
    }
    const loaded = new Uint8Array(names.length).fill(1);
    const { stretches, foldedBp } = out.columns();
    return {
      refName,
      floor: header.floor,
      drawn,
      revisited: 0,
      holes: holes.spans.map((hole) => ({ ...hole })),
      reference: referenceNodes2(segments, places),
      walks: {
        names,
        starts: Float64Array.from(starts),
        ends: Float64Array.from(ends),
        trimmedBefore: Float64Array.from(trimmedBefore),
        trimmedAfter: Float64Array.from(trimmedAfter),
        offsets: Int32Array.from(offsets),
        leadBp: Float64Array.from(leadBp),
        leadLoaded: loaded,
        tailBp: Float64Array.from(tailBp),
        tailLoaded: loaded.slice(),
        before: before.columns(),
        after: after.columns()
      },
      stretches,
      foldedAway: {
        kind: "totals",
        threshold,
        apart: header.apart,
        ...foldedBp
      },
      departing: departing.table()
    };
  }
  function betweenHoles({ spans }, from, to, length = to) {
    const segments = [];
    let open = 0;
    for (const hole of [...spans, { start: length, end: length }]) {
      const start = Math.max(open, from);
      const end = Math.min(hole.start, to);
      if (start < end) {
        segments.push({ start, end, from: open, to: hole.start });
      }
      open = hole.end;
    }
    return segments;
  }
  function referenceNodes2(segments, places) {
    const sorted = Float64Array.from(places).sort();
    const names = [];
    const starts = [];
    const lengths = [];
    let at2 = 0;
    for (const { start, end } of segments) {
      let from = start;
      const node = (to) => {
        names.push(`${from}-${to}`);
        starts.push(from);
        lengths.push(to - from);
        from = to;
      };
      while (at2 < sorted.length && sorted[at2] < end) {
        if (sorted[at2] > from) {
          node(sorted[at2]);
        }
        at2++;
      }
      node(end);
    }
    return {
      names,
      starts: Float64Array.from(starts),
      lengths: Int32Array.from(lengths)
    };
  }
  function byPath(haplotypes, keep) {
    const paths = [];
    for (const lines of haplotypes) {
      let first = 0;
      for (let r = 1; r <= lines.names.length; r++) {
        if (lines.names[r] !== lines.names[first]) {
          if (keep === void 0 || keep(lines.names[first])) {
            paths.push([lines, first, r]);
          }
          first = r;
        }
      }
    }
    const nameOf = ([lines, first]) => lines.names[first];
    return paths.sort((a, b) => nameOf(a) < nameOf(b) ? -1 : nameOf(a) > nameOf(b) ? 1 : 0);
  }
  function brokenFrom({ holes }, lines, r, first) {
    if (r === first) {
      return void 0;
    }
    const { start, end, lead, tail: tail2, enter, exit: exit2, against } = lines;
    const hapStart = end[r - 1] - tail2[r - 1];
    const own = start[r] + lead[r] - hapStart;
    const leaveOn = lines.lastAgainst[r - 1];
    const missing = lines.missing[r];
    const n = lines.n[r];
    const goesOn = own === 0 && leaveOn === against[r] && Math.abs(enter[r] - exit2[r - 1]) - holes.between(enter[r], exit2[r - 1]) === 0;
    return goesOn ? void 0 : {
      hapStart,
      leaves: { pos: exit2[r - 1], against: leaveOn, own, missing, n },
      rejoins: { pos: enter[r], against: against[r], own, missing, n }
    };
  }
  var Departing = class {
    constructor(sequence, window) {
      this.rows = [];
      this.sequence = sequence;
      this.window = window;
    }
    add(name2, hapStart, from, to) {
      const { holes } = this.sequence;
      const ends = {
        ownBp: from.own,
        leavePos: from.pos,
        leaveReversed: from.against === 1,
        rejoinPos: to.pos,
        rejoinReversed: to.against === 1
      };
      const [lo, hi] = departureStretch(ends);
      if (lo < this.window.end && hi > this.window.start && !adjacentSteps(ends, (pos) => pos - holes.between(0, pos))) {
        this.rows.push({ name: name2, hapStart, from, to });
      }
    }
    // the jumps over the window of a path's lines `first` to `last`
    jumps(lines, first, last, line) {
      for (let r = first; r < last; r++) {
        if (lines.low[r] - 1 < this.window.end && lines.high[r] + 1 > this.window.start) {
          const name2 = lines.names[r];
          const broken = brokenFrom(this.sequence, lines, r, first);
          if (broken) {
            this.add(name2, broken.hapStart, broken.leaves, broken.rejoins);
          }
          line.follow(lines, r);
          const { lo, hi, against, own, hap } = line;
          for (let k = 1; k < line.n; k++) {
            const none2 = { own: own[k], missing: 0, n: 0 };
            this.add(name2, hap[k] - own[k], {
              pos: against[k - 1] === 1 ? lo[k - 1] : hi[k - 1],
              against: against[k - 1],
              ...none2
            }, {
              pos: against[k] === 1 ? hi[k] : lo[k],
              against: against[k],
              ...none2
            });
          }
        }
      }
    }
    table() {
      const rows = this.rows.toSorted((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0) || a.hapStart - b.hapStart || a.from.pos - b.from.pos);
      return {
        names: rows.map((row) => row.name),
        hapStarts: Float64Array.from(rows, (row) => row.hapStart),
        ownBp: Float64Array.from(rows, (row) => row.from.own),
        missingBp: Float64Array.from(rows, (row) => row.from.missing),
        nBp: Float64Array.from(rows, (row) => row.from.n),
        leavePos: Float64Array.from(rows, (row) => row.from.pos),
        leaveReversed: Uint8Array.from(rows, (row) => row.from.against),
        rejoinPos: Float64Array.from(rows, (row) => row.to.pos),
        rejoinReversed: Uint8Array.from(rows, (row) => row.to.against)
      };
    }
  };

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/lineForms.js
  var ChainOfPath = class {
    constructor(referenceGaps) {
      this.events = [];
      this.jumps = [];
      this.gaps = [];
      this.pos = Number.NaN;
      this.hap = Number.NaN;
      this.referenceGaps = referenceGaps;
    }
    start(pos, reversed) {
      this.on = { kind: "on", lo: pos, hi: pos, reversed };
      this.events.push(this.on);
      this.pos = pos;
    }
    // Reads on to `pos`, with `added` and `skipped` bp left out on the way
    readTo(pos, added = 0, skipped = 0) {
      var _a, _b;
      const { on: on2 } = this;
      if (on2) {
        on2.lo = Math.min(on2.lo, pos);
        on2.hi = Math.max(on2.hi, pos);
        if (added > 0 || skipped > 0) {
          on2.added = ((_a = on2.added) !== null && _a !== void 0 ? _a : 0) + added;
          on2.skipped = ((_b = on2.skipped) !== null && _b !== void 0 ? _b : 0) + skipped;
        }
      }
      this.pos = pos;
    }
    comeTo(pos, reversed, hap) {
      const { on: on2 } = this;
      const bp = hap - this.hap;
      if (on2 && bp > 0) {
        const onward = reversed ? this.pos - pos : pos - this.pos;
        if (on2.reversed === reversed && onward === bp) {
          this.readTo(pos);
        } else {
          this.events.push({ kind: "own", bp, loaded: false });
          this.start(pos, reversed);
        }
      } else if ((on2 === null || on2 === void 0 ? void 0 : on2.reversed) !== reversed) {
        this.start(pos, reversed);
      }
      this.hap = hap;
    }
    // A run of N in the reference that a stretch reads over is a change that the file
    // folded away in it, since no other path steps N. It is a jump over the N here,
    // of which walkDepartures makes no call. What else was folded away is shared
    // among the parts of the stretch by their length
    stretch({ from, to, reversed, hapStart, hapEnd, added, skipped }) {
      this.comeTo(from, reversed, hapStart);
      const inside = this.referenceGaps.filter(([lo, hi]) => lo > Math.min(from, to) && hi < Math.max(from, to));
      const gapBp = inside.reduce((bp, [lo, hi]) => bp + hi - lo, 0);
      const whole = Math.abs(to - from) - gapBp;
      const skippedElse = Math.max(0, skipped - gapBp);
      let read = 0;
      const readPart = (pos) => {
        const before = read;
        read += Math.abs(pos - this.pos);
        const share = (all) => Math.round(all * read / whole) - Math.round(all * before / whole);
        this.readTo(pos, share(added), share(skippedElse));
      };
      for (const [lo, hi] of reversed ? inside.toReversed() : inside) {
        const [near3, far] = reversed ? [hi, lo] : [lo, hi];
        readPart(near3);
        this.events.push({ kind: "own", bp: 0 });
        this.jumps.push({ at: hapStart + Math.abs(near3 - from), lo, hi });
        this.start(far, reversed);
      }
      readPart(to);
      this.hap = hapEnd;
    }
    // Bases for as many others, which the stretch being followed reads on over
    swap(d) {
      this.comeTo(d.leavePos, d.leaveReversed, d.hapStart);
      this.readTo(d.rejoinPos, d.ownBp, d.ownBp);
      this.hap += d.ownBp;
    }
    change(d) {
      var _a;
      this.comeTo(d.leavePos, d.leaveReversed, d.hapStart);
      const gap = lacksContig(d);
      this.events.push({
        kind: "own",
        bp: d.ownBp - ((_a = d.nBp) !== null && _a !== void 0 ? _a : 0),
        at: d.hapStart,
        ...gap ? { loaded: false, gap: true } : {}
      });
      if (gap) {
        this.gaps.push(d.leavePos, d.rejoinPos);
      }
      if (departureKind(d) === "forward") {
        this.jumps.push(jumpOf(d));
      }
      this.start(d.rejoinPos, d.rejoinReversed);
      this.hap += d.ownBp;
    }
  };
  var isSwap = (d) => d.ownBp < STRUCTURAL_BP && !lacksContig(d) && departureKind(d) === "forward" && Math.abs(d.rejoinPos - d.leavePos) === d.ownBp;
  function changeOfBreak(sequence, lines, r, first) {
    const broken = brokenFrom(sequence, lines, r, first);
    return broken && {
      hapStart: broken.hapStart,
      ownBp: broken.leaves.own,
      missingBp: broken.leaves.missing,
      nBp: broken.leaves.n,
      leavePos: broken.leaves.pos,
      leaveReversed: broken.leaves.against === 1,
      rejoinPos: broken.rejoins.pos,
      rejoinReversed: broken.rejoins.against === 1
    };
  }
  function* itemsOf(sequence, line, [lines, first, last], span) {
    const near3 = (r) => r < last && lines.low[r] - 1 < span.end && lines.high[r] + 1 > span.start;
    for (let r = first; r < last; r++) {
      if (!near3(r) && !near3(r + 1)) {
        yield void 0;
      } else {
        const broken = changeOfBreak(sequence, lines, r, first);
        if (broken) {
          yield { change: broken };
        }
        line.follow(lines, r);
        const { n, lo, hi, own } = line;
        let before;
        for (let k = 0; k < n; k++) {
          const reversed = line.against[k] === 1;
          const { start, end, added, skipped } = line.part(k, lo[k], hi[k]);
          const stretch = {
            from: reversed ? hi[k] : lo[k],
            to: reversed ? lo[k] : hi[k],
            reversed,
            hapStart: start,
            hapEnd: end,
            added,
            skipped
          };
          if (before) {
            yield {
              change: {
                hapStart: before.hapEnd,
                ownBp: own[k],
                missingBp: 0,
                leavePos: before.to,
                leaveReversed: before.reversed,
                rejoinPos: stretch.from,
                rejoinReversed: reversed
              }
            };
          }
          yield { stretch };
          before = stretch;
        }
      }
    }
  }
  function spanOf(item) {
    if ("change" in item) {
      return departureStretch(item.change);
    }
    const { from, to } = item.stretch;
    return from < to ? [from, to] : [to, from];
  }
  function cutAt(stretch, pos, keeps) {
    const { from, to, hapStart, hapEnd, added, skipped } = stretch;
    const share = (pos - from) / (to - from);
    const of = (all) => Math.round(all * share);
    const hap = hapStart + of(hapEnd - hapStart);
    return keeps === "after" ? {
      ...stretch,
      from: pos,
      hapStart: hap,
      added: added - of(added),
      skipped: skipped - of(skipped)
    } : {
      ...stretch,
      to: pos,
      hapEnd: hap,
      added: of(added),
      skipped: of(skipped)
    };
  }
  var within = (pos, { start, end }) => Math.min(end, Math.max(start, pos));
  function* lineChains(sequence, window, { followBp, referenceGaps = [] }) {
    const followed = {
      start: window.start - followBp,
      end: window.end + followBp
    };
    const gapsNear = referenceGaps.filter(([start, end]) => start < followed.end && end > followed.start);
    const line = new Followed(sequence);
    for (const path of byPath(sequence.lines, sequence.keep)) {
      const name2 = path[0].names[path[1]];
      if (!isOnReference(name2, sequence.refName)) {
        const chain2 = new ChainOfPath(gapsNear);
        const add = (item) => {
          if ("stretch" in item) {
            chain2.stretch(item.stretch);
          } else if (isSwap(item.change) && !isOverGap(item.change, gapsNear)) {
            chain2.swap(item.change);
          } else {
            chain2.change(item.change);
          }
        };
        let last;
        let since;
        const lose = () => {
          if (last) {
            chain2.stretch(cutAt(last, within(last.to, window), "before"));
          }
          last = void 0;
          since = void 0;
        };
        for (const item of itemsOf(sequence, line, path, followed)) {
          const [lo, hi] = item ? spanOf(item) : [0, 0];
          if (item && lo < window.end && hi > window.start) {
            if (last) {
              chain2.stretch(last);
            }
            since === null || since === void 0 ? void 0 : since.forEach(add);
            if ("change" in item) {
              last = void 0;
              add(item);
            } else {
              const { stretch } = item;
              last = since ? stretch : cutAt(stretch, within(stretch.from, window), "after");
            }
            since = [];
          } else if (item && lo >= followed.start && hi <= followed.end) {
            since === null || since === void 0 ? void 0 : since.push(item);
          } else {
            lose();
          }
        }
        lose();
        const { events, jumps, gaps } = chain2;
        if (events.length > 0) {
          yield { name: name2, events, jumps, gaps };
        }
      }
    }
  }
  function changesAcross(sequence, window, keeps) {
    const { leave, rejoin, own, strands } = sequence.changes;
    const across = /* @__PURE__ */ new Map();
    const breaks = [];
    const crosses = (a, b) => {
      const [lo, hi] = a < b ? [a, b] : [b, a];
      return lo < window.start && hi >= window.start || lo <= window.end && hi > window.end;
    };
    for (const [lines, first, last] of byPath(sequence.lines, sequence.keep)) {
      if (keeps(lines.names[first])) {
        for (let r = first; r < last; r++) {
          const broken = changeOfBreak(sequence, lines, r, first);
          if (broken && crosses(broken.leavePos, broken.rejoinPos)) {
            breaks.push(broken);
          }
          for (let t = lines.takenAt[r]; t < lines.takenAt[r + 1]; t++) {
            const c = lines.taken[t] >>> 1;
            if (crosses(leave[c], rejoin[c]) && !across.has(c)) {
              across.set(c, {
                hapStart: 0,
                ownBp: own[c],
                missingBp: 0,
                leavePos: leave[c],
                leaveReversed: (strands[c] & 1) === 1,
                rejoinPos: rejoin[c],
                rejoinReversed: strands[c] >> 1 === 1
              });
            }
          }
        }
      }
    }
    return breaks.concat([...across.values()]);
  }
  var isOverGap = ({ leavePos, rejoinPos }, referenceGaps) => overGap(Math.min(leavePos, rejoinPos), Math.max(leavePos, rejoinPos), referenceGaps);

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/refNames.js
  function qualifiedKey(assemblyName, refName) {
    return `${assemblyName}	${refName}`;
  }
  var AmbiguousSequenceError = class extends Error {
    constructor(assemblyName, refName, sequences) {
      super(`${refName} on ${assemblyName} is ${sequences.length} sequences of the file, ${sequences.join(", ")}; name one of them, or its haplotype: ${sequences.map((name2) => panSNHaplotype(name2)).join(", ")}`);
      this.name = "AmbiguousSequenceError";
      this.sequences = sequences;
    }
  };
  var MissingSequenceError = class extends Error {
    constructor(refName, assemblyName, sequences) {
      super(`The walk file has no sequence ${refName} on ${assemblyName}; it holds ${sequences.slice(0, 5).join(", ")}${sequences.length > 5 ? ", \u2026" : ""}`);
      this.name = "MissingSequenceError";
      this.sequences = sequences;
    }
  };
  function refNameLookup(names) {
    const lookup = /* @__PURE__ */ new Map();
    const file = (key, name2) => {
      const held = lookup.get(key);
      if (held === void 0) {
        lookup.set(key, [name2]);
      } else if (!held.includes(name2)) {
        held.push(name2);
      }
    };
    for (const name2 of names) {
      file(name2, name2);
      const sample = panSNSample(name2);
      if (sample !== name2) {
        const contig = panSNContig(name2);
        file(qualifiedKey(sample, contig), name2);
        const haplotype = panSNHaplotype(name2);
        if (haplotype !== void 0) {
          file(qualifiedKey(haplotype, contig), name2);
        }
      }
    }
    return lookup;
  }
  function resolveRefName(lookup, assemblyName, refName) {
    var _a;
    const held = (_a = lookup.get(qualifiedKey(assemblyName, refName))) !== null && _a !== void 0 ? _a : lookup.get(refName);
    if (held !== void 0 && held.length > 1) {
      throw new AmbiguousSequenceError(assemblyName, refName, held);
    }
    return held === null || held === void 0 ? void 0 : held[0];
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/structuralForms.js
  var refOf2 = (d) => d.refEnd - d.refStart;
  var deltaOf = (d) => d.altLength - refOf2(d);
  function joinRun(departures, joinBp) {
    const out = [];
    for (const d of departures) {
      const last = out.at(-1);
      if (last && !last.gap && !d.gap && d.refStart - last.refEnd < joinBp) {
        last.refEnd = Math.max(last.refEnd, d.refEnd);
        last.delta += deltaOf(d);
        last.refBp += refOf2(d);
        last.ownBp += d.altLength;
        last.invertedBp += d.invertedBp;
        last.repeatedBp += d.repeatedBp;
        last.loaded && (last.loaded = d.loaded !== false);
        if (d.copied) {
          last.copied = last.copied ? [
            Math.min(last.copied[0], d.copied[0]),
            Math.max(last.copied[1], d.copied[1])
          ] : d.copied;
        }
      } else {
        out.push({
          refStart: d.refStart,
          refEnd: d.refEnd,
          delta: deltaOf(d),
          refBp: refOf2(d),
          ownBp: d.altLength,
          invertedBp: d.invertedBp,
          repeatedBp: d.repeatedBp,
          ...d.copied ? { copied: d.copied } : {},
          loaded: d.loaded !== false,
          ...d.gap ? { gap: true } : {}
        });
      }
    }
    return out;
  }
  function joinDepartures(departures, joinBp) {
    const structural = departures.filter(isStructural);
    return joinRun(structural.filter((d) => {
      var _a;
      return (_a = d.gap) !== null && _a !== void 0 ? _a : isSmall(d);
    }), joinBp).filter((d) => !d.gap).concat(joinRun(structural.filter((d) => {
      var _a;
      return (_a = d.gap) !== null && _a !== void 0 ? _a : !isSmall(d);
    }), joinBp)).sort((a, b) => a.refStart - b.refStart || a.refEnd - b.refEnd);
  }
  var touchesWindow = (run, window) => run.refStart === run.refEnd ? run.refStart >= window.start && run.refStart <= window.end : run.refEnd > window.start && run.refStart < window.end;
  function reachOf(runs, window) {
    return runs.filter((run) => touchesWindow(run, window)).reduce((span, run) => ({
      start: Math.min(span.start, run.refStart),
      end: Math.max(span.end, run.refEnd)
    }), window);
  }
  function crossedSpan(haplotypes, window, { joinBp = STRUCTURAL_BP, exclude = [], loadedOnly = false } = {}) {
    return reachOf(haplotypes.filter((h) => !exclude.some((prefix) => panSNMatchesPrefix(h.haplotype, prefix))).flatMap((h) => joinDepartures(h.departures.filter((d) => !d.gap && (!loadedOnly || d.loaded !== false)), joinBp)), window);
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/tabixSource.js
  function checkRange(refName, start, end) {
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      throw new Error(`${refName}:${start}-${end} is not a finite range to query the graph's index for`);
    }
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/walkCounts.js
  var COUNT_REASONS = Object.freeze({
    unloaded: 1,
    unattached: 2,
    revisited: 4,
    elsewhere: 8
  });
  function popcount(word) {
    const pairs = word - (word >>> 1 & 1431655765);
    const nibbles = (pairs & 858993459) + (pairs >>> 2 & 858993459);
    return Math.imul(nibbles + (nibbles >>> 4) & 252645135, 16843009) >>> 24;
  }
  var Tally = class {
    constructor(words) {
      this.size = 0;
      this.words = words;
      this.bits = new Uint32Array(256 * words);
      this.passes = new Float64Array(256);
    }
    add() {
      if (this.size === this.passes.length) {
        const bits = new Uint32Array(this.bits.length * 2);
        bits.set(this.bits);
        this.bits = bits;
        const passes = new Float64Array(this.passes.length * 2);
        passes.set(this.passes);
        this.passes = passes;
      }
      return this.size++;
    }
    mark(k, haplotype) {
      const at2 = k * this.words + (haplotype >>> 5);
      this.bits[at2] = this.bits[at2] | 1 << (haplotype & 31);
      this.passes[k] = this.passes[k] + 1;
    }
    count(k) {
      let n = 0;
      for (let w = 0; w < this.words; w++) {
        n += popcount(this.bits[k * this.words + w]);
      }
      return n;
    }
    // whether a haplotype of `set` does not step k
    lacks(k, set) {
      let lacking2 = false;
      for (let w = 0; w < this.words; w++) {
        lacking2 || (lacking2 = (set[w] & ~this.bits[k * this.words + w]) !== 0);
      }
      return lacking2;
    }
  };
  var anyOf = (set) => set.some((word) => word !== 0);
  var lineKey = (name2, fragStart) => `${name2}	${fragStart}`;
  var WalkTally = class {
    // `stepsFiledAtPass`: the file states `revisited:i:0`, of which walk format
    // 8 promises that every step on a reference node is filed at its pass
    constructor(haplotypes, stepsFiledAtPass) {
      this.nodeAt = /* @__PURE__ */ new Map();
      this.nodeIds = [];
      this.refPasses = [];
      this.drawn = [];
      this.linkAt = [];
      this.linkEnds = [];
      this.pieces = /* @__PURE__ */ new Map();
      this.stretches = /* @__PURE__ */ new Map();
      this.names = haplotypes;
      this.stepsFiledAtPass = stepsFiledAtPass;
      this.haplotypeIndex = new Map(haplotypes.map((name2, k) => [name2, k]));
      const words = Math.max(1, Math.ceil(haplotypes.length / 32));
      this.nodes = new Tally(words);
      this.links = new Tally(words);
      this.window = new Uint32Array(words);
      this.unloaded = new Uint32Array(words);
      this.unattached = new Uint32Array(words);
    }
    haplotype(name2) {
      const listed2 = panSNHaplotypeOrSample(name2);
      const k = this.haplotypeIndex.get(listed2);
      if (k === void 0) {
        throw new WalkFormatError(`The walk file has rows of ${name2}, and its header lists no haplotype ${listed2}`);
      }
      return k;
    }
    node(id) {
      let k = this.nodeAt.get(id);
      if (k === void 0) {
        k = this.nodes.add();
        this.nodeAt.set(id, k);
        this.nodeIds.push(id);
        this.refPasses.push(0);
        this.drawn.push(false);
      }
      return k;
    }
    // The link from handle a to handle b, which is the link from b flipped to
    // a flipped, held under whichever way round leaves the smaller end
    link(a, b, nodeA = this.node(idOf(a)), nodeB = this.node(idOf(b))) {
      var _a;
      const endA = 2 * nodeA + (a & 1);
      const endB = 2 * nodeB + (b & 1);
      const forward2 = endA < (endB ^ 1) || endA === (endB ^ 1) && endB <= (endA ^ 1);
      const from = forward2 ? endA : endB ^ 1;
      const to = forward2 ? endB : endA ^ 1;
      const held = (_a = this.linkAt[from]) !== null && _a !== void 0 ? _a : [];
      this.linkAt[from] = held;
      let k = -1;
      for (let i = 0; i < held.length && k < 0; i += 2) {
        k = held[i] === to ? held[i + 1] : -1;
      }
      if (k < 0) {
        k = this.links.add();
        held.push(to, k);
        const [first, second] = canonicalLink(a, b);
        this.linkEnds.push(first, second);
      }
      return k;
    }
    pathLink(r, i) {
      let k = r.links[i];
      if (k < 0) {
        k = this.link(r.path.handles[i], r.path.handles[i + 1], r.nodes[i], r.nodes[i + 1]);
        r.links[i] = k;
      }
      return k;
    }
    routesOf(rows, lengths) {
      var _a, _b;
      const previous = { id: 0 };
      const routes = [];
      const counted2 = [];
      for (const cols of rows) {
        if (cols[3] === "route") {
          const entry2 = (_a = tokens(cols[4], previous, [])[0]) !== null && _a !== void 0 ? _a : NONE;
          const interior = tokens(cols[5], previous, []);
          const exit2 = (_b = tokens(cols[6], previous, [])[0]) !== null && _b !== void 0 ? _b : NONE;
          const n = interior.length;
          const nodes = new Int32Array(n);
          const links = new Int32Array(n - 1 + (entry2 === NONE ? 0 : 1) + (exit2 === NONE ? 0 : 1));
          let at2 = 0;
          let bp = 0;
          let before = entry2;
          let beforeNode = entry2 === NONE ? -1 : this.node(idOf(entry2));
          for (let k = 0; k < n; k++) {
            const h = interior[k];
            const length = lengths.get(idOf(h));
            if (length === void 0) {
              throw new WalkFormatError(`a route steps on node ${idOf(h)}, which its unit's nodes row lacks`);
            }
            bp += length;
            const node = this.node(idOf(h));
            nodes[k] = node;
            if (before !== NONE) {
              links[at2++] = this.link(before, h, beforeNode, node);
            }
            before = h;
            beforeNode = node;
          }
          if (before !== NONE && exit2 !== NONE) {
            links[at2++] = this.link(before, exit2, beforeNode);
          }
          routes.push({ entry: entry2, interior, exit: exit2 });
          counted2.push({ nodes, links, bp });
        }
      }
      return { routes, counted: counted2 };
    }
    walksOf(rows, routes) {
      var _a;
      var _b;
      const walks = [];
      for (const cols of rows) {
        if (cols[3] === "walk") {
          const choices = parseChoices(cols[10]);
          let interior = 0;
          for (let k = 0; k < choices.length; k += 4) {
            interior += (_b = (_a = routes[choices[k]]) === null || _a === void 0 ? void 0 : _a.interior.length) !== null && _b !== void 0 ? _b : 0;
          }
          const [start, startCopy] = parseCopy(cols[9]);
          walks.push({
            name: cols[4],
            fragStart: +cols[5],
            hapOffset: +cols[6],
            piece: +cols[7],
            n: +cols[8],
            interior,
            span: { start: +cols[1], end: +cols[2] },
            start,
            startCopy,
            choices
          });
        }
      }
      return walks;
    }
    lengthsOf(rows, into) {
      for (const cols of rows) {
        if (cols[3] === "nodes") {
          const deltas = numbers(cols[4]);
          const lengths = numbers(cols[5]);
          let id = 0;
          for (let k = 0; k < deltas.length; k++) {
            id = checkedId(id + deltas[k]);
            into.set(id, lengths[k]);
          }
        }
      }
      return into;
    }
    /**
     * A tile's rows, split on tabs, ready to count. A tile of the window
     * states how many times the reference passes each node of its R, which
     * makes a count on that node exact where its pass lies on the drawn
     * stretch and the file states `revisited:i:0`; a tile fetched to attach
     * states nothing of the kind
     */
    tile(rows, tileStart, ofWindow) {
      const path = new RefPath();
      const lengths = /* @__PURE__ */ new Map();
      const references2 = [];
      for (const cols of refRows(rows)) {
        const handles = tokens(cols[9], { id: 0 }, []);
        const nodeLengths = numbers(cols[10]);
        const passes = passCounts(cols, handles.length);
        const from = path.handles.length;
        path.add(handles, nodeLengths, +cols[6]);
        for (let k = 0; k < handles.length; k++) {
          const id = idOf(handles[k]);
          lengths.set(id, nodeLengths[k]);
          const node = this.node(id);
          if (ofWindow) {
            this.refPasses[node] = Math.max(this.refPasses[node], passes[k]);
          }
        }
        references2.push({
          name: cols[4],
          fragStart: +cols[5],
          piece: +cols[7],
          hapOffset: +cols[6],
          from,
          to: path.handles.length
        });
      }
      const r = {
        path,
        nodes: Int32Array.from(path.handles, (h) => this.node(idOf(h))),
        links: new Int32Array(path.handles.length).fill(-1),
        lengths: this.lengthsOf(rows, lengths)
      };
      const { routes, counted: counted2 } = this.routesOf(rows, r.lengths);
      return {
        start: tileStart,
        r,
        references: references2,
        routes,
        counted: counted2,
        walks: this.walksOf(rows, routes),
        abridged: rows.filter((cols) => cols[3] === "abridged").map((cols) => abridgedPiece(cols, tileStart))
      };
    }
    // A detail unit's rows, decoded against its tile's R
    detail(rows, tile) {
      const lengths = this.lengthsOf(rows, new Map(tile.r.lengths));
      const { routes, counted: counted2 } = this.routesOf(rows, lengths);
      return {
        start: tile.start,
        r: tile.r,
        references: [],
        routes,
        counted: counted2,
        walks: this.walksOf(rows, routes),
        abridged: []
      };
    }
    // Marks the nodes of a window tile's R whose pass lies on `drawn`
    placeReference(unit, drawn) {
      var _a;
      const { path, nodes } = unit.r;
      for (let i = 0; i < path.handles.length; i++) {
        const node = nodes[i];
        (_a = this.drawn)[node] || (_a[node] = path.starts[i] < drawn.end && path.end(i) > drawn.start);
      }
    }
    piece(name2, fragStart, piece, ends) {
      var _a;
      const key = lineKey(name2, fragStart);
      const line = (_a = this.pieces.get(key)) !== null && _a !== void 0 ? _a : /* @__PURE__ */ new Map();
      this.pieces.set(key, line);
      line.set(piece, ends);
      this.mark(this.window, ends.haplotype);
    }
    stretch(name2, start, end, loaded) {
      var _a;
      const held = (_a = this.stretches.get(name2)) !== null && _a !== void 0 ? _a : [];
      this.stretches.set(name2, held);
      held.push({ start, end, loaded });
    }
    mark(set, haplotype) {
      set[haplotype >>> 5] = set[haplotype >>> 5] | 1 << (haplotype & 31);
    }
    // The reference's own piece in a window tile, counted on its haplotype
    countReference(unit, { name: name2, fragStart, piece, from, to }) {
      const haplotype = this.haplotype(name2);
      const { r } = unit;
      for (let i = from; i < to; i++) {
        this.nodes.mark(r.nodes[i], haplotype);
        if (i + 1 < to) {
          this.links.mark(this.pathLink(r, i), haplotype);
        }
      }
      this.piece(name2, fragStart, piece, {
        haplotype,
        first: to > from ? r.path.handles[from] : -1,
        last: to > from ? r.path.handles[to - 1] : -1
      });
    }
    /**
     * A walk row's steps as the row decodes them, counted on its haplotype
     * when `counting`, and its bp on its contig either way
     */
    walk(unit, walk, counting) {
      const haplotype = this.haplotype(walk.name);
      const { r, routes, counted: counted2 } = unit;
      const { path } = r;
      let first = -1;
      let last = -1;
      let bp = 0;
      let emitted = 0;
      traverse(path, routes, walk.start, walk.startCopy, walk.choices, walk.n, {
        step: (handle, i) => {
          first = first < 0 ? handle : first;
          last = handle;
          bp += path.before[i + 1] - path.before[i];
          emitted++;
          if (counting) {
            this.nodes.mark(r.nodes[i], haplotype);
          }
        },
        stretch: (from, to, forward2) => {
          last = path.handleAt(to, forward2);
          bp += forward2 ? path.before[to + 1] - path.before[from + 1] : path.before[from] - path.before[to];
          emitted += Math.abs(to - from);
          const low = Math.min(from, to);
          const high = counting ? Math.max(from, to) : low - 1;
          for (let j = low; j <= high; j++) {
            if (j !== from) {
              this.nodes.mark(r.nodes[j], haplotype);
            }
            if (j < high) {
              this.links.mark(this.pathLink(r, j), haplotype);
            }
          }
        },
        route: (index, flip2) => {
          const route = routes[index];
          const { nodes, links, bp: routeBp } = counted2[index];
          const n = route.interior.length;
          first = first < 0 && n > 0 ? interiorAt(route, flip2, 0) : first;
          last = n > 0 ? interiorAt(route, flip2, n - 1) : last;
          bp += routeBp;
          emitted += n;
          if (counting) {
            for (const node of nodes) {
              this.nodes.mark(node, haplotype);
            }
            for (const link of links) {
              this.links.mark(link, haplotype);
            }
          }
          return true;
        }
      });
      if (emitted !== walk.n) {
        throw new WalkFormatError(`a walk row of ${walk.name} decodes to ${emitted} steps, not its ${walk.n}`);
      }
      if (counting) {
        this.piece(walk.name, walk.fragStart, walk.piece, {
          haplotype,
          first,
          last
        });
        this.stretch(walk.name, walk.hapOffset, walk.hapOffset + bp, true);
      }
      return bp;
    }
    /**
     * An abridged piece the call does not load, from its blocks row: its steps
     * on R exactly, counted on its haplotype, and its runs off R as bp, which
     * leave the haplotype's counts off R lower bounds
     */
    blocks(unit, piece, blocks) {
      const haplotype = this.haplotype(piece.name);
      const { r } = unit;
      const { path } = r;
      const { from, to } = blockPositions(piece, blocks, path);
      const count2 = from.length;
      const firstOf = (k) => blocks.against[k] ? path.handleAt(to[k] - 1, false) : path.handleAt(from[k], true);
      const lastOf = (k) => blocks.against[k] ? path.handleAt(from[k], false) : path.handleAt(to[k] - 1, true);
      let offR = blocks.before + blocks.after;
      for (let k = 0; k < count2; k++) {
        for (let i = from[k]; i < to[k]; i++) {
          this.nodes.mark(r.nodes[i], haplotype);
          if (i + 1 < to[k]) {
            this.links.mark(this.pathLink(r, i), haplotype);
          }
        }
        if (k > 0 && blocks.off[k] === 0) {
          this.links.mark(this.link(lastOf(k - 1), firstOf(k)), haplotype);
        }
        offR += blocks.off[k];
      }
      if (offR > 0) {
        this.mark(this.unloaded, haplotype);
      }
      this.piece(piece.name, piece.fragStart, piece.piece, {
        haplotype,
        first: blocks.before > 0 ? -1 : firstOf(0),
        last: blocks.after > 0 ? -1 : lastOf(count2 - 1)
      });
      this.stretch(piece.name, piece.hapOffset, piece.hapOffset + piece.hapBp, offR === 0);
    }
    // An abridged piece the call holds nothing of but its bp, which leaves its
    // haplotype's counts off R lower bounds
    unread(piece) {
      const haplotype = this.haplotype(piece.name);
      this.mark(this.unloaded, haplotype);
      this.piece(piece.name, piece.fragStart, piece.piece, {
        haplotype,
        first: -1,
        last: -1
      });
      this.stretch(piece.name, piece.hapOffset, piece.hapOffset + piece.hapBp, false);
    }
    /**
     * Every departure record over the window: its haplotype is over the
     * window, and one whose own sequence, less what lies between W lines, the
     * counted pieces do not cover leaves that haplotype's counts off R lower
     * bounds
     */
    departures(records) {
      var _a;
      for (const d of records) {
        const haplotype = this.haplotype(d.name);
        this.mark(this.window, haplotype);
        const need = d.ownBp - d.missingBp;
        let loaded = 0;
        let held = 0;
        for (const { start, end, loaded: whole } of (_a = this.stretches.get(d.name)) !== null && _a !== void 0 ? _a : []) {
          const overlap = Math.max(0, Math.min(end, d.hapStart + d.ownBp) - Math.max(start, d.hapStart));
          loaded += whole ? overlap : 0;
          held += overlap;
        }
        if (need > 0 && loaded < need && held < need) {
          this.mark(this.unattached, haplotype);
        }
      }
    }
    // The links between consecutive pieces of a line, where both are counted
    // and the call loaded the steps either side
    joinPieces() {
      for (const line of this.pieces.values()) {
        for (const [piece, ends] of line) {
          const next = line.get(piece + 1);
          if (next && ends.last >= 0 && next.first >= 0) {
            this.links.mark(this.link(ends.last, next.first), ends.haplotype);
          }
        }
      }
    }
    // Why the count of node k, or of a link with an end there, may fall short
    // where one of `missing` does not step it: 0 on a node of a window tile's
    // R passed once on the drawn stretch, in a file that states `revisited:i:0`
    nodeReasons(k, missing) {
      const passes = this.refPasses[k];
      return this.stepsFiledAtPass && passes === 1 ? this.drawn[k] ? 0 : COUNT_REASONS.elsewhere : COUNT_REASONS.elsewhere | (passes > 1 ? COUNT_REASONS.revisited : 0) | (missing(this.unloaded) ? COUNT_REASONS.unloaded : 0) | (missing(this.unattached) ? COUNT_REASONS.unattached : 0);
    }
    columns(tally, order, reasons) {
      const file = this.names.length;
      const held = /* @__PURE__ */ new Map([
        [this.unloaded, anyOf(this.unloaded)],
        [this.unattached, anyOf(this.unattached)]
      ]);
      const haplotypes = Int32Array.from(order, (k) => tally.count(k));
      return {
        haplotypes,
        passes: Float64Array.from(order, (k) => tally.passes[k]),
        haplotypeReasons: Uint8Array.from(order, (k, i) => haplotypes[i] === file ? 0 : reasons(k, (set) => held.get(set) === true && tally.lacks(k, set))),
        passReasons: Uint8Array.from(order, (k) => reasons(k, (set) => held.get(set) === true))
      };
    }
    namesIn(set) {
      return this.names.filter((_, k) => (set[k >>> 5] & 1 << (k & 31)) !== 0);
    }
    result() {
      this.joinPieces();
      const nodeOrder = [];
      for (let k = 0; k < this.nodes.size; k++) {
        if (this.nodes.passes[k] > 0) {
          nodeOrder.push(k);
        }
      }
      nodeOrder.sort((a, b) => this.nodeIds[a] - this.nodeIds[b]);
      const linkOrder = [];
      for (let k = 0; k < this.links.size; k++) {
        if (this.links.passes[k] > 0) {
          linkOrder.push(k);
        }
      }
      const fromOf = (k) => this.linkEnds[2 * k];
      const toOf = (k) => this.linkEnds[2 * k + 1];
      linkOrder.sort((a, b) => fromOf(a) - fromOf(b) || toOf(a) - toOf(b));
      const endNode = (handle) => this.nodeAt.get(idOf(handle));
      const linkReasons = (k, missing) => this.nodeReasons(endNode(fromOf(k)), missing) | this.nodeReasons(endNode(toOf(k)), missing);
      return {
        haplotypes: {
          file: this.names.length,
          window: this.namesIn(this.window).length,
          unloaded: this.namesIn(this.unloaded),
          unattached: this.namesIn(this.unattached)
        },
        nodes: {
          ids: Int32Array.from(nodeOrder, (k) => this.nodeIds[k]),
          ...this.columns(this.nodes, nodeOrder, (k, missing) => this.nodeReasons(k, missing))
        },
        links: {
          from: Uint32Array.from(linkOrder, fromOf),
          to: Uint32Array.from(linkOrder, toOf),
          ...this.columns(this.links, linkOrder, linkReasons)
        }
      };
    }
  };

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/walkEvents.js
  var EventsPairingError = class extends Error {
    constructor() {
      super(...arguments);
      this.name = "EventsPairingError";
    }
  };
  function fnv1a64(bytes) {
    let hi = 3421674724;
    let lo = 2216829733;
    for (const byte of bytes) {
      lo = (lo ^ byte) >>> 0;
      const low = lo * 435;
      const carry = Math.floor(low / 4294967296);
      hi = Math.imul(hi, 435) + carry + (lo << 8) >>> 0;
      lo = low >>> 0;
    }
    return hi.toString(16).padStart(8, "0") + lo.toString(16).padStart(8, "0");
  }
  function checkPairing(headerLine, walkDirectory) {
    var _a;
    const fields = headerLine.split("	");
    const stated2 = (_a = fields.find((field) => field.startsWith("walks:Z:"))) === null || _a === void 0 ? void 0 : _a.slice("walks:Z:".length);
    const hash = fnv1a64(walkDirectory);
    if (stated2 !== hash) {
      throw new EventsPairingError(stated2 === void 0 ? `The events file's header line states no walks:Z:: ${JSON.stringify(headerLine.slice(0, 80))}` : `The events file was built from another walk file, or the walk file has changed since: it states walks:Z:${stated2}, and the walk directory hashes to ${hash}`);
    }
  }
  var TAG2 = /^[A-Za-z][A-Za-z0-9]*:[A-Za-z]:/;
  var FIXED = { cover: 5, event: 11 };
  function decimal2(text2) {
    const value = Number(text2);
    return text2 !== void 0 && /^(?:0|[1-9]\d*)$/.test(text2) && Number.isSafeInteger(value) ? value : void 0;
  }
  function strand2(text2) {
    return text2 === "+" || text2 === "-" ? text2 : void 0;
  }
  function parseHaps(text2, count2, { empty, repeats }) {
    const haps = [];
    const times = [];
    if (text2 === "." && empty) {
      return { haps, times };
    }
    for (const item of text2.split(",")) {
      const star = repeats ? item.indexOf("*") : -1;
      const hap = decimal2(star < 0 ? item : item.slice(0, star));
      const k = star < 0 ? 1 : decimal2(item.slice(star + 1));
      const last = haps.at(-1);
      if (hap === void 0 || k === void 0 || star >= 0 && k < 2 || hap >= count2 || last !== void 0 && hap <= last) {
        return void 0;
      }
      haps.push(hap);
      times.push(k);
    }
    return { haps, times };
  }
  var ROW_BYTES = 250;
  var HAP_BYTES = 24;
  var unitBytes = ({ cover, events }) => {
    let bytes = 0;
    for (const row of cover) {
      bytes += ROW_BYTES + HAP_BYTES * row.haps.length;
    }
    for (const row of events) {
      bytes += ROW_BYTES + 2 * HAP_BYTES * row.haps.length;
    }
    return bytes;
  };
  function parseEventsUnit(rows, { refName, length, kind, haplotypes }) {
    const cover = [];
    const events = [];
    let previous = "";
    const refuse2 = (row, why) => new WalkFormatError(`${refName}'s ${kind} unit of the events file holds a row ${why}: ${JSON.stringify(row.slice(0, 120))}`);
    for (const row of rows) {
      const cols = row.split("	");
      const rowKind = cols[3];
      if (rowKind !== "cover" && rowKind !== "event") {
        continue;
      } else if (cols[0] !== refName) {
        throw refuse2(row, `not of ${refName}`);
      }
      const fixed = FIXED[rowKind];
      if (cols.length < fixed) {
        throw refuse2(row, `of fewer columns than the ${fixed} a ${rowKind} row holds`);
      } else if (cols.slice(fixed).some((col) => !TAG2.test(col))) {
        throw refuse2(row, "with a column after its fixed ones that is no tag");
      }
      const start = decimal2(cols[1]);
      const end = decimal2(cols[2]);
      if (start === void 0 || end === void 0 || start > end || end > length) {
        throw refuse2(row, `whose start and end are not within [0, ${length}]`);
      }
      if (rowKind === "cover") {
        const parsed = parseHaps(cols[4], haplotypes, {
          empty: true,
          repeats: false
        });
        const last = cover.at(-1);
        if (kind !== "coarse" || events.length > 0) {
          throw refuse2(row, "of cover where only a coarse unit holds them, before its event rows");
        } else if (parsed === void 0) {
          throw refuse2(row, `whose haps are not ascending haplotypes below ${haplotypes}, or .`);
        } else if (start === end || last && start < last.end) {
          throw refuse2(row, "of cover that is empty or starts before the row above it ends");
        }
        cover.push(Object.freeze({ start, end, haps: Object.freeze(parsed.haps) }));
      } else {
        const leavePos = decimal2(cols[4]);
        const leaveStrand = strand2(cols[5]);
        const rejoinPos = decimal2(cols[6]);
        const rejoinStrand = strand2(cols[7]);
        const ownBp = decimal2(cols[8]);
        const missingBp = decimal2(cols[9]);
        const parsed = parseHaps(cols[10], haplotypes, {
          empty: false,
          repeats: true
        });
        if (leavePos === void 0 || leaveStrand === void 0 || rejoinPos === void 0 || rejoinStrand === void 0 || ownBp === void 0 || missingBp === void 0 || missingBp > ownBp) {
          throw refuse2(row, "whose ends, strands or bp are not as an event row states them");
        } else if (leavePos > rejoinPos || leavePos === rejoinPos && leaveStrand === "-" && rejoinStrand === "-") {
          throw refuse2(row, "not stated the way round with the lesser leavePos");
        } else if (start !== Math.max(leavePos - 1, 0) || end !== Math.min(rejoinPos + 1, length)) {
          throw refuse2(row, "whose start and end are not leavePos - 1 to rejoinPos + 1");
        } else if (parsed === void 0) {
          throw refuse2(row, `whose haps are not ascending haplotypes below ${haplotypes}, each i or i*k`);
        }
        const before = events.at(-1);
        if (before && compareRows({ start: before.start, end: before.end, line: previous }, { start, end, line: row }) > 0) {
          throw refuse2(row, "out of order of start, end and bytes");
        }
        previous = row;
        events.push(Object.freeze({
          start,
          end,
          leavePos,
          leaveStrand,
          rejoinPos,
          rejoinStrand,
          ownBp,
          missingBp,
          haps: Object.freeze(parsed.haps),
          times: Object.freeze(parsed.times)
        }));
      }
    }
    return { cover, events };
  }
  function compareRows(a, b) {
    return a.start - b.start || a.end - b.end || (a.line < b.line ? -1 : a.line > b.line ? 1 : 0);
  }
  var tail = (e) => [
    e.leavePos,
    e.leaveStrand,
    e.rejoinPos,
    e.rejoinStrand,
    e.ownBp,
    e.missingBp,
    e.haps.map((hap, k) => e.times[k] > 1 ? `${hap}*${e.times[k]}` : hap).join(",")
  ].join("	");
  var eventOrder = (a, b) => a.start - b.start || a.end - b.end || compareRows({ start: 0, end: 0, line: tail(a) }, { start: 0, end: 0, line: tail(b) });
  function mergeEvents(a, b) {
    const merged2 = [];
    let i = 0;
    let j = 0;
    while (i < a.length || j < b.length) {
      const x = a[i];
      const y = b[j];
      if (x && (!y || eventOrder(x, y) <= 0)) {
        merged2.push(x);
        i++;
      } else if (y) {
        merged2.push(y);
        j++;
      }
    }
    return merged2;
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/walkLines.js
  var NoLinesError = class extends Error {
    constructor() {
      super(...arguments);
      this.name = "NoLinesError";
    }
  };
  function holesOn(holes, refName) {
    const spans = holes.filter((hole) => hole.refName === refName).map(({ start, end }) => ({ start, end })).sort((a, b) => a.start - b.start);
    const before = (pos) => {
      let bp = 0;
      for (const { start, end } of spans) {
        if (end > pos) {
          break;
        }
        bp += end - start;
      }
      return bp;
    };
    return {
      spans,
      between: (from, to) => spans.length === 0 ? 0 : before(Math.max(from, to)) - before(Math.min(from, to))
    };
  }
  var CHANGES_COLUMNS = 4;
  var LINES_COLUMNS = 15;
  var MAX_UINT32 = 4294967295;
  var TAG3 = /^[A-Za-z][A-Za-z0-9]*:[A-Za-z]:/;
  var COMMA = 44;
  var MINUS = 45;
  var DOT = 46;
  function decimalAt(text2, from, to) {
    let value = 0;
    for (let i = from; i < to; i++) {
      const digit = text2.charCodeAt(i) - 48;
      if (digit < 0 || digit > 9) {
        return Number.NaN;
      }
      value = value * 10 + digit;
    }
    return to > from && Number.isSafeInteger(value) ? value : Number.NaN;
  }
  function columnsOf(row, count2, into) {
    into[0] = 0;
    let at2 = -1;
    for (let c = 1; c <= count2; c++) {
      at2 = row.indexOf("	", at2 + 1);
      if (at2 < 0) {
        if (c < count2) {
          return false;
        }
        at2 = row.length;
      }
      into[c] = at2 + 1;
    }
    return at2 >= row.length || row.slice(at2 + 1).split("	").every((column) => TAG3.test(column));
  }
  var refusal = (refName, kind, row, why) => new WalkFormatError(`${refName}'s ${kind} unit of the events file holds a row ${why}: ${JSON.stringify(row.slice(0, 120))}`);
  function parseChanges(rows, { refName, length }) {
    const n = rows.length;
    const leave = new Float64Array(n);
    const rejoin = new Float64Array(n);
    const own = new Float64Array(n);
    const strands = new Uint8Array(n);
    const columns2 = [];
    let pos = 0;
    for (let k = 0; k < n; k++) {
      const row = rows[k];
      const whole = columnsOf(row, CHANGES_COLUMNS, columns2);
      const [, c1 = 0, c2 = 0, c3 = 0, c4 = 0] = columns2;
      const strand3 = whole ? row.slice(c1, c2 - 1) : "";
      const [leaves, rejoins] = [strand3.charCodeAt(0), strand3.charCodeAt(1)];
      pos += decimalAt(row, 0, c1 - 1);
      leave[k] = pos;
      rejoin[k] = pos + decimalAt(row, c2, c3 - 1);
      own[k] = decimalAt(row, c3, c4 - 1);
      strands[k] = (leaves === MINUS ? 1 : 0) | (rejoins === MINUS ? 2 : 0);
      if (!/^[+-][+-]$/.test(strand3) || !(rejoin[k] <= length) || Number.isNaN(own[k])) {
        throw refusal(refName, "changes", row, `that is not a change within [0, ${length}]`);
      }
    }
    return { leave, rejoin, own, strands };
  }
  function pushList(text2, from, to, into) {
    if (to - from === 1 && text2.charCodeAt(from) === DOT) {
      return true;
    }
    let value = 0;
    let digits = 0;
    let negative = false;
    for (let i = from; i <= to; i++) {
      const code = i < to ? text2.charCodeAt(i) : COMMA;
      if (code === COMMA) {
        if (digits === 0) {
          return false;
        }
        into.push(negative ? -value : value);
        value = 0;
        digits = 0;
        negative = false;
      } else if (code === MINUS && digits === 0 && !negative) {
        negative = true;
      } else if (code >= 48 && code <= 57) {
        value = value * 10 + code - 48;
        digits++;
      } else {
        return false;
      }
    }
    return true;
  }
  var encoder = new TextEncoder();
  var decoder2 = new TextDecoder();
  var copied = (text2) => decoder2.decode(encoder.encode(text2));
  var NUMBERS = [
    "start",
    "end",
    "missing",
    "n",
    "lead",
    "tail",
    "enter",
    "exit"
  ];
  var COLUMN_OF = [2, 3, 4, 5, 6, 7, 8, 10];
  function parseLines(rows, { refName, changes, holes }) {
    const refuse2 = (row, why) => refusal(refName, "lines", row, why);
    const n = rows.length;
    const parsed = rows.map((row) => {
      const columns2 = [];
      if (!columnsOf(row, LINES_COLUMNS, columns2)) {
        throw refuse2(row, `of fewer columns than the ${LINES_COLUMNS} it holds, or with one after them that is no tag`);
      }
      const at2 = (c) => decimalAt(row, columns2[c], columns2[c + 1] - 1);
      return { row, columns: columns2, name: row.slice(0, columns2[1] - 1), start: at2(2) };
    });
    parsed.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0) || a.start - b.start);
    const numbers2 = {
      start: new Float64Array(n),
      end: new Float64Array(n),
      missing: new Float64Array(n),
      n: new Float64Array(n),
      lead: new Float64Array(n),
      tail: new Float64Array(n),
      enter: new Float64Array(n),
      exit: new Float64Array(n),
      low: new Float64Array(n),
      high: new Float64Array(n)
    };
    const against = new Uint8Array(n);
    const lastAgainst = new Uint8Array(n);
    const takenAt = new Uint32Array(n + 1);
    const foldedAt = new Uint32Array(n + 1);
    const taken = [];
    const foldedIn2 = [];
    const added = [];
    const skipped = [];
    parsed.forEach(({ row, columns: columns2, name: name2 }, r) => {
      var _a;
      const from = (c) => columns2[c];
      const to = (c) => columns2[c + 1] - 1;
      NUMBERS.forEach((key, i) => {
        const c = COLUMN_OF[i];
        const none2 = (key === "missing" || key === "n") && row.slice(from(c), to(c)) === ".";
        const value = none2 ? Number.NaN : decimalAt(row, from(c), to(c));
        if (Number.isNaN(value) && !none2) {
          throw refuse2(row, `whose ${key} is not a number`);
        }
        numbers2[key][r] = value;
      });
      const strand3 = row.slice(from(9), to(9));
      if (strand3 !== "+" && strand3 !== "-") {
        throw refuse2(row, "whose strand is not + or -");
      }
      against[r] = strand3 === "-" ? 1 : 0;
      const later = ((_a = parsed[r - 1]) === null || _a === void 0 ? void 0 : _a.name) === name2;
      if (Number.isNaN(numbers2.missing[r]) === later) {
        throw refuse2(row, later ? "that states no missingBp, and is not its contig's first" : "that states a missingBp, and is its contig's first");
      }
      const firstTaken = taken.length;
      const firstFolded = foldedIn2.length;
      if (!pushList(row, from(11), to(11), taken) || !pushList(row, from(12), to(12), foldedIn2) || !pushList(row, from(13), to(13), added) || !pushList(row, from(14), to(14), skipped) || added.length !== foldedIn2.length || skipped.length !== foldedIn2.length) {
        throw refuse2(row, "whose lists are not numbers, or not of one length");
      }
      follow(r, firstTaken, firstFolded, row);
      takenAt[r + 1] = taken.length;
      foldedAt[r + 1] = foldedIn2.length;
    });
    function follow(r, firstTaken, firstFolded, row) {
      const places = foldedIn2.length;
      for (let f2 = firstFolded; f2 < places; f2++) {
        const before = f2 > firstFolded ? foldedIn2[f2 - 1] : 0;
        if (!(foldedIn2[f2] >= (f2 > firstFolded ? 1 : 0))) {
          throw refuse2(row, "whose foldedAt is out of order");
        }
        foldedIn2[f2] = foldedIn2[f2] + before;
      }
      if (places > firstFolded && foldedIn2[places - 1] > taken.length - firstTaken) {
        throw refuse2(row, "with bp folded away past its last stretch");
      }
      let pos = numbers2.enter[r];
      let reads = against[r];
      let hap = numbers2.start[r] + numbers2.lead[r];
      let low = pos;
      let high = pos;
      let f = firstFolded;
      let number = 0;
      const stretch = (k, to) => {
        const bp = (reads === 1 ? pos - to : to - pos) - holes.between(pos, to);
        if (!(bp > 0)) {
          throw refuse2(row, `whose stretch ${k} ends where it starts, or before`);
        }
        hap += bp;
        if (f < places && foldedIn2[f] === k) {
          hap += added[f] - skipped[f];
          f++;
        }
        low = Math.min(low, to);
        high = Math.max(high, to);
      };
      for (let t = firstTaken; t < taken.length; t++) {
        const item = taken[t];
        const turned2 = item & 1;
        number += (item - turned2) / 2;
        if (!(number >= 0 && number < changes.leave.length)) {
          throw refuse2(row, "that takes a change the changes unit does not hold");
        }
        taken[t] = number * 2 + turned2;
        const strands = changes.strands[number];
        const leaves = turned2 ? changes.rejoin[number] : changes.leave[number];
        const leavesOn = turned2 ? 1 - (strands >> 1) : strands & 1;
        if (leavesOn !== reads) {
          throw refuse2(row, `whose change ${t - firstTaken} leaves on the strand it does not read`);
        }
        stretch(t - firstTaken, leaves);
        pos = turned2 ? changes.leave[number] : changes.rejoin[number];
        reads = turned2 ? 1 - (strands & 1) : strands >> 1;
        hap += changes.own[number];
        low = Math.min(low, pos);
        high = Math.max(high, pos);
      }
      stretch(taken.length - firstTaken, numbers2.exit[r]);
      lastAgainst[r] = reads;
      if (hap + numbers2.tail[r] !== numbers2.end[r]) {
        throw refuse2(row, `whose bp come to ${hap + numbers2.tail[r]} on the contig, not to its end`);
      }
      if (!Number.isNaN(numbers2.missing[r])) {
        const own = numbers2.start[r] + numbers2.lead[r] - (numbers2.end[r - 1] - numbers2.tail[r - 1]);
        if (!(own >= numbers2.missing[r] && numbers2.missing[r] >= numbers2.n[r])) {
          throw refuse2(row, "with more bp missing before it than lie between it and the row before");
        }
        low = Math.min(low, numbers2.exit[r - 1]);
        high = Math.max(high, numbers2.exit[r - 1]);
      }
      numbers2.low[r] = low;
      numbers2.high[r] = high;
    }
    if (2 * changes.leave.length > MAX_UINT32) {
      throw new WalkFormatError(`${refName}'s changes unit of the events file holds ${changes.leave.length} rows, more than this reader numbers`);
    }
    return {
      names: parsed.map(({ name: name2 }) => copied(name2)),
      ...numbers2,
      against,
      lastAgainst,
      takenAt,
      taken: Uint32Array.from(taken),
      foldedAt,
      foldedIn: Uint32Array.from(foldedIn2),
      foldedAdded: Float64Array.from(added),
      foldedSkipped: Float64Array.from(skipped)
    };
  }
  function linesHeader(line) {
    const fields = line.split("	");
    const stated2 = (tag) => {
      var _a;
      const text2 = (_a = fields.find((field) => field.startsWith(`${tag}:i:`))) === null || _a === void 0 ? void 0 : _a.slice(tag.length + 3);
      const value = text2 === void 0 ? void 0 : decimalAt(text2, 0, text2.length);
      if (Number.isNaN(value)) {
        throw new WalkFormatError(`The events file's header line states ${tag}:i:${text2}, which is not a count: ${line}`);
      }
      return value;
    };
    const floor = stated2("floor");
    const apart2 = stated2("apart");
    const nRuns = stated2("nRuns");
    if (floor === void 0) {
      return void 0;
    } else if (apart2 === void 0) {
      throw new WalkFormatError(`The events file's header line states a floor:i: and no apart:i:: ${line}`);
    }
    return { floor, apart: apart2, ...nRuns === void 0 ? {} : { nRuns } };
  }
  var ARRAY_BYTES = 200;
  var NAME_BYTES = 64;
  function bytesOf(held) {
    let bytes = "names" in held ? NAME_BYTES * held.names.length : 0;
    for (const column of Object.values(held)) {
      bytes += ARRAY_BYTES + (ArrayBuffer.isView(column) ? column.byteLength : 0);
    }
    return bytes;
  }
  var LinesReader = class {
    constructor(walks, events, { maxCacheBytes = DEFAULT_MAX_CACHE_BYTES, cacheIdleTimeoutMs = DEFAULT_CACHE_IDLE_TIMEOUT_MS, cacheBudget }) {
      this.texts = new SharedReadCache();
      this.open = once(async () => {
        const [[line = ""], directory, walkLines, sequences] = await Promise.all([
          this.events.headerLines(),
          this.walks.directoryBytes(),
          this.walks.headerLines(),
          this.walks.sequenceNames()
        ]);
        checkPairing(line, directory);
        const { references: references2, haplotypes, holes, revisited } = walkHeader(walkLines);
        const refused3 = refuseRevisited(revisited);
        if (refused3) {
          throw refused3;
        }
        return {
          header: linesHeader(line),
          references: references2,
          haplotypes,
          holes,
          sequences
        };
      });
      this.walks = walks;
      this.events = events;
      const bounds = {
        sizeOf: bytesOf,
        maxSize: maxCacheBytes,
        idleTimeoutMs: typeof setInterval === "function" ? cacheIdleTimeoutMs : 0,
        budget: cacheBudget
      };
      this.changes = new SharedReadCache(bounds);
      this.haplotypes = new SharedReadCache(bounds);
    }
    clearCache() {
      this.changes.clear();
      this.haplotypes.clear();
    }
    // The header's tags, or undefined where there is no events file or it has
    // no lines
    async header(signal) {
      return this.events ? (await raceAbort(this.open(), signal)).header : void 0;
    }
    /**
     * The lines on a sequence of the haplotypes that `haplotypes` names by PanSN
     * prefix, of every one where it names none, with the changes they take
     */
    async read(refName, { haplotypes, referenceSample, signal }) {
      var _a;
      const { events } = this;
      if (!events) {
        throw new NoLinesError("The WalkFile was opened with no events file, whose lines these runs are read from");
      }
      const opened = await raceAbort(this.open(), signal);
      const { header, sequences } = opened;
      if (!header) {
        throw new NoLinesError("The events file has no lines: its header states no floor:i:. gfa-to-tabix events writes them, from the version that added them on");
      }
      const sample = (_a = referenceSample !== null && referenceSample !== void 0 ? referenceSample : opened.references[0]) !== null && _a !== void 0 ? _a : "";
      const name2 = resolveRefName(refNameLookup(sequences), sample, refName);
      if (name2 === void 0) {
        throw new MissingSequenceError(refName, sample, sequences);
      }
      const { length, units } = await raceAbort(events.sequenceTable(name2), signal);
      const [changesUnit, linesUnit] = ["changes", "lines"].map((kind) => units.find((unit) => unit.kind === kind));
      if (!changesUnit || !linesUnit) {
        throw new WalkFormatError(`The events file's header states a floor:i:, and it has no ${changesUnit ? "lines" : "changes"} unit for ${name2}`);
      }
      const holes = holesOn(opened.holes, name2);
      const text2 = (reading) => this.texts.get(name2, reading, (fetching) => this.readText(events, [changesUnit, linesUnit], {
        refName: name2,
        length,
        listed: opened.haplotypes,
        signal: fetching
      }));
      const keep = walksKept(haplotypes, name2);
      const wanted = opened.haplotypes.filter((haplotype) => keep === void 0 || keep(haplotype) || (haplotypes === null || haplotypes === void 0 ? void 0 : haplotypes.some((prefix) => panSNMatchesPrefix(prefix, haplotype))) === true);
      try {
        const [changes, ...lines] = await Promise.all([
          this.changes.get(name2, signal, async (reading) => (await text2(reading)).changes),
          ...wanted.map((haplotype) => this.haplotypes.get(`${name2}	${haplotype}`, signal, async (reading) => {
            var _a2;
            const { changes: taken, byHaplotype } = await text2(reading);
            try {
              return parseLines((_a2 = byHaplotype.get(haplotype)) !== null && _a2 !== void 0 ? _a2 : [], {
                refName: name2,
                changes: taken,
                holes
              });
            } catch (error) {
              events.forget(linesUnit);
              throw error;
            }
          }))
        ]);
        return { header, refName: name2, length, holes, changes, lines, keep };
      } finally {
        this.texts.delete(name2);
      }
    }
    async readText(events, units, { refName, length, listed: listed2, signal }) {
      const [changesRows = [], linesRows = []] = await events.read(units, signal);
      try {
        const changes = parseChanges(changesRows, { refName, length });
        const byHaplotype = new Map(listed2.map((name2) => [name2, []]));
        for (const row of linesRows) {
          const path = row.slice(0, Math.max(0, row.indexOf("	")));
          const rows = byHaplotype.get(panSNHaplotypeOrSample(path));
          if (!rows) {
            throw refusal(refName, "lines", row, "of a path under no #haplotype line of the walk file");
          }
          rows.push(row);
        }
        return { changes, byHaplotype };
      } catch (error) {
        for (const unit of units) {
          events.forget(unit);
        }
        throw error;
      }
    }
  };

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/walkFile.js
  var READ_STEPS_PER_KEPT = 8;
  var WALK_CONTEXT = 1e3;
  var DETAIL_READS = 16;
  var DETAIL_READ_BYTES = 2e6;
  var WALK_BUDGETS = Object.freeze({
    stepBudget: 4e6,
    byteBudget: 8e6,
    departureByteBudget: 2e6,
    attachBp: ATTACH_BP
  });
  var CUT_PRESETS = Object.freeze({
    browser: Object.freeze({
      context: WALK_CONTEXT,
      contained: false,
      attachBp: ATTACH_BP,
      stepBudget: WALK_BUDGETS.stepBudget,
      byteBudget: WALK_BUDGETS.byteBudget,
      departureByteBudget: WALK_BUDGETS.departureByteBudget
    }),
    figure: Object.freeze({
      context: WALK_CONTEXT,
      contained: false,
      attachBp: ATTACH_BP,
      stepBudget: Infinity,
      byteBudget: Infinity,
      departureByteBudget: Infinity
    })
  });
  var DepartureReadError = class extends Error {
    constructor(bytes, limit) {
      super(`Too many departures from the reference over this window to read (${megabytes(bytes)} against a budget of ${megabytes(limit)}). A collapsed repeat usually causes this: haplotypes hop between its copies, and each hop is a departure`);
      this.name = "DepartureReadError";
      this.bytes = bytes;
      this.limit = limit;
    }
  };
  async function readInOrder(items, limit, signal, read, use) {
    const reads = [];
    const next = () => {
      if (reads.length < items.length && !signal.aborted) {
        const started = read(items[reads.length]);
        reads.push(started);
        started.then(next, () => {
        });
      }
    };
    for (let k = 0; k < limit; k++) {
      next();
    }
    for (let i = 0; i < items.length; i++) {
      signal.throwIfAborted();
      use(items[i], await reads[i]);
    }
  }
  function touchingRuns(items, maxBytes) {
    var _a;
    const runs = [];
    const place2 = new Map(items.map((item, k) => [item, k]));
    for (const item of [...items].sort((a, b) => a.unit.offset - b.unit.offset)) {
      const run = runs.at(-1);
      const last = run === null || run === void 0 ? void 0 : run.items.at(-1);
      const at2 = (_a = place2.get(item)) !== null && _a !== void 0 ? _a : 0;
      if (run && last && last.unit.offset + last.unit.length === item.unit.offset && run.bytes + item.unit.length <= maxBytes) {
        run.items.push(item);
        run.bytes += item.unit.length;
        run.first = Math.min(run.first, at2);
      } else {
        runs.push({ items: [item], bytes: item.unit.length, first: at2 });
      }
    }
    return runs.sort((a, b) => a.first - b.first).map((run) => run.items);
  }
  var piecesJoined = (ends) => {
    var _a;
    const lines = /* @__PURE__ */ new Map();
    for (const piece of ends) {
      const key = `${piece.name}	${piece.fragStart}`;
      const line = (_a = lines.get(key)) !== null && _a !== void 0 ? _a : /* @__PURE__ */ new Map();
      lines.set(key, line);
      line.set(piece.piece, piece);
    }
    const pairs = [];
    for (const line of lines.values()) {
      for (const [k, piece] of line) {
        const next = line.get(k + 1);
        if (next && piece.last >= 0 && next.first >= 0) {
          pairs.push(piece.last, next.first);
        }
      }
    }
    return pairs;
  };
  var WHOLE_FORMS_BP = 3e5;
  var WHOLE_FORMS_READS = 8;
  var WHOLE_FORMS_PAD_BP = 1e3;
  var LINES_CONTEXT = WALK_CONTEXT + STRUCTURAL_BP;
  var spanOf2 = (d) => ({
    refStart: Math.min(d.leavePos, d.rejoinPos),
    refEnd: Math.max(d.leavePos, d.rejoinPos)
  });
  var recordsReach = (records, window, referenceGaps) => reachOf(records.filter((d) => !lacksContig(d) && !(departureKind(d) === "forward" && overGap(spanOf2(d).refStart, spanOf2(d).refEnd, referenceGaps))).map(spanOf2).filter((s) => Number.isFinite(s.refStart) && Number.isFinite(s.refEnd)), window);
  var padded = (to, from) => ({
    start: to.start < from.start ? Math.max(0, to.start - WHOLE_FORMS_PAD_BP) : from.start,
    end: to.end > from.end ? to.end + WHOLE_FORMS_PAD_BP : from.end
  });
  var within2 = (a, b) => a.start >= b.start && a.end <= b.end;
  var budgetError = (e) => e instanceof RegionTooLargeError || e instanceof DepartureReadError;
  var overlaps = (unit, span) => unit.length > 0 && unit.start < span.end && unit.end > span.start;
  var bytesOf2 = (units) => units.reduce((sum, unit) => sum + unit.length, 0);
  var drawnPart = (unit, drawn) => {
    const start = Math.max(unit.start, drawn.start);
    const end = Math.min(unit.end, drawn.end);
    return {
      start,
      end,
      share: unit.end > unit.start ? (end - start) / (unit.end - unit.start) : 1
    };
  };
  var drawnSpan = (region, context) => ({
    start: Math.max(0, region.start - context),
    end: region.end + context
  });
  var windowUnits = (units, drawn) => ({
    tiles: units.filter((u) => u.kind === "tile" && overlaps(u, drawn)),
    departureBlocks: units.filter((u) => u.kind === "departures" && overlaps(u, drawn))
  });
  function checkDepartureBytes(departureBlocks, budget) {
    const bytes = bytesOf2(departureBlocks);
    if (bytes > budget) {
      throw new DepartureReadError(bytes, budget);
    }
  }
  function attachTiles(units) {
    const byStart = /* @__PURE__ */ new Map();
    units.forEach((u, k) => {
      const start = Number(u.name);
      if (u.kind === "tile" && u.length > 0 && !Number.isNaN(start)) {
        const held = byStart.get(start);
        if (held) {
          held.push(k);
        } else {
          byStart.set(start, [k]);
        }
      }
    });
    return (ownTiles) => [...new Set(ownTiles)].flatMap((start) => {
      var _a;
      return (_a = byStart.get(start)) !== null && _a !== void 0 ? _a : [];
    }).sort((a, b) => a - b).map((k) => units[k]);
  }
  var pieceKey = (name2, fragStart, piece) => `${name2}	${fragStart}	${piece}`;
  var keyOf = (row) => pieceKey(row.name, row.fragStart, row.piece);
  function inFullBase(tiles, lines, keep, tallyOf = (k) => {
    var _a;
    return tileSteps((_a = lines[k]) !== null && _a !== void 0 ? _a : [], keep);
  }) {
    return inFullBaseOf(tiles, tiles.map((_, k) => {
      var _a;
      return tileUse((_a = lines[k]) !== null && _a !== void 0 ? _a : [], keep, tallyOf(k));
    }));
  }
  var tileUse = (lines, keep, tally) => tally ? {
    kept: tally.kept,
    read: readSteps({
      n: Math.max(0, tally.n - statedAbridgedSteps(lines, keep)),
      interior: tally.interior
    })
  } : { kept: 0, read: 0 };
  var inFullBaseOf = (tiles, uses) => ({
    tiles: tiles.map((unit, k) => {
      var _a;
      var _b;
      return { unit, kept: (_b = (_a = uses[k]) === null || _a === void 0 ? void 0 : _a.kept) !== null && _b !== void 0 ? _b : 0 };
    }),
    read: uses.reduce((sum, { read }) => sum + read, 0)
  });
  var pieceStarts = (rows) => {
    const starts = /* @__PURE__ */ new Map();
    for (const row of rows) {
      starts.set(pieceKey(row.name, row.fragStart, row.piece), row.hapOffset);
    }
    return starts;
  };
  function betweenDrawn(lines) {
    const between = [];
    for (const line of lines) {
      let from = 0;
      for (let i = 1; i <= line.length; i++) {
        if (i === line.length || line[i].piece !== line[i - 1].piece + 1) {
          let first = -1;
          let last = -1;
          for (let j = from; j < i; j++) {
            if (line[j].on) {
              first = first < 0 ? j : first;
              last = j;
            }
          }
          for (let j = Math.max(first, 0); j <= last; j++) {
            const { item } = line[j];
            if (item !== void 0) {
              between.push({ item, first: j === first, last: j === last });
            }
          }
          from = i;
        }
      }
    }
    return between;
  }
  function beforeDrawn(lines) {
    const before = [];
    for (const line of lines) {
      for (let i = 0; i + 1 < line.length; i++) {
        const { item, piece } = line[i];
        const next = line[i + 1];
        if (item !== void 0 && next.on && next.piece === piece + 1) {
          before.push(item);
        }
      }
    }
    return before;
  }
  var split = (lines) => lines.map((line) => line.split("	"));
  var keptNodes = (kept) => {
    let count2 = 0;
    for (const id of kept) {
      count2 += isPlaceholder(id) ? 0 : 1;
    }
    return count2;
  };
  function departureRecords(lines, span, keep) {
    const records = [];
    const ownTiles = /* @__PURE__ */ new Map();
    for (const line of new Set(lines)) {
      const cols = line.split("	");
      if (cols[3] === "departure" && +cols[1] < span.end && +cols[2] > span.start) {
        const record = parseDepartureRow(cols);
        if (keep === void 0 || keep(record.name)) {
          records.push(record);
          ownTiles.set(record, departureOwnTiles(cols));
        }
      }
    }
    return { records, ownTiles };
  }
  var directoryOf = (url) => url.replace(/(?=$|[?#])/, ".idx");
  var sourcesGiven = (...values) => values.filter((value) => value !== void 0).length;
  function openWalkFile(opts) {
    var _a, _b;
    const idxGiven = sourcesGiven(opts.idxUrl, opts.idxPath, opts.idxFilehandle);
    if (sourcesGiven(opts.walksUrl, opts.walksPath, opts.walksFilehandle) !== 1 || idxGiven > 1 || idxGiven === 0 && sourcesGiven(opts.walksUrl, opts.walksPath) === 0) {
      throw new TypeError("A WalkFile takes one of walksUrl, walksPath or walksFilehandle, and at most one of idxUrl, idxPath or idxFilehandle, which a walksFilehandle needs");
    }
    const walks = (_a = opts.walksFilehandle) !== null && _a !== void 0 ? _a : opts.walksPath !== void 0 ? new LocalFile(opts.walksPath) : new RemoteFile(opts.walksUrl);
    const idx = (_b = opts.idxFilehandle) !== null && _b !== void 0 ? _b : opts.idxPath !== void 0 ? new LocalFile(opts.idxPath) : opts.idxUrl !== void 0 ? new RemoteFile(opts.idxUrl) : opts.walksPath !== void 0 ? new LocalFile(`${opts.walksPath}.idx`) : new RemoteFile(directoryOf(opts.walksUrl));
    return new WalkContainer(walks, idx, opts);
  }
  function openEventsFile(opts) {
    var _a, _b;
    const given = sourcesGiven(opts.eventsUrl, opts.eventsPath, opts.eventsFilehandle);
    const idxGiven = sourcesGiven(opts.eventsIdxUrl, opts.eventsIdxPath, opts.eventsIdxFilehandle);
    if (given === 0 && idxGiven === 0) {
      return void 0;
    } else if (given !== 1 || idxGiven > 1 || idxGiven === 0 && opts.eventsFilehandle !== void 0) {
      throw new TypeError("A WalkFile takes at most one of eventsUrl, eventsPath or eventsFilehandle, and with one at most one of eventsIdxUrl, eventsIdxPath or eventsIdxFilehandle, which an eventsFilehandle needs");
    }
    const events = (_a = opts.eventsFilehandle) !== null && _a !== void 0 ? _a : opts.eventsPath !== void 0 ? new LocalFile(opts.eventsPath) : new RemoteFile(opts.eventsUrl);
    const idx = (_b = opts.eventsIdxFilehandle) !== null && _b !== void 0 ? _b : opts.eventsIdxPath !== void 0 ? new LocalFile(opts.eventsIdxPath) : opts.eventsIdxUrl !== void 0 ? new RemoteFile(opts.eventsIdxUrl) : opts.eventsPath !== void 0 ? new LocalFile(`${opts.eventsPath}.idx`) : new RemoteFile(directoryOf(opts.eventsUrl));
    return new WalkContainer(events, idx, opts, "#events");
  }
  var TooLargeInFull = class extends Error {
    constructor(refusal3) {
      super(refusal3.message, { cause: refusal3 });
    }
  };
  var DetailUnread = class extends Error {
    constructor(names, cause) {
      super("A detail unit could not be read", { cause });
      this.names = names;
    }
  };
  async function readDetailUnits(container, wanted, signal) {
    try {
      return await container.read(wanted.map(({ unit }) => unit), signal);
    } catch (error) {
      if ((signal === null || signal === void 0 ? void 0 : signal.aborted) === true) {
        throw error;
      }
      return readEachDetailUnit(container, wanted, signal);
    }
  }
  async function readEachDetailUnit(container, wanted, signal) {
    const each = await Promise.allSettled(wanted.map(({ unit }) => container.read([unit], signal)));
    const failure = each.find((result) => result.status === "rejected");
    if ((failure === null || failure === void 0 ? void 0 : failure.status) === "rejected") {
      throw new DetailUnread(wanted.flatMap(({ names }, k) => {
        var _a;
        return ((_a = each[k]) === null || _a === void 0 ? void 0 : _a.status) === "rejected" ? names : [];
      }), failure.reason);
    }
    return each.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  }
  function takeDetail({ name: name2 }, take2) {
    try {
      return take2();
    } catch (error) {
      throw new DetailUnread([name2], error);
    }
  }
  var namedUnits = (details) => details.map(({ unit, name: name2 }) => ({ unit, names: [name2] }));
  async function readRuns(container, { tiles, departureBlocks, keep, signal }) {
    const read = await container.read([...tiles, ...departureBlocks], signal);
    const decoded = tiles.map((unit, k) => runsTile(split(read[k]), Number(unit.name), keep));
    return {
      decoded,
      departureLines: read.slice(tiles.length).flat(),
      base: () => inFullBase(tiles, read.slice(0, tiles.length), keep),
      takeDetails: async (details) => {
        const lines = await readDetailUnits(container, namedUnits(details), signal);
        return details.map((detail, d) => takeDetail(detail, () => runsTile(split(lines[d]), Number(tiles[detail.k].name), (name2) => name2 === detail.name, decoded[detail.k]).pieces));
      }
    };
  }
  async function readFolded(container, { refName, tiles, departureBlocks, keep, signal, folding, window }) {
    const names = walkNames(keep);
    const placeOf = new Map([...tiles, ...departureBlocks].map((unit, k) => [unit, k]));
    const decoded = tiles.map(() => ({ path: new RefPath(), pieces: [], abridged: [] }));
    const uses = tiles.map(() => ({ kept: 0, read: 0 }));
    const departures = [];
    const shared = { refName, window, ...folding };
    await container.each([...tiles, ...departureBlocks], signal, (unit, text2, at2, lines) => {
      const k = placeOf.get(unit);
      if (k >= tiles.length) {
        departures[k - tiles.length] = lines();
        return;
      }
      const tileStart = Number(unit.name);
      const tile = foldedTile(text2, at2, { ...shared, tileStart, nameOf: names });
      if (tile) {
        const { path, pieces, abridged, tally } = tile;
        decoded[k] = {
          path,
          pieces,
          abridged,
          ...abridged.length > 0 ? { ref: tile } : {}
        };
        uses[k] = {
          kept: tally.kept,
          read: readSteps({
            n: tally.n + abridged.filter((a) => a.abridged.steps === 0).length,
            interior: tally.interior
          })
        };
      } else {
        const rows = lines();
        decoded[k] = runsTile(split(rows), tileStart, keep);
        uses[k] = tileUse(rows, keep, tileSteps(rows, keep));
      }
    });
    const take2 = ({ k, name: name2 }, text2, at2, lines) => {
      var _a;
      const tile = decoded[k];
      const { ref } = tile;
      const tileStart = Number(tiles[k].name);
      const only = (walk) => walk === name2 ? name2 : void 0;
      const read = ref ? foldedTile(text2, at2, { ...shared, tileStart, nameOf: only, ref }) : void 0;
      if (read) {
        return read.pieces;
      }
      (_a = tile.lengths) !== null && _a !== void 0 ? _a : tile.lengths = ref ? lengthsById(ref) : /* @__PURE__ */ new Map();
      return runsTile(split(lines()), tileStart, (walk) => walk === name2, {
        path: tile.path,
        lengths: tile.lengths
      }).pieces;
    };
    return {
      decoded,
      departureLines: departures.flat(),
      base: () => inFullBaseOf(tiles, uses),
      takeDetails: async (details) => {
        const detailOf = new Map(details.map((detail, d) => [detail.unit, d]));
        const taken = details.map(() => []);
        try {
          await container.each(details.map((detail) => detail.unit), signal, (unit, text2, at2, lines) => {
            const d = detailOf.get(unit);
            taken[d] = takeDetail(details[d], () => take2(details[d], text2, at2, lines));
          });
          return taken;
        } catch (error) {
          if ((signal === null || signal === void 0 ? void 0 : signal.aborted) === true || error instanceof DetailUnread) {
            throw error;
          }
          const lines = await readEachDetailUnit(container, namedUnits(details), signal);
          return details.map((detail, d) => takeDetail(detail, () => take2(detail, "", 0, () => lines[d])));
        }
      }
    };
  }
  function walkNames(keep) {
    const names = /* @__PURE__ */ new Map();
    return (name2) => {
      if (names.has(name2)) {
        return names.get(name2);
      }
      const held = name2.split("").join("");
      const taken = keep === void 0 || keep(held) ? held : void 0;
      names.set(held, taken);
      return taken;
    };
  }
  async function withTries(signal, attempt) {
    const tries = new InFullTries();
    for (; ; ) {
      try {
        return await attempt(tries);
      } catch (error) {
        const names = error instanceof DetailUnread && (signal === null || signal === void 0 ? void 0 : signal.aborted) !== true ? error.names.filter((name2) => !tries.unread.has(name2)) : [];
        if (error instanceof DetailUnread && names.length > 0) {
          for (const name2 of names) {
            tries.unread.set(name2, error.cause);
          }
        } else if (error instanceof TooLargeInFull || error instanceof FillTookRoom) {
          tries.count++;
        } else {
          throw error instanceof DetailUnread ? error.cause : error;
        }
      }
    }
  }
  function addPlaceholders(name2, ids, into, also) {
    var _a;
    if (ids) {
      for (const id of ids) {
        if (isPlaceholder(id)) {
          for (const map of also ? [into, also] : [into]) {
            const own = (_a = map.get(name2)) !== null && _a !== void 0 ? _a : /* @__PURE__ */ new Set();
            map.set(name2, own);
            own.add(id);
          }
        }
      }
    }
  }
  function hollowWalks2(fragments, departures, nodes) {
    var _a;
    const held = /* @__PURE__ */ new Map();
    const onFragments = /* @__PURE__ */ new Map();
    for (const fragment of fragments) {
      addPlaceholders(fragment.name, fragment.ids, held, onFragments);
    }
    for (const departure of departures) {
      addPlaceholders(departure.name, (_a = departure.steps) === null || _a === void 0 ? void 0 : _a.ids, held);
    }
    const bpOf2 = (ids) => {
      let bp = 0;
      for (const id of ids !== null && ids !== void 0 ? ids : []) {
        const node = nodes.get(id);
        bp += node ? node.end - node.start : 0;
      }
      return bp;
    };
    return Array.from(held, ([name2, ids]) => ({
      name: name2,
      bp: bpOf2(ids),
      fragmentBp: bpOf2(onFragments.get(name2))
    })).filter((walk) => walk.bp > 0);
  }
  var WalkFile = class {
    constructor(opts) {
      var _a, _b;
      this.readHeader = once(async () => {
        const header = walkHeader(await this.container.header());
        const { tile } = header;
        if (tile === void 0) {
          throw new WalkFormatError("The walk file's #walks line states no tile:i:");
        }
        return { ...header, tile };
      });
      this.readLookup = once(async () => refNameLookup(await this.container.sequences()));
      this.eventsPaired = once(async () => {
        const events = this.events;
        const [[line = ""], walkDirectory] = await Promise.all([
          events.header(),
          this.container.directoryBytes()
        ]);
        checkPairing(line, walkDirectory);
      });
      this.container = openWalkFile(opts);
      this.events = openEventsFile(opts);
      this.lines = new LinesReader(this.container, this.events, opts);
      this.eventsUnits = new SharedReadCache({
        cacheKey: (unit) => `${unit.offset}:${unit.length}`,
        sizeOf: unitBytes,
        maxSize: (_a = opts.maxCacheBytes) !== null && _a !== void 0 ? _a : DEFAULT_MAX_CACHE_BYTES,
        idleTimeoutMs: typeof setInterval === "function" ? (_b = opts.cacheIdleTimeoutMs) !== null && _b !== void 0 ? _b : DEFAULT_CACHE_IDLE_TIMEOUT_MS : 0,
        budget: opts.cacheBudget
      });
    }
    // Drops every unit the file holds, which the next cut of each reads again
    clearCache() {
      var _a;
      this.lines.clearCache();
      this.container.clearCache();
      (_a = this.events) === null || _a === void 0 ? void 0 : _a.clearCache();
      this.eventsUnits.clear();
    }
    // The header, read once for every caller: one caller giving up stops only
    // its own wait, and a read that fails is tried again by the next caller
    getHeader(opts = {}) {
      return raceAbort(this.readHeader(), opts.signal);
    }
    // The reference sequences the walk file holds windows on
    getReferenceSequences(opts = {}) {
      return raceAbort(this.container.sequences(), opts.signal);
    }
    /**
     * The walk file's sequence for `contig` on `sample`, or for `contig` as
     * the file spells it: `chr6` on `GRCh38` is `GRCh38#0#chr6`. Undefined when
     * the file holds neither.
     */
    async getSequenceName(sample, contig, opts = {}) {
      const lookup = await raceAbort(this.readLookup(), opts.signal);
      return resolveRefName(lookup, sample, contig);
    }
    // The units the file holds for a reference sequence, by the file's name
    // for it, in file order; none for a sequence the file lacks
    getUnits(refName, opts = {}) {
      return raceAbort(this.container.units(refName), opts.signal);
    }
    // The length of `refName`, the file's name for it, as the directory or
    // the sequence's table states it; 0 for a sequence the file lacks
    async getSequenceLength(refName, opts = {}) {
      const [length = 0] = await raceAbort(this.container.lengths([refName]), opts.signal);
      return length;
    }
    /**
     * Each reference sequence's length, by the file's name for it, in the
     * directory's order. A directory with `#length` lines states them; for
     * one without, the tables are read together, those near each other by
     * one range request
     */
    async getSequenceLengths(opts = {}) {
      const names = await this.getReferenceSequences(opts);
      const lengths = await raceAbort(this.container.lengths(names), opts.signal);
      return new Map(names.map((name2, k) => {
        var _a;
        return [name2, (_a = lengths[k]) !== null && _a !== void 0 ? _a : 0];
      }));
    }
    // The file's name for `refName` and the reference sample it was read on
    async resolve(refName, opts) {
      var _a, _b;
      const { signal } = opts;
      const header = await this.getHeader({ signal });
      const sample = (_b = (_a = opts.referenceSample) !== null && _a !== void 0 ? _a : header.references[0]) !== null && _b !== void 0 ? _b : "";
      const name2 = await this.getSequenceName(sample, refName, { signal });
      if (name2 === void 0) {
        throw new MissingSequenceError(refName, sample, await this.getReferenceSequences({ signal }));
      }
      return { refName: name2, sample };
    }
    /**
     * The events file's rows for a reference sequence, or undefined where the
     * WalkFile was given no events file. `coarse` reads the sequence's coarse
     * unit alone: its cover rows and its events of 100 kb or more, which draw
     * a whole chromosome. `all` reads its fine unit too, every event of
     * 1,000 bp or more or on the other strand, merged in row order. A
     * haplotype is the number of its line in `getHeader().haplotypes`. The
     * walk file's directory and header and the events file's directory,
     * header and table are read once. Each unit's rows are parsed once and
     * kept within `maxCacheBytes`, `cacheIdleTimeoutMs` and `cacheBudget`, as
     * the units' bytes are; the arrays returned are the caller's own and each
     * row is frozen.
     *
     * Throws EventsPairingError where the events file's `walks:Z:` is not
     * the hash of the walk file's directory
     */
    async getEvents(refName, opts = {}) {
      var _a, _b;
      const { events } = this;
      const { signal } = opts;
      const level = (_a = opts.level) !== null && _a !== void 0 ? _a : "coarse";
      if (level !== "coarse" && level !== "all") {
        throw new TypeError(`getEvents takes level 'coarse' or 'all', not ${JSON.stringify(level)}`);
      } else if (!events) {
        return void 0;
      }
      const [{ refName: name2 }] = await Promise.all([
        this.resolve(refName, opts),
        raceAbort(this.eventsPaired(), signal)
      ]);
      const [header, units, [length = 0]] = await raceAbort(Promise.all([
        this.readHeader(),
        events.units(name2),
        events.lengths([name2])
      ]), signal);
      const coarse = units.find((unit) => unit.kind === "coarse");
      const fine = units.find((unit) => unit.kind === "fine");
      if (!coarse) {
        throw new WalkFormatError(`The events file has no coarse unit for ${name2}`);
      }
      const wanted = level === "all" && fine ? [coarse, fine] : [coarse];
      const unheld = wanted.filter((unit) => !this.eventsUnits.has(unit));
      const fetched = unheld.length > 1 ? events.read(unheld, signal).catch(() => void 0) : void 0;
      const [coarseRows, fineRows] = await Promise.all(wanted.map((unit) => this.eventsUnits.get(unit, signal, async (reading) => {
        await fetched;
        const [rows = []] = await events.read([unit], reading);
        try {
          return parseEventsUnit(rows, {
            refName: name2,
            length,
            kind: unit.kind === "fine" ? "fine" : "coarse",
            haplotypes: header.haplotypes.length
          });
        } catch (error) {
          events.forget(unit);
          throw error;
        }
      })));
      return {
        length,
        cover: [...coarseRows.cover],
        events: mergeEvents(coarseRows.events, (_b = fineRows === null || fineRows === void 0 ? void 0 : fineRows.events) !== null && _b !== void 0 ? _b : [])
      };
    }
    /**
     * What the events file's lines can be folded at, or undefined where the
     * WalkFile was given no events file or it has no lines. Throws
     * EventsPairingError where the events file was built from another walk file
     */
    getLinesHeader(opts = {}) {
      return this.lines.header(opts.signal);
    }
    /**
     * A range's walks as runs to fold at `threshold` bp or more, read from the
     * lines of the events file (lineRuns.ts), which says how they differ from
     * getRunsForRange's. One request reads a sequence's lines whole, so every
     * later range of it, for any haplotypes, reads nothing while they are held.
     *
     * Throws a TypeError without a `threshold`, a RangeError for one under the
     * file's `floor`, a NoLinesError where there is no events file or it has no
     * lines, and an EventsPairingError where it was built from another walk file
     */
    async getLineRunsForRange(refName, start, end, opts) {
      var _a;
      const { threshold } = (_a = opts) !== null && _a !== void 0 ? _a : {};
      if (typeof threshold !== "number" || Number.isNaN(threshold)) {
        throw new TypeError(`getLineRunsForRange needs threshold, the bp its runs are folded at, and was given ${String(threshold)}`);
      }
      checkRange(refName, start, end);
      const { context = WALK_CONTEXT, contained = false } = opts;
      const header = await this.lines.header(opts.signal);
      if (header && threshold < header.floor) {
        throw new RangeError(`The events file's lines hold every change of ${header.floor.toLocaleString("en-US")} bp or more, so their runs can be folded at a threshold of ${header.floor} or more, not ${threshold}`);
      }
      const sequence = await this.lines.read(refName, opts);
      return lineRuns(sequence, { start, end, context, contained, threshold });
    }
    /**
     * The compressed bytes a cut of the range reads when it keeps every walk
     * and expands none: its tiles, their blocks units, its departure blocks,
     * which this reads as the cut does, and the tiles named for their own
     * steps by its records within `attachBp` that leave or rejoin on the
     * window or its context. A cut that keeps fewer walks reads no more, and
     * one that expands walks no more but for their detail units
     */
    async getBytesForRange(refName, start, end, opts = {}) {
      const sequence = await this.resolve(refName, opts);
      return this.bytesFor(sequence.refName, { start, end }, opts);
    }
    async bytesFor(refName, region, opts) {
      const { signal, context = WALK_CONTEXT, attachBp = ATTACH_BP, departureByteBudget = WALK_BUDGETS.departureByteBudget } = opts;
      checkRange(refName, region.start, region.end);
      const drawn = drawnSpan(region, context);
      const units = await this.getUnits(refName, { signal });
      const { tiles, departureBlocks } = windowUnits(units, drawn);
      checkDepartureBytes(departureBlocks, departureByteBudget);
      const tileNames = new Set(tiles.map((u) => u.name));
      const { records, ownTiles } = departureRecords((await this.container.read(departureBlocks, signal)).flat(), drawn, void 0);
      const attachNames = new Set(records.filter((d) => attachesOwnSteps(d, drawn, attachBp)).flatMap((d) => {
        var _a;
        return (_a = ownTiles.get(d)) !== null && _a !== void 0 ? _a : [];
      }));
      const blocks = units.filter((u) => u.kind === "blocks" && tileNames.has(u.name));
      const attached = units.filter((u) => u.kind === "tile" && u.length > 0 && attachNames.has(Number(u.name)) && !tileNames.has(u.name));
      return bytesOf2(tiles) + bytesOf2(blocks) + bytesOf2(departureBlocks) + bytesOf2(attached);
    }
    // Every pass of the reference over the range, by start, from the ref rows
    // of the tiles there: a node the reference passes twice there comes twice
    async getReferenceNodes(refName, start, end, opts = {}) {
      const sequence = await this.resolve(refName, opts);
      return this.referenceNodes(sequence.refName, { start, end }, opts);
    }
    async referenceNodes(refName, region, opts) {
      checkRange(refName, region.start, region.end);
      const tiles = (await this.getUnits(refName, opts)).filter((u) => u.kind === "tile" && overlaps(u, region));
      const read = await this.container.read(tiles, opts.signal);
      return referenceNodes(read.flat().map((line) => line.split("	"))).filter((node) => node.refName === refName && node.end > region.start && node.start < region.end).sort((a, b) => a.start - b.start || a.end - b.end);
    }
    /**
     * The cut of the range: its graph, the nodes it keeps, each walk's
     * fragments and departures over it and the gaps between them, and
     * `tables()`, which makes the graph's tables of all of them
     */
    async getCutForRange(refName, start, end, opts = {}) {
      var _a;
      const { haplotypes, ...rest } = opts;
      const sequence = await this.resolve(refName, opts);
      return this.cut(sequence.refName, { start, end }, {
        ...rest,
        keep: (_a = rest.keep) !== null && _a !== void 0 ? _a : haplotypes ? walksKept(haplotypes, sequence.refName) : void 0
      });
    }
    async cut(refName, region, opts, hooks = {}) {
      return withTries(opts.signal, (tries) => this.cutOnce(refName, region, opts, tries, hooks));
    }
    // One try at the cut, reading in full the walks its choice takes as
    // `tries` sets
    async cutOnce(refName, region, opts, tries, hooks) {
      var _a;
      var _b, _c, _d, _e, _f, _g, _h;
      const { signal, keep, context = WALK_CONTEXT, stepBudget = WALK_BUDGETS.stepBudget, byteBudget = WALK_BUDGETS.byteBudget, departureByteBudget = WALK_BUDGETS.departureByteBudget, attachBp = ATTACH_BP, links = "walked", contained = false, nodeLimit = Infinity, placeholderLimit = Infinity, tableNodeLimit = Infinity, unabridgedNodeLimit = Infinity } = opts;
      checkRange(refName, region.start, region.end);
      const [header, units] = await Promise.all([
        this.getHeader({ signal }),
        this.getUnits(refName, { signal })
      ]);
      const { tile } = header;
      const drawn = drawnSpan(region, context);
      const { tiles, departureBlocks } = windowUnits(units, drawn);
      let tileLines = [];
      const tallied = /* @__PURE__ */ new Map();
      const tallyOf = (k) => {
        var _a2;
        const tally = tallied.has(k) ? tallied.get(k) : tileSteps((_a2 = tileLines[k]) !== null && _a2 !== void 0 ? _a2 : [], keep);
        tallied.set(k, tally);
        return tally;
      };
      const asked = askedOf(opts.unabridged);
      const choice = new InFullChoice({
        asked: opts.unabridged,
        budgets: {
          stepBudget,
          byteBudget,
          readPerKept: READ_STEPS_PER_KEPT,
          inFullSteps: opts.unabridgedStepBudget
        },
        fallback: WALK_BUDGETS,
        drawn,
        baseOf: () => inFullBase(tiles, tileLines, keep, tallyOf),
        tries
      });
      const tileBytesTo = (end) => bytesOf2(tiles.filter((u) => u.start < end + context));
      const checkBytes = (bytesTo, attaching = false) => {
        if (Number.isFinite(byteBudget)) {
          const tooLarge2 = byteBudgetError(bytesTo, byteBudget, region, tile, opts.budgetNames, attaching);
          if (tooLarge2) {
            throw tooLarge2;
          }
        }
      };
      checkBytes(tileBytesTo);
      checkDepartureBytes(departureBlocks, departureByteBudget);
      const reads = new AbortController();
      const stop = () => {
        reads.abort(signal === null || signal === void 0 ? void 0 : signal.reason);
      };
      signal === null || signal === void 0 ? void 0 : signal.throwIfAborted();
      signal === null || signal === void 0 ? void 0 : signal.addEventListener("abort", stop, { once: true });
      const rows = [];
      const attachRows = [];
      const graph = new WalkGraph({
        refName,
        start: region.start,
        end: region.end,
        context,
        sequences: opts.sequences
      }, header.revisited);
      const decodedBy = /* @__PURE__ */ new Map();
      const decodedFor = (unit, name2) => {
        var _a2;
        return ((_a2 = decodedBy.get(unit.offset)) === null || _a2 === void 0 ? void 0 : _a2.some((took) => took(name2))) === true;
      };
      const surely = /* @__PURE__ */ new Set();
      const surelyPlaceholders = Number.isFinite(placeholderLimit) || Number.isFinite(tableNodeLimit) || Number.isFinite(unabridgedNodeLimit) ? /* @__PURE__ */ new Set() : void 0;
      const inFullSteps = { chosen: 0, decoded: 0, decoding: false };
      const heldLimit = () => inFullSteps.chosen > 0 ? Math.min(tableNodeLimit, unabridgedNodeLimit) : tableNodeLimit;
      const surelyHeld = () => {
        var _a2;
        return surely.size + ((_a2 = surelyPlaceholders === null || surelyPlaceholders === void 0 ? void 0 : surelyPlaceholders.size) !== null && _a2 !== void 0 ? _a2 : 0);
      };
      let overNodes;
      const bounds = {
        contained,
        start: region.start - context,
        end: region.end + context
      };
      const filtered = keep !== void 0;
      const unitsOf = (kind) => new Map(units.filter((u) => u.kind === kind).map((u) => [u.name, u]));
      const detailUnits = unitsOf("detail");
      const blocksUnits = unitsOf("blocks");
      const extra = [];
      const bytesWith = (more) => (end) => tileBytesTo(end) + bytesOf2(extra.filter((x) => x.from < end + context).map((x) => x.unit)) + bytesOf2(more.filter((x) => x.from < end + context).map((x) => x.unit));
      const tilePaths = /* @__PURE__ */ new Map();
      const pieceEnds = [];
      const blocksRead = /* @__PURE__ */ new Map();
      const placeholderIds = /* @__PURE__ */ new Map();
      let minted = 0;
      const placeholderId = (name2, start, end) => {
        var _a2, _b2, _c2;
        const byStart = (_a2 = placeholderIds.get(name2)) !== null && _a2 !== void 0 ? _a2 : /* @__PURE__ */ new Map();
        placeholderIds.set(name2, byStart);
        const byEnd = (_b2 = byStart.get(start)) !== null && _b2 !== void 0 ? _b2 : /* @__PURE__ */ new Map();
        byStart.set(start, byEnd);
        const id = (_c2 = byEnd.get(end)) !== null && _c2 !== void 0 ? _c2 : -(minted + 1);
        minted = Math.max(minted, -id);
        byEnd.set(end, id);
        return id;
      };
      let met = [];
      const refs = /* @__PURE__ */ new Map();
      const over = { ...drawn };
      const ownRecords = /* @__PURE__ */ new Map();
      const checkNodes = (chunk, readTo) => {
        var _a2, _b2, _c2, _d2;
        const tableLimit2 = heldLimit();
        if (Number.isFinite(nodeLimit) || Number.isFinite(placeholderLimit) || Number.isFinite(tableLimit2)) {
          surelyKept(chunk, graph.nodes, bounds, surely, surelyPlaceholders);
          if (surely.size > nodeLimit || ((_a2 = surelyPlaceholders === null || surelyPlaceholders === void 0 ? void 0 : surelyPlaceholders.size) !== null && _a2 !== void 0 ? _a2 : 0) > placeholderLimit || surelyHeld() > tableLimit2) {
            surely.clear();
            surelyPlaceholders === null || surelyPlaceholders === void 0 ? void 0 : surelyPlaceholders.clear();
            surelyKept({ nodes: graph.nodes, rows }, graph.nodes, bounds, surely, surelyPlaceholders);
          }
          const tooMany2 = (_d2 = (_b2 = keptNodesError(surely.size, nodeLimit, region, filtered, readTo)) !== null && _b2 !== void 0 ? _b2 : keptNodesError((_c2 = surelyPlaceholders === null || surelyPlaceholders === void 0 ? void 0 : surelyPlaceholders.size) !== null && _c2 !== void 0 ? _c2 : 0, placeholderLimit, region, filtered, readTo)) !== null && _d2 !== void 0 ? _d2 : keptNodesError(surelyHeld(), tableLimit2, region, filtered, readTo);
          if (tooMany2) {
            overNodes = {
              ...surely.size > nodeLimit ? { nodes: surely.size, nodeLimit } : surelyHeld() > tableLimit2 ? { nodes: surelyHeld(), nodeLimit: tableLimit2 } : {},
              counted: { nodes: surely.size, held: surelyHeld() }
            };
            throw tooMany2;
          }
        }
      };
      const addLinks = (pairs) => {
        if (links !== "none") {
          for (let k = 0; k < pairs.length; k += 2) {
            const [a, b] = canonicalLink(pairs[k], pairs[k + 1]);
            graph.addLinkEnds(a, b);
          }
        }
      };
      const placeNodes = (nodes2) => {
        for (const [id, node] of nodes2) {
          graph.placeNode(id, node);
        }
      };
      const place2 = (tileCut, readTo) => {
        placeNodes(tileCut.nodes);
        for (const { id, ...node } of tileCut.revisits) {
          graph.placeNode(id, node);
        }
        graph.addSequences(tileCut.sequences);
        checkNodes(tileCut, readTo);
      };
      const decode = (unit, lines, into, from, only) => {
        var _a2, _b2, _c2, _d2;
        const wanted = (_a2 = only !== null && only !== void 0 ? only : keep) !== null && _a2 !== void 0 ? _a2 : (() => true);
        const earlier = (_b2 = decodedBy.get(unit.offset)) !== null && _b2 !== void 0 ? _b2 : [];
        decodedBy.set(unit.offset, [...earlier, wanted]);
        const tileRows = lines.map((line) => line.split("	"));
        const tileCut = decodeChunk(tileRows, Number(unit.name), (name2) => wanted(name2) && !earlier.some((took) => took(name2)), opts.sequences);
        const { path } = tileCut;
        if (links === "between" && !tilePaths.has(unit.name)) {
          const taken = tileLinks(tileRows, path);
          tilePaths.set(unit.name, { path, rowStarts: taken.rowStarts });
          addLinks(taken.links);
          for (const ends of taken.ends) {
            pieceEnds.push(ends);
          }
        }
        const hull = into === rows ? path.hull(drawn) : void 0;
        over.start = Math.min(over.start, (_c2 = hull === null || hull === void 0 ? void 0 : hull.start) !== null && _c2 !== void 0 ? _c2 : over.start);
        over.end = Math.max(over.end, (_d2 = hull === null || hull === void 0 ? void 0 : hull.end) !== null && _d2 !== void 0 ? _d2 : over.end);
        for (const row of tileCut.rows) {
          into.push(row);
        }
        for (const piece of tileCut.abridged) {
          met.push({ unit, piece, path, tileRows, into, from });
        }
        place2(tileCut, unit.end);
      };
      const readDetails = (run) => readDetailUnits(this.container, run.map((detail) => ({ unit: detail.unit, names: [detail.piece.name] })), reads.signal);
      const tooLarge = (error, kept2) => {
        if (inFullSteps.chosen > 0) {
          choice.overflowed({
            ...kept2,
            decoded: inFullSteps.decoding ? inFullSteps.decoded / inFullSteps.chosen : void 0
          });
        }
        return inFullSteps.chosen > 0 ? new TooLargeInFull(error) : error;
      };
      const decodeDetail = ({ unit, ref, piece, into, pieces, steps: steps2 }, held) => {
        inFullSteps.decoding = true;
        const tileCut = decodeChunk(held, piece.chunkStart, (name2) => name2 === piece.name, opts.sequences, ref);
        const taken = tileCut.rows.filter((row) => pieces.has(keyOf(row)));
        if (taken.length !== pieces.size) {
          throw new WalkFormatError(`${refName}'s detail unit ${unit.name} holds walk rows for ${taken.length} of the ${pieces.size} pieces of ${piece.name} that the cut reads from it`);
        }
        for (const row of taken) {
          const { bp } = row.steps;
          const rowBp = bp === null || bp === void 0 ? void 0 : bp.reduce((sum, stepBp2) => sum + stepBp2, 0);
          const hapBp = pieces.get(keyOf(row));
          if ((bp === null || bp === void 0 ? void 0 : bp.every((stepBp2) => stepBp2 >= 0)) === true && rowBp !== hapBp) {
            throw new WalkFormatError(`${refName}'s detail unit ${unit.name} holds ${rowBp} bp of steps for piece ${row.piece} of ${row.name}, and its abridged row states a hapBp of ${hapBp}`);
          }
          into.push(row);
        }
        place2({ ...tileCut, rows: taken }, piece.chunkStart + tile);
        inFullSteps.decoded += steps2;
        inFullSteps.decoding = false;
      };
      const onDrawn = (span) => span.start < over.end && span.end > over.start;
      const linesOf2 = (held) => {
        var _a2;
        var _b2;
        const lines = /* @__PURE__ */ new Map();
        for (const { name: name2, fragStart, ...piece } of held) {
          const key = `${name2}	${fragStart}`;
          const line = (_b2 = lines.get(key)) !== null && _b2 !== void 0 ? _b2 : [];
          lines.set(key, line);
          line.push(piece);
        }
        for (const row of rows) {
          (_a2 = lines.get(`${row.name}	${row.fragStart}`)) === null || _a2 === void 0 ? void 0 : _a2.push({
            piece: row.piece,
            on: row.span === void 0 || onDrawn({ start: row.span[0], end: row.span[1] })
          });
        }
        return [...lines.values()].map((line) => line.sort((a, b) => a.piece - b.piece));
      };
      const bySpan = (item) => {
        const { name: name2, fragStart, piece, span } = item.piece;
        return { name: name2, fragStart, piece, on: onDrawn(span), item };
      };
      const coresOf = (pieces, others2) => {
        const cores = /* @__PURE__ */ new Map();
        for (const { item, first, last } of betweenDrawn(linesOf2([
          ...pieces.map((read) => ({ ...bySpan(read), on: read.on.first >= 0 })),
          ...others2.map((other) => ({ ...bySpan(other), item: void 0 }))
        ]))) {
          cores.set(item, [
            first ? item.on.first : 0,
            last ? item.on.last : item.blocks.begins.length - 1
          ]);
        }
        return cores;
      };
      const inFullPiece = (item, attaching) => ({
        name: item.piece.name,
        steps: item.piece.abridged.steps,
        detail: detailUnits.get(item.piece.abridged.detail.name),
        tile: attaching ? void 0 : item.unit
      });
      const ownRunsOf = (piece) => {
        var _a2;
        return ((_a2 = ownRecords.get(piece.name)) !== null && _a2 !== void 0 ? _a2 : []).flatMap((d) => {
          const stretch = ownStretch(piece, d);
          return stretch ? [
            {
              ...stretch,
              attached: attachesOwnSteps(d, drawn, attachBp),
              pos: stretch.trailing ? d.leavePos : d.rejoinPos,
              reversed: stretch.trailing ? d.leaveReversed : d.rejoinReversed,
              key: stretch.trailing ? edgeKey(d.name, d.leavePos, d.leaveReversed, d.hapStart) : edgeKey(d.name, d.rejoinPos, d.rejoinReversed, d.hapStart + d.ownBp)
            }
          ] : [];
        });
      };
      const readBlocks = async (wanted) => {
        const unread = wanted.filter((w) => !blocksRead.has(w.unit));
        const fetched = await this.container.read(unread.map((w) => w.unit), reads.signal);
        unread.forEach((w, k) => {
          extra.push(w);
          blocksRead.set(w.unit, fetched[k]);
        });
      };
      const blocksOf = async (items, attaching) => {
        var _a2, _b2, _c2, _d2;
        const tilesMet = /* @__PURE__ */ new Map();
        for (const { unit, from } of items) {
          tilesMet.set(unit, Math.min((_a2 = tilesMet.get(unit)) !== null && _a2 !== void 0 ? _a2 : from, from));
        }
        const wanted = [...tilesMet].map(([tileUnit, from]) => {
          const unit = blocksUnits.get(tileUnit.name);
          if (!unit) {
            throw new WalkFormatError(`${refName}'s unit table lists no blocks unit ${tileUnit.name}, which the abridged rows of that tile need`);
          }
          return { unit, from };
        });
        const unread = wanted.filter((w) => !blocksRead.has(w.unit));
        if (unread.length > 0) {
          checkBytes(bytesWith(unread), attaching);
        }
        await readBlocks(unread);
        const listed2 = /* @__PURE__ */ new Map();
        for (const [k, tileUnit] of [...tilesMet.keys()].entries()) {
          const byPiece = /* @__PURE__ */ new Map();
          for (const line of blocksRead.get(wanted[k].unit)) {
            const cols = line.split("	");
            byPiece.set(pieceKey((_b2 = cols[4]) !== null && _b2 !== void 0 ? _b2 : "", (_c2 = cols[5]) !== null && _c2 !== void 0 ? _c2 : "", (_d2 = cols[6]) !== null && _d2 !== void 0 ? _d2 : ""), cols);
          }
          listed2.set(tileUnit, byPiece);
        }
        return new Map(items.map((item) => {
          var _a3;
          const { name: name2, piece, hapBp } = item.piece;
          const cols = (_a3 = listed2.get(item.unit)) === null || _a3 === void 0 ? void 0 : _a3.get(keyOf(item.piece));
          if (!cols) {
            throw new WalkFormatError(`${refName}'s blocks unit ${item.unit.name} holds no row for piece ${piece} of ${name2}, which its tile abridges`);
          }
          const blocks = parseBlocks(cols);
          const listBp = blocks.before + blocks.bp + blocks.after;
          if (listBp !== hapBp) {
            throw new WalkFormatError(`${refName}'s blocks row of ${name2}, piece ${piece} in tile ${item.unit.name}, adds up to ${listBp} bp, and its abridged row states a hapBp of ${hapBp}`);
          }
          return [item, { ...item, blocks, on: blocksOver(blocks, over) }];
        }));
      };
      const detailOf = (item) => {
        var _a2;
        const { name: name2 } = item.piece.abridged.detail;
        const unit = detailUnits.get(name2);
        if (!unit) {
          throw new WalkFormatError(`${refName}'s unit table lists no detail unit ${name2}, which an abridged row of ${item.piece.name} names`);
        }
        const ref = (_a2 = refs.get(item.unit)) !== null && _a2 !== void 0 ? _a2 : chunkRef(item.tileRows);
        refs.set(item.unit, ref);
        return {
          unit,
          ref,
          piece: item.piece,
          into: item.into,
          pieces: /* @__PURE__ */ new Map(),
          steps: 0
        };
      };
      const resolve = async (attaching) => {
        var _a2, _b2;
        const batch = met;
        met = [];
        const lines = attaching ? [] : linesOf2(batch.map(bySpan));
        const drawnPieces = new Set(betweenDrawn(lines).map((held2) => held2.item));
        const reached = new Set(contained && context > 0 && !attaching ? beforeDrawn(lines) : []);
        const ownRuns2 = new Map(batch.map((item) => [item, ownRunsOf(item.piece)]));
        const built = batch.filter((item) => {
          var _a3;
          const runs = (_a3 = ownRuns2.get(item)) !== null && _a3 !== void 0 ? _a3 : [];
          return drawnPieces.has(item) || runs.some((run) => run.attached) || reached.has(item) && runs.some((run) => run.trailing);
        });
        if (!attaching && asked !== "none" && !tries.noneFit && Number.isFinite(unabridgedNodeLimit)) {
          const held2 = /* @__PURE__ */ new Set();
          const heldPlaceholders = /* @__PURE__ */ new Set();
          surelyKept({ nodes: graph.nodes, rows }, graph.nodes, bounds, held2, heldPlaceholders);
          let placeholders2 = heldPlaceholders.size;
          for (const { blocks: blocks2 } of (await blocksOf(built, false)).values()) {
            placeholders2 += blocksPlaceholders(blocks2, drawn);
          }
          tries.hollowCounted = {
            nodes: held2.size,
            held: held2.size + placeholders2
          };
          tries.noneFit = held2.size + heldPlaceholders.size > unabridgedNodeLimit;
        }
        const reading = choice.choose(built.map((item) => inFullPiece(item, attaching)));
        const expanding = (item) => reading.has(item.piece.name);
        const inFull = built.filter(expanding);
        const details = /* @__PURE__ */ new Map();
        for (const item of inFull) {
          const { name: name2 } = item.piece.abridged.detail;
          const detail = (_a2 = details.get(name2)) !== null && _a2 !== void 0 ? _a2 : detailOf(item);
          details.set(name2, detail);
          detail.pieces.set(keyOf(item.piece), item.piece.hapBp);
          detail.steps += item.piece.abridged.steps;
          inFullSteps.chosen += item.piece.abridged.steps;
        }
        const builtSet = new Set(built);
        const blocks = await blocksOf(attaching ? [] : batch.filter((item) => !expanding(item) && (asked === "none" || builtSet.has(item))), attaching);
        const fromBlocks = built.flatMap((item) => {
          var _a3;
          const read = blocks.get(item);
          return read ? [{ read, runs: (_a3 = ownRuns2.get(item)) !== null && _a3 !== void 0 ? _a3 : [] }] : [];
        });
        const cores = coresOf(fromBlocks.map(({ read }) => read), inFull);
        const wanted = [...details.values()];
        const held = /* @__PURE__ */ new Map();
        const progress = { decoded: 0 };
        try {
          await readInOrder(touchingRuns(wanted, DETAIL_READ_BYTES), DETAIL_READS, reads.signal, readDetails, (run, fetched) => {
            var _a3;
            run.forEach((detail, k) => {
              var _a4;
              return held.set(detail, (_a4 = fetched[k]) !== null && _a4 !== void 0 ? _a4 : []);
            });
            for (let detail = wanted[progress.decoded]; detail && held.has(detail); detail = wanted[progress.decoded]) {
              progress.decoding = detail;
              progress.decoded++;
              decodeDetail(detail, split((_a3 = held.get(detail)) !== null && _a3 !== void 0 ? _a3 : []));
              held.delete(detail);
              progress.decoding = void 0;
            }
          });
        } catch (error) {
          throw error instanceof RegionTooLargeError || error instanceof DetailUnread || reads.signal.aborted ? error : new DetailUnread((progress.decoding ? [progress.decoding] : wanted.slice(progress.decoded)).map((detail) => detail.piece.name), error);
        }
        const starts = attaching ? pieceStarts(attachRows) : pieceStarts(rows);
        for (const { piece } of batch) {
          starts.set(keyOf(piece), piece.hapOffset);
        }
        for (const { piece, unit } of batch) {
          const next = starts.get(pieceKey(piece.name, piece.fragStart, piece.piece + 1));
          const pieceEnd = piece.hapOffset + piece.hapBp;
          if (next !== void 0 && next !== pieceEnd) {
            throw new WalkFormatError(`${refName}'s abridged row of ${piece.name}, piece ${piece.piece} in tile ${unit.name}, ends at ${pieceEnd} on its contig, and the line's next piece starts at ${next}`);
          }
        }
        for (const { read, runs } of fromBlocks) {
          const { piece } = read;
          for (const run of runs) {
            const listed2 = run.trailing ? read.blocks.after : read.blocks.before;
            if (listed2 !== run.end - run.start) {
              throw new WalkFormatError(`${refName}'s blocks row of ${piece.name}, piece ${piece.piece} in tile ${read.unit.name}, ${run.trailing ? "ends" : "starts"} with ${listed2} bp off the reference, and a departure record's own steps there are ${run.end - run.start} bp by its abridged row`);
            }
          }
          const made = unloadedRow(piece, read.blocks, read.path, over, cores.get(read), (start, end) => placeholderId(piece.name, start, end));
          read.into.push(made.row);
          placeNodes(made.nodes);
          checkNodes({ nodes: made.nodes, rows: [made.row] }, read.unit.end);
        }
        const unbuilt = new Set(batch);
        for (const item of built) {
          unbuilt.delete(item);
          if (attaching && !expanding(item)) {
            const { piece } = item;
            const made = ownRunsRow(piece, ((_b2 = ownRuns2.get(item)) !== null && _b2 !== void 0 ? _b2 : []).filter((run) => run.attached), item.path, (start, end) => placeholderId(piece.name, start, end));
            item.into.push(made.row);
            placeNodes(made.nodes);
          }
        }
        for (const item of attaching ? [] : unbuilt) {
          item.into.push(bpRow(item.piece));
        }
      };
      const overBytes = (more, attach) => Number.isFinite(byteBudget) && byteBudgetError(bytesWith(more), byteBudget, region, tile, opts.budgetNames, attach) !== void 0;
      const noEarlierRefusal = (read, all, records, ownTiles) => {
        var _a2, _b2, _c2, _d2;
        const blocks = tiles.filter((_, k) => {
          var _a3;
          return ((_a3 = all[k]) === null || _a3 === void 0 ? void 0 : _a3.blocks) === true;
        }).map((unit) => ({ unit: blocksUnits.get(unit.name), from: unit.start }));
        const unread = blocks.flatMap(({ unit, from }) => unit && !blocksRead.has(unit) ? [{ unit, from }] : []);
        const attaching = /* @__PURE__ */ new Map();
        const decoded = new Set(tiles.map((unit) => unit.offset));
        const tilesNamed = /* @__PURE__ */ new Map();
        for (const unit of units) {
          if (unit.kind === "tile" && unit.length > 0) {
            const start = Number(unit.name);
            tilesNamed.set(start, [...(_a2 = tilesNamed.get(start)) !== null && _a2 !== void 0 ? _a2 : [], unit]);
          }
        }
        for (const d of records) {
          if (attachesOwnSteps(d, bounds, attachBp)) {
            const from = Math.min(d.leavePos, d.rejoinPos, region.end + context - 1);
            for (const start of (_b2 = ownTiles.get(d)) !== null && _b2 !== void 0 ? _b2 : []) {
              for (const unit of (_c2 = tilesNamed.get(start)) !== null && _c2 !== void 0 ? _c2 : []) {
                if (!decoded.has(unit.offset)) {
                  attaching.set(unit, Math.min((_d2 = attaching.get(unit)) !== null && _d2 !== void 0 ? _d2 : from, from));
                }
              }
            }
          }
        }
        const fetching = [...attaching].map(([unit, from]) => ({ unit, from }));
        const nodesFit = () => !Number.isFinite(nodeLimit) && !Number.isFinite(tableNodeLimit) || fetching.length === 0 && read.slice(0, tiles.length).reduce((ids, lines) => tileNodeIds(lines, ids), /* @__PURE__ */ new Set()).size <= Math.min(nodeLimit, tableNodeLimit);
        const placeholdersFit = !Number.isFinite(placeholderLimit) && !Number.isFinite(tableNodeLimit) || fetching.length === 0 && all.every((t) => (t === null || t === void 0 ? void 0 : t.blocks) === false);
        const held = all.reduce((sum, t) => {
          var _a3, _b3;
          return {
            n: sum.n + ((_a3 = t === null || t === void 0 ? void 0 : t.n) !== null && _a3 !== void 0 ? _a3 : 0),
            interior: sum.interior + ((_b3 = t === null || t === void 0 ? void 0 : t.interior) !== null && _b3 !== void 0 ? _b3 : 0)
          };
        }, { n: 0, interior: 0 });
        return all.every((t) => t !== void 0) && blocks.every(({ unit }) => unit !== void 0) && readSteps(held) <= stepBudget * READ_STEPS_PER_KEPT && !(unread.length > 0 && overBytes(unread, false)) && !(fetching.length > 0 && overBytes([...unread, ...fetching], true)) && placeholdersFit && nodesFit();
      };
      const earlyRefusal = async (read, records, ownTiles) => {
        const counted2 = tiles.map((unit, k) => unit.start > drawn.start && unit.end < drawn.end ? tallyOf(k) : "edge");
        const rowSteps = counted2.map((tally) => tally === "edge" ? void 0 : tally === null || tally === void 0 ? void 0 : tally.kept);
        const kept2 = rowSteps.reduce((sum, n) => sum + (n !== null && n !== void 0 ? n : 0), 0);
        const all = () => tiles.map((_, k) => tallyOf(k));
        const refusal3 = (steps2, whole = []) => surelyKeptError(tiles.map((unit, k) => {
          var _a2;
          const { start, end, share } = drawnPart(unit, drawn);
          const count2 = steps2[k];
          return count2 === void 0 ? unit : counted2[k] === "edge" ? {
            start,
            end,
            steps: count2,
            likely: count2 + ((_a2 = whole[k]) !== null && _a2 !== void 0 ? _a2 : 0) * share
          } : { ...unit, steps: count2 };
        }), stepBudget, region, context, filtered);
        const fromBlocks = async () => {
          const tallies = all();
          const abridging = tiles.flatMap((windowTile, k) => {
            var _a2;
            const unit = blocksUnits.get(windowTile.name);
            return ((_a2 = tallies[k]) === null || _a2 === void 0 ? void 0 : _a2.blocks) === true && unit ? [{ unit, from: windowTile.start, k }] : [];
          });
          const builtOf = async () => {
            await readBlocks(abridging);
            return abridging.map(({ unit, k }) => {
              var _a2;
              return blocksSteps(read[k], (_a2 = blocksRead.get(unit)) !== null && _a2 !== void 0 ? _a2 : [], bounds, keep);
            });
          };
          const built = noEarlierRefusal(read, tallies, records, ownTiles) ? await builtOf() : void 0;
          const steps2 = [...rowSteps];
          abridging.forEach(({ k }, i) => {
            var _a2, _b2;
            steps2[k] = ((_a2 = steps2[k]) !== null && _a2 !== void 0 ? _a2 : 0) + ((_b2 = built === null || built === void 0 ? void 0 : built[i]) !== null && _b2 !== void 0 ? _b2 : 0);
          });
          return (built === null || built === void 0 ? void 0 : built.every((n) => n !== void 0)) === true ? refusal3(steps2, tallies.map((tally) => tally === null || tally === void 0 ? void 0 : tally.kept)) : void 0;
        };
        const statedSteps = tiles.reduce((sum, _, k) => sum + statedAbridgedSteps(read[k], keep), 0);
        const likelyInFull = () => tiles.reduce((sum, unit, k) => {
          var _a2;
          var _b2;
          return sum + (((_b2 = (_a2 = tallyOf(k)) === null || _a2 === void 0 ? void 0 : _a2.kept) !== null && _b2 !== void 0 ? _b2 : 0) + statedAbridgedSteps(read[k], keep)) * drawnPart(unit, drawn).share;
        }, 0);
        return kept2 > stepBudget ? noEarlierRefusal(read, all(), records, ownTiles) ? refusal3(rowSteps) : void 0 : kept2 + statedSteps > stepBudget && (asked === "none" || likelyInFull() > stepBudget) ? fromBlocks() : void 0;
      };
      let cut;
      try {
        const jumps = links === "between" ? tiles.flatMap((windowTile) => {
          const unit = blocksUnits.get(windowTile.name);
          return unit ? [{ unit, from: windowTile.start, windowTile }] : [];
        }) : [];
        checkBytes(bytesWith(jumps));
        const read = await this.container.read([...tiles, ...departureBlocks, ...jumps.map((x) => x.unit)], reads.signal);
        (_a = hooks.fetched) === null || _a === void 0 ? void 0 : _a.call(hooks);
        const tilesAndRecords = tiles.length + departureBlocks.length;
        tileLines = read.slice(0, tiles.length);
        jumps.forEach((x, k) => {
          extra.push(x);
          blocksRead.set(x.unit, read[tilesAndRecords + k]);
        });
        const { records, ownTiles } = departureRecords(read.slice(tiles.length, tilesAndRecords).flat(), drawn, keep);
        for (const d of records) {
          if (d.ownBp > 0) {
            const held = (_b = ownRecords.get(d.name)) !== null && _b !== void 0 ? _b : [];
            ownRecords.set(d.name, held);
            held.push(d);
          }
        }
        const early = Number.isFinite(stepBudget) ? await earlyRefusal(read, records, ownTiles) : void 0;
        if (early) {
          throw early;
        }
        tiles.forEach((unit, k) => {
          decode(unit, read[k], rows, unit.start);
        });
        for (const { unit, windowTile } of jumps) {
          const { path, rowStarts } = tilePaths.get(windowTile.name);
          for (const line of blocksRead.get(unit)) {
            const piece = blockLinks(line.split("	"), path, rowStarts);
            addLinks(piece.links);
            pieceEnds.push(piece.ends);
          }
        }
        await resolve(false);
        const tooManyRead = stepBudgetError(rows, stepBudget, READ_STEPS_PER_KEPT, region, tile, filtered, opts.budgetNames);
        if (tooManyRead) {
          throw tooManyRead;
        }
        const joined = joinPieces(rows);
        const cutOptions = {
          contained,
          context,
          attachBp,
          squeeze: squeezer(header.holes, refName),
          drawn: bounds,
          placeholder: placeholderId,
          links: links !== "none"
        };
        const fetches = /* @__PURE__ */ new Map();
        const tilesOwning = attachTiles(units);
        for (const departure of unattachedRecords(joined, graph.nodes, records, cutOptions)) {
          const { name: name2 } = departure;
          const from = Math.min(departure.leavePos, departure.rejoinPos, region.end + context - 1);
          for (const unit of tilesOwning((_c = ownTiles.get(departure)) !== null && _c !== void 0 ? _c : [])) {
            if (!decodedFor(unit, name2)) {
              const wanting = fetches.get(unit);
              fetches.set(unit, {
                names: ((_d = wanting === null || wanting === void 0 ? void 0 : wanting.names) !== null && _d !== void 0 ? _d : /* @__PURE__ */ new Set()).add(name2),
                from: Math.min((_e = wanting === null || wanting === void 0 ? void 0 : wanting.from) !== null && _e !== void 0 ? _e : from, from)
              });
            }
          }
        }
        if (fetches.size > 0) {
          const fetching = [...fetches].map(([unit, { from }]) => ({
            unit,
            from
          }));
          checkBytes(bytesWith(fetching), true);
          const fetched = await this.container.read([...fetches.keys()], reads.signal);
          for (const [k, [unit, { names, from }]] of [...fetches].entries()) {
            extra.push(fetching[k]);
            decode(unit, fetched[k], attachRows, from, (name2) => names.has(name2));
          }
          await resolve(true);
        }
        cut = walkCut(joined, graph.nodes, refName, records, {
          ...cutOptions,
          attach: joinPieces(attachRows)
        });
      } catch (error) {
        reads.abort();
        throw error instanceof RegionTooLargeError ? tooLarge(error, overNodes) : error;
      } finally {
        signal === null || signal === void 0 ? void 0 : signal.removeEventListener("abort", stop);
      }
      const nodes = keptNodes(cut.kept);
      const tableLimit = heldLimit();
      const placeholders = cut.kept.size - nodes;
      const tooMany = (_h = (_g = (_f = keptStepsError(cut.fragments, cut.departures, stepBudget, region, filtered)) !== null && _f !== void 0 ? _f : keptNodesError(nodes, nodeLimit, region, filtered)) !== null && _g !== void 0 ? _g : keptNodesError(placeholders, placeholderLimit, region, filtered)) !== null && _h !== void 0 ? _h : keptNodesError(cut.kept.size, tableLimit, region, filtered);
      if (tooMany) {
        const read = choice.reading;
        const stepsOf3 = (walks) => walks.reduce((sum, walk) => {
          var _a2, _b2;
          var _c2, _d2;
          return {
            all: sum.all + ((_c2 = (_a2 = walk.ids) === null || _a2 === void 0 ? void 0 : _a2.length) !== null && _c2 !== void 0 ? _c2 : 0),
            inFull: sum.inFull + (read.has(walk.name) ? (_d2 = (_b2 = walk.ids) === null || _b2 === void 0 ? void 0 : _b2.length) !== null && _d2 !== void 0 ? _d2 : 0 : 0)
          };
        }, { all: 0, inFull: 0 });
        const steps2 = stepsOf3([
          ...cut.fragments,
          ...cut.departures.map((d) => {
            var _a2;
            return { name: d.name, ids: (_a2 = d.steps) === null || _a2 === void 0 ? void 0 : _a2.ids };
          })
        ]);
        const ratio = Math.max(steps2.all / stepBudget, nodes / nodeLimit, cut.kept.size / tableLimit);
        throw tooLarge(tooMany, {
          over: ratio,
          kept: steps2.all,
          counted: { nodes, held: cut.kept.size },
          ...read.size > 0 ? { placed: placedSteps(cut.fragments, cut.departures, drawn) } : {},
          ...nodes > nodeLimit ? { nodes, nodeLimit } : cut.kept.size > tableLimit ? { nodes: cut.kept.size, nodeLimit: tableLimit } : {},
          ...steps2.all / stepBudget >= ratio ? { inFull: steps2.inFull, limit: stepBudget } : {}
        });
      }
      addLinks(cut.links);
      addLinks(piecesJoined(pieceEnds));
      choice.kept({ nodes, held: cut.kept.size }, {
        nodes: nodeLimit,
        held: Math.min(tableNodeLimit, unabridgedNodeLimit)
      });
      const { kept, fragments, departures } = cut;
      const abridged = choice.result(placeholders === 0 ? [] : hollowWalks2(fragments, departures, graph.nodes), [...fragments, ...departures].map((walk) => walk.name).filter((name2) => name2 !== refName), { refName, ...region, context, contained, attachBp }, () => placedSteps(fragments, departures, drawn));
      return {
        refName,
        abridged,
        graph,
        kept,
        fragments,
        departures,
        get gaps() {
          return cut.gapsOf();
        },
        placeholders,
        tables: () => graph.tables(kept, fragments, departures, cut.gapsOf())
      };
    }
    /**
     * How many of the file's haplotypes step each node and link over the range,
     * and how often, read as a cut that keeps every walk reads, with the same
     * `context`, `contained`, `attachBp`, budgets and `unabridged`, which
     * chooses the walks read in full as a cut with no node limit does before it
     * reads any. It counts each
     * piece the cut builds whole, and each piece holding the own steps of a
     * record the cut attaches, while it decodes the rows, keeping no step and
     * building no graph. Every count states why it may fall short, or that it
     * is exact (docs/counts.md)
     */
    async getCountsForRange(refName, start, end, opts = {}) {
      const sequence = await this.resolve(refName, opts);
      return withTries(opts.signal, (tries) => this.counts(sequence.refName, { start, end }, opts, tries));
    }
    async counts(refName, region, opts, tries) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
      const { signal, context = WALK_CONTEXT, contained = false, stepBudget = WALK_BUDGETS.stepBudget, byteBudget = WALK_BUDGETS.byteBudget, departureByteBudget = WALK_BUDGETS.departureByteBudget, attachBp = ATTACH_BP } = opts;
      const asked = askedOf(opts.unabridged);
      checkRange(refName, region.start, region.end);
      checkSameAs(opts.unabridged, {
        refName,
        ...region,
        context,
        contained,
        attachBp
      });
      const [header, units, sequences] = await Promise.all([
        this.getHeader({ signal }),
        this.getUnits(refName, { signal }),
        this.getReferenceSequences({ signal })
      ]);
      const drawn = drawnSpan(region, context);
      const { tiles, departureBlocks } = windowUnits(units, drawn);
      const unitsOf = (kind) => new Map(units.filter((u) => u.kind === kind).map((u) => [u.name, u]));
      const blocksUnits = unitsOf("blocks");
      const detailUnits = unitsOf("detail");
      const extra = [];
      const checkBytes = (more2, attaching = false) => {
        const bytesTo = (end) => bytesOf2(tiles.filter((u) => u.start < end + context)) + bytesOf2(extra.filter((x) => x.from < end + context).map((x) => x.unit)) + bytesOf2(more2.filter((x) => x.from < end + context).map((x) => x.unit));
        const tooLarge = Number.isFinite(byteBudget) ? countBytesError(bytesTo, byteBudget, region, header.tile, opts.budgetNames, attaching) : void 0;
        if (tooLarge) {
          throw tooLarge;
        }
        for (const x of more2) {
          extra.push(x);
        }
      };
      const blocksOf = (tileUnits2) => tileUnits2.flatMap((tileUnit) => {
        const unit = blocksUnits.get(tileUnit.name);
        return unit ? [{ unit, from: tileUnit.start }] : [];
      });
      const prefetched = asked === "none" ? blocksOf(tiles) : [];
      checkBytes(prefetched);
      checkDepartureBytes(departureBlocks, departureByteBudget);
      const read = await this.container.read([...tiles, ...departureBlocks, ...prefetched.map((x) => x.unit)], signal);
      const { records, ownTiles } = departureRecords(read.slice(tiles.length, tiles.length + departureBlocks.length).flat(), drawn, void 0);
      const listed2 = new Map(prefetched.map((x, k) => [
        x.unit,
        read[tiles.length + departureBlocks.length + k]
      ]));
      const tally = new WalkTally([
        .../* @__PURE__ */ new Set([
          ...sequences.map(panSNHaplotypeOrSample),
          ...header.haplotypes
        ])
      ], header.revisited === 0);
      const parsed = tiles.map((unit, k) => tally.tile(split(read[k]), Number(unit.name), true));
      const over = { ...drawn };
      for (const unit of parsed) {
        const hull = unit.r.path.hull(drawn);
        over.start = Math.min(over.start, (_a = hull === null || hull === void 0 ? void 0 : hull.start) !== null && _a !== void 0 ? _a : over.start);
        over.end = Math.max(over.end, (_b = hull === null || hull === void 0 ? void 0 : hull.end) !== null && _b !== void 0 ? _b : over.end);
      }
      for (const unit of parsed) {
        tally.placeReference(unit, over);
      }
      const onOver = (span) => span.start < over.end && span.end > over.start;
      const attached = records.filter((d) => attachesOwnSteps(d, drawn, attachBp));
      const ownOf = /* @__PURE__ */ new Map();
      for (const d of attached) {
        const held = (_c = ownOf.get(d.name)) !== null && _c !== void 0 ? _c : [];
        ownOf.set(d.name, held);
        held.push(d);
      }
      const holdsOwn = (name2, start, end) => {
        var _a2;
        return ((_a2 = ownOf.get(name2)) !== null && _a2 !== void 0 ? _a2 : []).some((d) => start < d.hapStart + d.ownBp && end > d.hapStart);
      };
      const pieces = parsed.flatMap((unit, k) => [
        ...unit.walks.map((walk) => ({ unit, tile: tiles[k], walk })),
        ...unit.abridged.map((moved) => ({ unit, tile: tiles[k], moved }))
      ]);
      const lines = /* @__PURE__ */ new Map();
      for (const item of pieces) {
        const { name: name2, fragStart, piece, span } = (_d = item.walk) !== null && _d !== void 0 ? _d : item.moved;
        const key = pieceKey(name2, fragStart, "");
        const line = (_e = lines.get(key)) !== null && _e !== void 0 ? _e : [];
        lines.set(key, line);
        line.push({ piece, on: onOver(span), item });
      }
      const inOrder2 = [...lines.values()].map((line) => line.sort((a, b) => a.piece - b.piece));
      const chosen = new Set(betweenDrawn(inOrder2).map((held) => held.item));
      for (const item of contained && context > 0 ? beforeDrawn(inOrder2) : []) {
        chosen.add(item);
      }
      for (const item of pieces) {
        const { name: name2, hapOffset } = (_f = item.walk) !== null && _f !== void 0 ? _f : item.moved;
        if (ownOf.has(name2) && !chosen.has(item)) {
          const bp = item.walk ? tally.walk(item.unit, item.walk, false) : item.moved.hapBp;
          if (holdsOwn(name2, hapOffset, hapOffset + bp)) {
            chosen.add(item);
          }
        }
      }
      const rowSteps = parsed.flatMap((unit) => unit.walks.map(({ n, interior, name: name2 }) => ({
        n,
        interior,
        name: name2,
        chunkStart: unit.start
      })));
      const tooManyRead = countStepsError(rowSteps, stepBudget, READ_STEPS_PER_KEPT, region, header.tile, opts.budgetNames);
      if (tooManyRead) {
        throw tooManyRead;
      }
      const choice = new InFullChoice({
        asked: opts.unabridged,
        budgets: {
          stepBudget,
          byteBudget,
          readPerKept: READ_STEPS_PER_KEPT,
          inFullSteps: opts.unabridgedStepBudget
        },
        fallback: WALK_BUDGETS,
        drawn,
        baseOf: () => inFullBase(tiles, read.slice(0, tiles.length), void 0),
        tries
      });
      const detailsOf = (wanted) => {
        var _a2;
        const reading = choice.choose(wanted.map(({ moved, tile }) => ({
          name: moved.name,
          steps: moved.abridged.steps,
          detail: detailUnits.get(moved.abridged.detail.name),
          tile
        })));
        const details2 = /* @__PURE__ */ new Map();
        for (const { unit, moved: abridged } of wanted) {
          const { name: name2 } = abridged.abridged.detail;
          const detail = detailUnits.get(name2);
          if (detail && reading.has(abridged.name)) {
            const held = (_a2 = details2.get(name2)) !== null && _a2 !== void 0 ? _a2 : {
              unit: detail,
              tile: unit,
              pieces: /* @__PURE__ */ new Map()
            };
            details2.set(name2, held);
            held.pieces.set(keyOf(abridged), abridged);
          }
        }
        return [...details2.values()];
      };
      const namesIn = (details2) => [
        ...new Set(details2.flatMap(({ pieces: given }) => Array.from(given.values(), (piece) => piece.name)))
      ];
      const readDetails = (details2) => readDetailUnits(this.container, details2.map((detail) => ({
        unit: detail.unit,
        names: namesIn([detail])
      })), signal);
      const countDetails = (details2, unitLines2) => {
        details2.forEach((detail, k) => {
          const { unit, tile, pieces: given } = detail;
          try {
            const held = tally.detail(split(unitLines2[k]), tile);
            const taken = held.walks.filter((walk) => given.has(keyOf(walk)));
            if (taken.length !== given.size) {
              throw new WalkFormatError(`${refName}'s detail unit ${unit.name} holds walk rows for ${taken.length} of the ${given.size} pieces that the counts read from it`);
            }
            for (const walk of taken) {
              const bp = tally.walk(held, walk, true);
              const hapBp = given.get(keyOf(walk)).hapBp;
              if (bp !== hapBp) {
                throw new WalkFormatError(`${refName}'s detail unit ${unit.name} holds ${bp} bp of steps for piece ${walk.piece} of ${walk.name}, and its abridged row states a hapBp of ${hapBp}`);
              }
            }
          } catch (error) {
            throw new DetailUnread(namesIn([detail]), error);
          }
        });
        return new Set(details2.flatMap(({ pieces: given }) => [...given.values()]));
      };
      const abridgedChosen = pieces.flatMap((item) => item.moved && chosen.has(item) ? [{ unit: item.unit, tile: item.tile, moved: item.moved }] : []);
      const details = detailsOf(abridgedChosen);
      const expanded = new Set(details.flatMap(({ pieces: given }) => [...given.values()]));
      const fromBlocks = abridgedChosen.filter((item) => !expanded.has(item.moved));
      const blocksWanted = asked === "none" ? [] : blocksOf([...new Set(fromBlocks.map((item) => item.tile))]);
      checkBytes(blocksWanted);
      signal === null || signal === void 0 ? void 0 : signal.throwIfAborted();
      const [more, blocksLines] = await Promise.all([
        readDetails(details),
        this.container.read(blocksWanted.map((x) => x.unit), signal)
      ]);
      blocksWanted.forEach((x, k) => {
        listed2.set(x.unit, blocksLines[k]);
      });
      const starts = /* @__PURE__ */ new Map();
      for (const item of pieces) {
        const held = (_g = item.walk) !== null && _g !== void 0 ? _g : item.moved;
        starts.set(keyOf(held), held.hapOffset);
      }
      for (const { moved: abridged, tile } of pieces.flatMap((item) => item.moved ? [{ moved: item.moved, tile: item.tile }] : [])) {
        const next = starts.get(pieceKey(abridged.name, abridged.fragStart, abridged.piece + 1));
        const pieceEnd = abridged.hapOffset + abridged.hapBp;
        if (next !== void 0 && next !== pieceEnd) {
          throw new WalkFormatError(`${refName}'s abridged row of ${abridged.name}, piece ${abridged.piece} in tile ${tile.name}, ends at ${pieceEnd} on its contig, and the line's next piece starts at ${next}`);
        }
      }
      for (const unit of parsed) {
        for (const reference of unit.references) {
          if (reference.to > reference.from && onOver({
            start: unit.r.path.starts[reference.from],
            end: unit.r.path.end(reference.to - 1)
          })) {
            tally.countReference(unit, reference);
          }
        }
      }
      for (const item of pieces) {
        if (item.walk && chosen.has(item)) {
          tally.walk(item.unit, item.walk, true);
        }
      }
      countDetails(details, more);
      const blocksRows = /* @__PURE__ */ new Map();
      for (const { moved: abridged, tile, unit } of fromBlocks) {
        const blocksUnit = blocksUnits.get(tile.name);
        const byPiece = (_h = blocksRows.get(tile)) !== null && _h !== void 0 ? _h : new Map(split(blocksUnit ? (_j = listed2.get(blocksUnit)) !== null && _j !== void 0 ? _j : [] : []).map((cols2) => {
          var _a2, _b2, _c2;
          return [
            pieceKey((_a2 = cols2[4]) !== null && _a2 !== void 0 ? _a2 : "", (_b2 = cols2[5]) !== null && _b2 !== void 0 ? _b2 : "", (_c2 = cols2[6]) !== null && _c2 !== void 0 ? _c2 : ""),
            cols2
          ];
        }));
        blocksRows.set(tile, byPiece);
        const cols = byPiece.get(keyOf(abridged));
        if (!cols) {
          throw new WalkFormatError(`${refName}'s blocks unit ${tile.name} holds no row for piece ${abridged.piece} of ${abridged.name}, which its tile abridges`);
        }
        const blocks = parseBlocks(cols);
        const listBp = blocks.before + blocks.bp + blocks.after;
        if (listBp !== abridged.hapBp) {
          throw new WalkFormatError(`${refName}'s blocks row of ${abridged.name}, piece ${abridged.piece} in tile ${tile.name}, adds up to ${listBp} bp, and its abridged row states a hapBp of ${abridged.hapBp}`);
        }
        tally.blocks(unit, abridged, blocks);
      }
      const windowTiles = new Set(tiles.map((u) => u.name));
      const tileUnits = new Map(units.filter((u) => u.kind === "tile" && u.length > 0).map((u) => [Number(u.name), u]));
      const fetches = /* @__PURE__ */ new Map();
      for (const d of attached) {
        const from = Math.min(d.leavePos, d.rejoinPos, region.end + context - 1);
        for (const unit of ((_k = ownTiles.get(d)) !== null && _k !== void 0 ? _k : []).flatMap((start) => {
          const held = tileUnits.get(start);
          return held ? [held] : [];
        })) {
          if (!windowTiles.has(unit.name)) {
            const wanting = fetches.get(unit);
            fetches.set(unit, {
              names: ((_l = wanting === null || wanting === void 0 ? void 0 : wanting.names) !== null && _l !== void 0 ? _l : /* @__PURE__ */ new Set()).add(d.name),
              from: Math.min((_m = wanting === null || wanting === void 0 ? void 0 : wanting.from) !== null && _m !== void 0 ? _m : from, from)
            });
          }
        }
      }
      const fetching = [...fetches].map(([unit, { from }]) => ({ unit, from }));
      checkBytes(fetching, true);
      signal === null || signal === void 0 ? void 0 : signal.throwIfAborted();
      const fetched = await this.container.read(fetching.map((x) => x.unit), signal);
      const owned = [...fetches.values()].flatMap(({ names }, k) => {
        const unit = tally.tile(split(fetched[k]), Number(fetching[k].unit.name), false);
        for (const walk of unit.walks) {
          if (names.has(walk.name) && holdsOwn(walk.name, walk.hapOffset, walk.hapOffset + tally.walk(unit, walk, false))) {
            tally.walk(unit, walk, true);
          }
        }
        return unit.abridged.filter((abridged) => names.has(abridged.name) && holdsOwn(abridged.name, abridged.hapOffset, abridged.hapOffset + abridged.hapBp)).map((moved) => ({ unit, moved }));
      });
      const ownDetails = detailsOf(owned);
      signal === null || signal === void 0 ? void 0 : signal.throwIfAborted();
      const loaded = countDetails(ownDetails, await readDetails(ownDetails));
      for (const { moved } of owned) {
        if (!loaded.has(moved)) {
          tally.unread(moved);
        }
      }
      tally.departures(records);
      return tally.result();
    }
    /**
     * The graph under the range as tables: the reference sample's sequence
     * over it, with `context` bp either side, and the walks of the haplotypes
     * asked for, every one by default; `refName` names the sequence as the
     * file does, `sequences` holds the nodes' bases when asked for, and `holes`
     * are the stretches of the sequence that no line of the reference covers.
     */
    async getGraphForRange(refName, start, end, opts = {}) {
      const { haplotypes, ...rest } = opts;
      const sequence = await this.resolve(refName, opts);
      const cut = await this.cut(sequence.refName, { start, end }, { ...rest, keep: walksKept(haplotypes, sequence.refName) });
      const { holes } = await this.getHeader(opts);
      return {
        tables: cut.tables(),
        refName: sequence.refName,
        sample: sequence.sample,
        sequences: opts.sequences === true ? cut.graph.sequences : void 0,
        abridged: cut.abridged,
        holes: holesOf(holes, sequence.refName)
      };
    }
    /**
     * The walks of a cut of the range, with the same `context`, `contained`,
     * `attachBp` and `unabridged`, as runs (walkRuns.ts), read from the rows
     * without decoding a step: each walk row's route choices, each abridged
     * piece of a walk read in full from its detail unit and any other's blocks
     * row, from the tiles and departure blocks over the window and its context,
     * those tiles' blocks units and the detail units, with no attach tile. It
     * chooses the walks it reads in full as a cut does before it reads a detail
     * unit, and `abridged` states what it left hollow. Its walks are the
     * reference's and those of the `haplotypes` asked for, every one by
     * default. It refuses a file whose
     * header does not state revisited:i:0 with a RunsRefusedError, so its
     * `revisited` is always 0, and a window past the byte budgets as a cut
     * does; it never refuses on a step budget, node limit or placeholder
     * limit.
     */
    async getRunsForRange(refName, start, end, opts = {}) {
      const { haplotypes, ...rest } = opts;
      const sequence = await this.resolve(refName, opts);
      return withTries(opts.signal, (tries) => this.runs(sequence.refName, { start, end }, { ...rest, keep: walksKept(haplotypes, sequence.refName) }, tries));
    }
    async runs(refName, region, opts, tries) {
      var _a, _b;
      var _c, _d, _e, _f, _g, _h, _j, _k;
      const { signal, keep, context = WALK_CONTEXT, contained = false, attachBp = ATTACH_BP, stepBudget = WALK_BUDGETS.stepBudget, byteBudget = WALK_BUDGETS.byteBudget, departureByteBudget = WALK_BUDGETS.departureByteBudget, threshold } = opts;
      checkRange(refName, region.start, region.end);
      if (threshold !== void 0 && !(threshold >= 1)) {
        throw new RangeError(`threshold is ${threshold}, and it is the bp a fold draws changes from, 1 or more`);
      }
      checkSameAs(opts.unabridged, {
        refName,
        ...region,
        context,
        contained,
        attachBp
      });
      const [header, units] = await Promise.all([
        this.getHeader({ signal }),
        this.getUnits(refName, { signal })
      ]);
      const refused3 = refuseRevisited(header.revisited);
      if (refused3) {
        throw refused3;
      }
      const drawn = drawnSpan(region, context);
      const { tiles, departureBlocks } = windowUnits(units, drawn);
      const tileBytesTo = (end) => bytesOf2(tiles.filter((u) => u.start < end + context));
      const checkBytes = (bytesTo) => {
        const tooLarge = Number.isFinite(byteBudget) ? byteBudgetError(bytesTo, byteBudget, region, header.tile, opts.budgetNames) : void 0;
        if (tooLarge) {
          throw tooLarge;
        }
      };
      checkBytes(tileBytesTo);
      checkDepartureBytes(departureBlocks, departureByteBudget);
      const folding = threshold === void 0 ? void 0 : { threshold, changes: new FoldedChanges() };
      const { decoded, departureLines, base, takeDetails } = folding ? await readFolded(this.container, {
        refName,
        tiles,
        departureBlocks,
        keep,
        signal,
        folding,
        window: {
          start: region.start - context,
          end: region.end + context
        }
      }) : await readRuns(this.container, {
        tiles,
        departureBlocks,
        keep,
        signal
      });
      const { records } = departureRecords(departureLines, drawn, keep);
      const blocksUnits = new Map(units.filter((u) => u.kind === "blocks").map((u) => [u.name, u]));
      const over = { ...drawn };
      const bounds = {
        start: region.start - context,
        end: region.end + context
      };
      const window = { ...bounds };
      for (const { path } of decoded) {
        const hull = path.hull(drawn);
        over.start = Math.min(over.start, (_c = hull === null || hull === void 0 ? void 0 : hull.start) !== null && _c !== void 0 ? _c : over.start);
        over.end = Math.max(over.end, (_d = hull === null || hull === void 0 ? void 0 : hull.end) !== null && _d !== void 0 ? _d : over.end);
        const reach = path.hull(bounds);
        window.start = Math.min(window.start, (_e = reach === null || reach === void 0 ? void 0 : reach.start) !== null && _e !== void 0 ? _e : window.start);
        window.end = Math.max(window.end, (_f = reach === null || reach === void 0 ? void 0 : reach.end) !== null && _f !== void 0 ? _f : window.end);
      }
      const onOver = (span) => span.start < over.end && span.end > over.start;
      const abridged = decoded.flatMap((tile, k) => tile.abridged.map((piece) => ({ piece, k })));
      const lines = /* @__PURE__ */ new Map();
      for (const { piece } of abridged) {
        const key = `${piece.name}	${piece.fragStart}`;
        const line = (_g = lines.get(key)) !== null && _g !== void 0 ? _g : [];
        lines.set(key, line);
        line.push({ piece: piece.piece, on: onOver(piece.span), item: piece });
      }
      for (const tile of decoded) {
        for (const piece of tile.pieces) {
          (_a = lines.get(`${piece.name}	${piece.fragStart}`)) === null || _a === void 0 ? void 0 : _a.push({
            piece: piece.piece,
            on: piece.span === void 0 || onOver(piece.span)
          });
        }
      }
      const inOrder2 = [...lines.values()].map((line) => line.sort((a, b) => a.piece - b.piece));
      const drawnPieces = new Set(betweenDrawn(inOrder2).map((held) => held.item));
      const reached = new Set(contained && context > 0 ? beforeDrawn(inOrder2) : []);
      const ownRecords = /* @__PURE__ */ new Map();
      for (const d of records) {
        if (d.ownBp > 0) {
          ownRecords.set(d.name, [...(_h = ownRecords.get(d.name)) !== null && _h !== void 0 ? _h : [], d]);
        }
      }
      const built = (piece) => {
        var _a2;
        const runs2 = ((_a2 = ownRecords.get(piece.name)) !== null && _a2 !== void 0 ? _a2 : []).flatMap((d) => {
          const stretch = ownStretch(piece, d);
          return stretch ? [{ ...stretch, attached: attachesOwnSteps(d, drawn, attachBp) }] : [];
        });
        return drawnPieces.has(piece) || runs2.some((run) => run.attached) || reached.has(piece) && runs2.some((run) => run.trailing);
      };
      const detailUnits = new Map(units.filter((u) => u.kind === "detail").map((u) => [u.name, u]));
      const choice = new InFullChoice({
        asked: opts.unabridged,
        budgets: {
          stepBudget,
          byteBudget,
          readPerKept: READ_STEPS_PER_KEPT,
          inFullSteps: opts.unabridgedStepBudget
        },
        fallback: WALK_BUDGETS,
        drawn,
        baseOf: base,
        tries
      });
      const builtPieces = abridged.filter(({ piece }) => built(piece));
      const reading = choice.choose(builtPieces.map(({ piece, k }) => ({
        name: piece.name,
        steps: piece.abridged.steps,
        detail: detailUnits.get(piece.abridged.detail.name),
        tile: tiles[k]
      })));
      const details = /* @__PURE__ */ new Map();
      for (const { piece, k } of builtPieces) {
        const unit = detailUnits.get(piece.abridged.detail.name);
        if (unit && reading.has(piece.name)) {
          const detail = (_j = details.get(unit)) !== null && _j !== void 0 ? _j : {
            k,
            name: piece.name,
            pieces: /* @__PURE__ */ new Map()
          };
          details.set(unit, detail);
          detail.pieces.set(keyOf(piece), piece);
        }
      }
      const fromBlocks = new Set(builtPieces.flatMap(({ piece, k }) => reading.has(piece.name) ? [] : k));
      const wanted = tiles.flatMap((tileUnit, k) => {
        const unit = blocksUnits.get(tileUnit.name);
        if (fromBlocks.has(k) && !unit) {
          throw new WalkFormatError(`${refName}'s unit table lists no blocks unit ${tileUnit.name}, which the abridged rows of that tile need`);
        }
        return unit && fromBlocks.has(k) ? [{ unit, from: tileUnit.start, k }] : [];
      });
      checkBytes((end) => tileBytesTo(end) + bytesOf2(wanted.filter((x) => x.from < end + context).map((x) => x.unit)));
      const [blocksRead, takenInFull] = await Promise.all([
        this.container.read(wanted.map((x) => x.unit), signal),
        takeDetails(Array.from(details, ([unit, { k, name: name2 }]) => ({ unit, k, name: name2 })))
      ]);
      const blocksRows = /* @__PURE__ */ new Map();
      wanted.forEach(({ k }, w) => {
        blocksRows.set(k, new Map(split(blocksRead[w]).map((cols) => {
          var _a2, _b2, _c2;
          return [
            pieceKey((_a2 = cols[4]) !== null && _a2 !== void 0 ? _a2 : "", (_b2 = cols[5]) !== null && _b2 !== void 0 ? _b2 : "", (_c2 = cols[6]) !== null && _c2 !== void 0 ? _c2 : ""),
            cols
          ];
        })));
      });
      const pieces = decoded.flatMap((tile) => tile.pieces);
      const inFull = /* @__PURE__ */ new Set();
      Array.from(details).forEach(([unit, detail], d) => {
        const taken = takenInFull[d].filter((piece) => detail.pieces.has(keyOf(piece)));
        if (taken.length !== detail.pieces.size) {
          throw new DetailUnread([detail.name], new WalkFormatError(`${refName}'s detail unit ${unit.name} holds walk rows for ${taken.length} of the ${detail.pieces.size} pieces of ${detail.name} that the runs read from it`));
        }
        for (const piece of taken) {
          pieces.push(piece);
        }
        for (const piece of detail.pieces.values()) {
          inFull.add(piece);
        }
      });
      for (const { piece, k } of abridged) {
        if (!inFull.has(piece)) {
          const cols = (_b = blocksRows.get(k)) === null || _b === void 0 ? void 0 : _b.get(keyOf(piece));
          if (built(piece) && !cols) {
            throw new WalkFormatError(`${refName}'s blocks unit ${tiles[k].name} holds no row for piece ${piece.piece} of ${piece.name}, which its tile abridges`);
          }
          pieces.push(cols && built(piece) ? blocksPiece(piece, cols, decoded[k].path) : skippedPiece(piece));
        }
      }
      const runs = windowRuns({
        refName,
        pieces,
        records,
        window,
        contained,
        context,
        holes: header.holes,
        revisited: (_k = header.revisited) !== null && _k !== void 0 ? _k : Number.NaN,
        folding
      });
      const abridgedCut = choice.result(
        abridgedRuns(runs),
        // a walk that jumps the window is in the read too, as it is in a cut
        [...runs.walks.names, ...runs.departing.names].filter((name2) => name2 !== refName),
        { refName, ...region, context, contained, attachBp }
      );
      return { ...runs, abridged: abridgedCut };
    }
    /**
     * Every haplotype's departures over the range, for structuralForms, from
     * one cut without links that expands no walk. A haplotype the header names
     * with no walk in the cut is listed with nothing covered.
     */
    async getFormsForRange(refName, start, end, opts = {}) {
      return this.forms(refName, start, end, opts, 1);
    }
    // getFormsForRange, its progress counting it as the window's `read`th read
    async forms(refName, start, end, opts, read) {
      const { stepBudget = FORMS_STEP_BUDGET, byteBudget, departureByteBudget, lines, referenceGaps, signal, onProgress } = opts;
      const report = (phase) => {
        onProgress === null || onProgress === void 0 ? void 0 : onProgress({ phase, read, start, end });
      };
      const [header, sequence] = await Promise.all([
        this.getHeader({ signal }),
        this.resolve(refName, opts)
      ]);
      const ofEvery = (haplotypes) => {
        const seen = new Set(haplotypes.map((h) => h.haplotype));
        return haplotypes.concat(header.haplotypes.filter((haplotype) => !seen.has(haplotype)).map((haplotype) => ({ haplotype, covered: [], departures: [] })));
      };
      report("fetching");
      if (lines) {
        const held = await this.linesForForms(sequence.refName, lines, signal);
        report("departures");
        return ofEvery(chainsDepartures(lineChains(held, { start: start - LINES_CONTEXT, end: end + LINES_CONTEXT }, { followBp: header.tile, referenceGaps }), sequence.refName, { referenceGaps }));
      }
      const cut = await this.cut(sequence.refName, { start, end }, {
        links: "none",
        unabridged: "none",
        stepBudget: Math.max(stepBudget, FORMS_STEP_BUDGET),
        byteBudget,
        departureByteBudget,
        signal
      }, {
        fetched: () => {
          report("cutting");
        }
      });
      report("departures");
      return ofEvery(walkDepartures({
        fragments: cut.fragments,
        departures: cut.departures,
        nodes: cut.graph.nodes
      }, sequence.refName, { referenceGaps }));
    }
    // A sequence's lines, where they hold every change that forms at `floorBp`
    // are made of
    async linesForForms(refName, { floorBp }, signal) {
      const header = await this.lines.header(signal);
      if (header && !(floorBp >= header.floor)) {
        throw new RangeError(`The events file's lines hold every change of ${header.floor} bp or more, so forms can be read from them for a floorBp of ${header.floor} or more, not ${String(floorBp)}`);
      }
      if (header && header.apart < STRUCTURAL_BP) {
        throw new RangeError(`The events file's lines keep or leave out together the changes under ${header.apart} bp apart, and forms join those under ${STRUCTURAL_BP} bp apart`);
      }
      const held = await this.lines.read(refName, { signal });
      if (held.holes.spans.length > 0) {
        throw new NoLinesError(`No line of the reference covers some of ${held.refName}. A skip over that is folded away in the events file's lines by its length without it, and forms count it, so they are read from the walk file`);
      }
      return held;
    }
    /**
     * getFormsForRange's departures over a window that holds whole every change
     * touching the range: past an edge a haplotype's change crosses, the read
     * widens to the change's far end and WHOLE_FORMS_PAD_BP more, its departures
     * joined as structuralForms joins them (crossedSpan), and on until no
     * change crosses either edge. The departure records' ends give the first
     * widening and each read's departures confirm it. A departure over contig
     * the read did not load widens it too, so that the wider read loads it,
     * unless that window would be wider than `maxBp`: it then widens nothing,
     * and its haplotype has no call where it lies. `start` and `end` are
     * the window read, to pass structuralForms as its `window`. Where that
     * window would be wider than `maxBp`, or past a budget, the read is the
     * range alone and `whole` is false: a change running past its edge states
     * nothing there.
     */
    async getWholeFormsForRange(refName, start, end, opts = {}) {
      const { maxBp = WHOLE_FORMS_BP, exclude = [], ...formsOpts } = opts;
      const sequence = await this.resolve(refName, opts);
      const reference = panSNHaplotypeOrSample(sequence.refName);
      const widens = (name2) => {
        const haplotype = panSNHaplotypeOrSample(name2);
        return haplotype !== reference && name2 !== sequence.refName && !exclude.some((prefix) => panSNMatchesPrefix(haplotype, prefix));
      };
      const fits = (w) => w.end - w.start <= maxBp;
      let reads = 0;
      const read = (w) => this.forms(refName, w.start, w.end, formsOpts, ++reads);
      const asked = { start, end };
      let askedRead;
      const close = async (window) => {
        const haplotypes = await read(window);
        askedRead = window === asked ? haplotypes : askedRead;
        const reach = crossedSpan(haplotypes, window, { exclude });
        const fitting = (h) => ({
          ...h,
          departures: h.departures.filter(({ refStart, refEnd }) => fits(reachOf([{ refStart, refEnd }], window)))
        });
        const crossed = fits(padded(reach, window)) ? reach : crossedSpan(formsOpts.lines ? haplotypes.map(fitting) : haplotypes, window, { exclude, loadedOnly: true });
        const next = padded(crossed, window);
        return within2(crossed, window) ? { ...window, whole: true, haplotypes } : fits(next) && reads < WHOLE_FORMS_READS ? close(next) : void 0;
      };
      const hinted = async (hint) => {
        var _a;
        (_a = opts.onProgress) === null || _a === void 0 ? void 0 : _a.call(opts, { phase: "records", ...hint });
        const next = await this.recordsSpan(sequence.refName, hint, widens, opts);
        return !fits(next) ? asked : within2(next, hint) ? hint : hinted(padded(next, hint));
      };
      const whole = await hinted(asked).then(close).catch((e) => {
        if (!budgetError(e)) {
          throw e;
        }
        return void 0;
      });
      return whole !== null && whole !== void 0 ? whole : {
        ...asked,
        whole: false,
        haplotypes: askedRead !== null && askedRead !== void 0 ? askedRead : await read(asked)
      };
    }
    // `window` widened to the far ends of the departure records touching it
    // of the paths `widens` keeps, or of the changes of their lines
    async recordsSpan(refName, window, widens, opts) {
      const { signal, lines, departureByteBudget = WALK_BUDGETS.departureByteBudget } = opts;
      if (lines) {
        const held = await this.linesForForms(refName, lines, signal);
        return recordsReach(changesAcross(held, window, widens), window, opts.referenceGaps);
      }
      const units = await this.getUnits(refName, { signal });
      const { departureBlocks } = windowUnits(units, window);
      checkDepartureBytes(departureBlocks, departureByteBudget);
      const { records } = departureRecords((await this.container.read(departureBlocks, signal)).flat(), window, widens);
      return recordsReach(records, window, opts.referenceGaps);
    }
  };

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/departureBases.js
  var UNREAD_BASES = Object.freeze([
    "missing",
    "unattached",
    "broken",
    "placeholder",
    "unsequenced",
    "short"
  ]);
  var COMPLEMENT = Object.freeze({
    A: "T",
    C: "G",
    G: "C",
    T: "A",
    N: "N",
    R: "Y",
    Y: "R",
    K: "M",
    M: "K",
    S: "S",
    W: "W",
    B: "V",
    V: "B",
    D: "H",
    H: "D",
    a: "t",
    c: "g",
    g: "c",
    t: "a",
    n: "n",
    r: "y",
    y: "r",
    k: "m",
    m: "k",
    s: "s",
    w: "w",
    b: "v",
    v: "b",
    d: "h",
    h: "d"
  });

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/foldInput.js
  var notContained = (name2) => new Error(`${name2} goes on to reference outside the range, which a fold would take for sequence of its own; read the range with contained: true`);
  function foldGraphInput({ tables, refName, holes }) {
    var _a;
    const { nodes, walks, revisited } = tables;
    const { names, offsets, steps: steps2, reversed, starts, refStarts } = walks;
    if (!refStarts) {
      throw new Error("The tables have no walks.refStarts, without which a fold misses what crosses the edge of the range");
    }
    const refusedByFold = revisited > 0;
    const pieces = names.filter((name2) => name2 === names[0]).length;
    if (pieces > 1 && !refusedByFold) {
      throw new Error(`${refName} is in ${pieces} pieces over the range, as it is where it has a hole, and a fold needs it in one; read a range that lies, with its context, on one side of the hole`);
    }
    const onReference = new Uint8Array(nodes.names.length);
    for (let k = 0; k < ((_a = offsets[1]) !== null && _a !== void 0 ? _a : 0); k++) {
      onReference[steps2[k]] = 1;
    }
    const tracks = names.map((name2, w) => {
      const sequence = [];
      for (let k = offsets[w]; k < offsets[w + 1]; k++) {
        const node = steps2[k];
        if (!refusedByFold && onReference[node] === 0 && !Number.isNaN(refStarts[k])) {
          throw notContained(name2);
        }
        sequence.push(`${reversed[k] === 1 ? "-" : ""}${nodes.names[node]}`);
      }
      return {
        name: name2,
        haplotype: panSNHaplotypeOrSample(name2),
        indexOfFirstBase: starts[w],
        sequence
      };
    });
    const runs = fragmentRuns(tables, refName, holes.map((hole) => ({ ...hole, refName })));
    return {
      nodes: nodes.names.map((name2, i) => ({
        name: name2,
        sequenceLength: nodes.lengths[i]
      })),
      tracks,
      options: {
        referenceRevisits: revisited,
        ends: {
          before: withoutHoles(runs.walks.before, runs),
          after: withoutHoles(runs.walks.after, runs)
        }
      }
    };
  }
  function withoutHoles(ends, { drawn, holes }) {
    const between = (from, to) => holes.reduce((bp, { start, end }) => bp + Math.max(0, Math.min(end, to) - Math.max(start, from)), 0);
    return {
      ...ends,
      pos: ends.pos.map((pos) => pos > drawn.end ? pos - between(drawn.end, pos) : pos < drawn.start ? pos + between(pos, drawn.start) : pos)
    };
  }
  var trackOf = (name2) => ({
    name: name2,
    haplotype: panSNHaplotypeOrSample(name2)
  });
  var pastReference = (ends) => ({
    kinds: ends.kinds.subarray(1),
    pos: ends.pos.subarray(1),
    reversed: ends.reversed.subarray(1),
    ownBp: ends.ownBp.subarray(1),
    missingBp: ends.missingBp.subarray(1)
  });
  function foldRunsInput(runs) {
    var _a;
    const { walks, stretches, reference, drawn, revisited, foldedAway } = runs;
    const refused3 = refuseRevisited(revisited);
    if (refused3) {
      throw refused3;
    }
    walks.names.forEach((name2, w) => {
      for (let k = walks.offsets[w]; k < walks.offsets[w + 1]; k++) {
        const start = stretches.starts[k];
        if (start < drawn.start || start + stretches.bp[k] > drawn.end) {
          throw notContained(name2);
        }
      }
    });
    const held = foldedAway === void 0 ? {} : { foldedAway };
    return {
      reference: {
        track: trackOf((_a = walks.names[0]) !== null && _a !== void 0 ? _a : runs.refName),
        nodes: reference.names.map((name2, i) => ({
          name: name2,
          sequenceLength: reference.lengths[i]
        })),
        starts: reference.starts
      },
      tracks: walks.names.slice(1).map(trackOf),
      offsets: walks.offsets.subarray(1),
      leadBp: walks.leadBp.subarray(1),
      tailBp: walks.tailBp.subarray(1),
      ends: {
        before: pastReference(withoutHoles(walks.before, runs)),
        after: pastReference(withoutHoles(walks.after, runs))
      },
      stretches,
      ...held
    };
  }

  // node_modules/.pnpm/@gmod+gfa-tabix@14.11.1/node_modules/@gmod/gfa-tabix/esm/text.js
  var asNamed = (name2) => name2;
  function bpReadout(bp) {
    const scaled2 = (unit) => (bp / unit).toFixed(bp < unit * 9.95 ? 1 : 0);
    return bp < 1e3 ? `${Math.round(bp)} bp` : bp < 999500 ? `${scaled2(1e3)} kb` : `${scaled2(1e6)} Mb`;
  }
  var plural = (n, one, many) => n === 1 ? one : many;
  var LENGTH_ONLY_TEXT = "length only";
  var FOR_ROOM = "to make room for the others";
  var cannotReadText = (status, where2) => status === "failed" ? "sequence could not be read" : status === "crowded" ? `not read, ${FOR_ROOM}` : `too large to read ${where2}`;
  var hollowKeyText = (medium, status) => medium === "print" ? `${LENGTH_ONLY_TEXT}: sequence not read` : status === "loadable" ? `${LENGTH_ONLY_TEXT}: sequence not read yet` : `${LENGTH_ONLY_TEXT}: ${cannotReadText(status, "here")}`;
  var hollowCountText = (abridged) => `${hollowByHaplotype(abridged).length} of ${abridged.haplotypes} haplotypes`;
  var hollowMarkText = (bp) => `${bpReadout(bp)} \xB7 ${LENGTH_ONLY_TEXT}`;
  var sequenceUnreadText = (label) => `${label}'s sequence could not be read`;
  var unreadErrorText = (error) => error instanceof Error ? error.message : typeof error === "string" ? error : "";
  var others = (k) => `${k} ${plural(k, "other", "others")}`;
  var listed = (names) => {
    var _a;
    return names.length <= 1 ? (_a = names[0]) !== null && _a !== void 0 ? _a : "" : names.length <= 3 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : `${names[0]} and ${others(names.length - 1)}`;
  };
  function missedNames(abridged) {
    const missed = missedWalks(abridged);
    const groups = abridged.requested === "all" ? [...groupedBy(missed, (walk) => walk.haplotype)] : [...new Set(abridged.requested)].map((name2) => [
      name2,
      missed.filter((walk) => panSNMatchesPrefix(walk.name, name2))
    ]);
    return groups.filter(([, walks]) => walks.length > 0).map(([name2, walks]) => {
      var _a;
      return {
        name: name2,
        haplotypes: [...new Set(walks.map((walk) => walk.haplotype))],
        failed: walks.every((walk) => walk.status === "failed"),
        crowded: walks.every((walk) => walk.status === "crowded" || walk.status === "failed"),
        error: (_a = walks.find((walk) => walk.error !== void 0)) === null || _a === void 0 ? void 0 : _a.error
      };
    });
  }
  var tooLargeOf = (abridged) => missedNames(abridged).filter((name2) => !name2.crowded);
  var crowdedOf = (abridged) => missedNames(abridged).filter((name2) => name2.crowded && !name2.failed);
  var failedOf = (abridged) => missedNames(abridged).filter((name2) => name2.failed);
  var countOf = (abridged, names) => abridged.requested === "all" ? new Set(names.flatMap((name2) => name2.haplotypes)).size : names.length;
  var tooLargeCount = (abridged) => countOf(abridged, tooLargeOf(abridged));
  var crowdedCount = (abridged) => countOf(abridged, crowdedOf(abridged));
  function tooLargeSentence(abridged, label) {
    const names = tooLargeOf(abridged).map((name2) => label(name2.name));
    const together = names.length > 1;
    const missing = countOf(abridged, [
      ...tooLargeOf(abridged),
      ...crowdedOf(abridged)
    ]);
    return abridged.requested === "all" ? missing === 0 ? "" : `Not every haplotype can be read in full here: ${missing} of ${abridged.haplotypes} stay ${LENGTH_ONLY_TEXT}.` : names.length === 0 ? "" : `${listed(names)} ${together ? "are" : "is"} too large to read in full here${together ? " together" : ""}, so ${together ? "they stay" : "it stays"} ${LENGTH_ONLY_TEXT}.`;
  }
  function crowdedSentence(abridged, label) {
    const names = crowdedOf(abridged).map((name2) => label(name2.name));
    return abridged.requested === "all" || names.length === 0 ? "" : `${listed(names)} ${names.length > 1 ? "stay" : "stays"} ${LENGTH_ONLY_TEXT} to make room for the haplotypes read in full.`;
  }
  var crowdedAdviceText = (abridged) => {
    const count2 = crowdedCount(abridged);
    return count2 === 0 || abridged.requested === "all" && tooLargeCount(abridged) > 0 ? "" : `Read fewer haplotypes in full to read ${plural(count2, "it", "them")}.`;
  };
  function unreadSentence(abridged, label) {
    var _a;
    var _b;
    const names = failedOf(abridged);
    const message = unreadErrorText((_a = names.find((name2) => name2.error !== void 0)) === null || _a === void 0 ? void 0 : _a.error);
    const why = message === "" ? "" : ` (${message})`;
    const who = names.map((name2) => label(name2.name));
    return who.length === 0 ? "" : who.length === 1 ? `${sequenceUnreadText((_b = who[0]) !== null && _b !== void 0 ? _b : "")}${why}, so it stays ${LENGTH_ONLY_TEXT}.` : `The sequence of ${listed(who)} could not be read${why}, so they stay ${LENGTH_ONLY_TEXT}.`;
  }
  var sentences = (...parts) => parts.filter((part) => part !== "").join(" ");
  var missedErrorText = (abridged, label = asNamed) => {
    var _a;
    return sentences(tooLargeSentence(abridged, label), tooLargeCount(abridged) === 0 ? "" : ((_a = abridged.advice) === null || _a === void 0 ? void 0 : _a.zoomHelps) === true ? "Use a smaller region." : "Show fewer haplotypes.", crowdedSentence(abridged, label), crowdedAdviceText(abridged) === "" ? "" : "Read fewer haplotypes in full.", unreadSentence(abridged, label));
  };
  var eitherOf = (names) => {
    var _a;
    return names.length <= 1 ? (_a = names[0]) !== null && _a !== void 0 ? _a : "" : names.length <= 3 ? `${names.slice(0, -1).join(", ")} or ${names.at(-1)}` : `${names[0]} or ${others(names.length - 1)}`;
  };
  function namingExamples(abridged) {
    var _a, _b;
    const [walk] = abridged.walks.filter(({ name: name2 }) => panSNHaplotype(name2) !== void 0).toSorted((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    const sequence = (_a = walk === null || walk === void 0 ? void 0 : walk.name) !== null && _a !== void 0 ? _a : "HG002#1#chr6";
    return {
      sample: panSNSample(sequence),
      haplotype: (_b = panSNHaplotype(sequence)) !== null && _b !== void 0 ? _b : "HG002#1",
      sequence
    };
  }
  function unmatchedText(abridged, medium = "app", region = "here") {
    const { unmatched } = abridged;
    const n = unmatched.length;
    const { sample, haplotype, sequence } = namingExamples(abridged);
    return n === 0 ? void 0 : medium === "print" ? `No haplotype over ${region} matches ${eitherOf(unmatched.map((name2) => `"${name2}"`))} in unabridged: name each by sample ("${sample}"), haplotype ("${haplotype}") or sequence ("${sequence}")` : `No haplotype here matches ${eitherOf(unmatched)}. Name a sample, such as ${sample}, a haplotype, such as ${haplotype}, or a sequence, such as ${sequence}.`;
  }
  function hollowMessageText(abridged, region, label = asNamed) {
    var _a;
    var _b;
    const { haplotypes } = abridged;
    const held = hollowByHaplotype(abridged);
    const n = held.length;
    const shown2 = held.slice(0, 5);
    return [
      `${n} of ${haplotypes} haplotypes ${plural(n, "is", "are")} drawn as ${LENGTH_ONLY_TEXT} over ${region}: the sequence there was not read, to keep the cut small.`,
      ...shown2.map(({ haplotype, bp }) => `- ${label(haplotype)}: ${bpReadout(bp)}`),
      ...held.length > shown2.length ? [`- and ${held.length - shown2.length} more`] : [],
      `unabridged = c("${(_b = (_a = held[0]) === null || _a === void 0 ? void 0 : _a.haplotype) !== null && _b !== void 0 ? _b : ""}") reads the ones you name; unabridged = TRUE reads every one and can be slow.`
    ].join("\n");
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/folded-away.js
  var changesIn = ({ folded }) => folded === void 0 ? 0 : folded.hi - folded.lo;
  var inAll = ({ folded, totals }) => folded ?? totals;
  var skippedIn = (anchor) => inAll(anchor)?.skippedBp ?? 0;
  var netBpOf = (anchor) => (inAll(anchor)?.addedBp ?? 0) - skippedIn(anchor);
  var shareOf2 = ({ addedBp, skippedBp }, bp, ofBp) => ({
    addedBp: Math.round(addedBp * bp / ofBp),
    skippedBp: Math.round(skippedBp * bp / ofBp)
  });
  var changeAt = ({ table, lo, hi, descending }, i) => table.list[descending ? hi - 1 - i : lo + i];
  function countWhile(folded, test) {
    let low = 0;
    let high = folded.hi - folded.lo;
    while (low < high) {
      const mid = low + high >>> 1;
      if (test(changeAt(folded, mid))) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }
    return low;
  }
  function totalsBetween(folded, i, j, offsets) {
    const { left, right, own } = folded.table;
    let addedBp = 0;
    let skippedBp = 0;
    for (let k = i; k < j; k++) {
      const c = changeAt(folded, k);
      addedBp += own[c];
      skippedBp += offsets[right[c]] - offsets[left[c]];
    }
    return { addedBp, skippedBp };
  }
  function cutTo(anchor, { from, to, i, j }, offsets) {
    const folded = anchor.folded;
    const { lo, hi, descending } = folded;
    const n = hi - lo;
    const { folded: _, ...bare } = anchor;
    const netBetween = (first, past) => netBpOf({ totals: totalsBetween(folded, first, past, offsets) });
    const kept = {
      ...folded,
      lo: descending ? hi - j : lo + i,
      hi: descending ? hi - i : lo + j,
      ...totalsBetween(folded, i, j, offsets)
    };
    return {
      ...bare,
      from,
      to,
      at: anchor.at + (anchor.reversed ? anchor.to - to : from - anchor.from),
      bp: anchor.bp + (anchor.reversed ? offsets[anchor.to] - offsets[to] + netBetween(j, n) : offsets[from] - offsets[anchor.from] + netBetween(0, i)),
      ...j > i ? { folded: kept } : {}
    };
  }
  function readFrom(anchor, at2, offsets) {
    const { folded, from, to } = anchor;
    const { left, right } = folded.table;
    const i = countWhile(folded, (c) => left[c] <= at2);
    const start = i === 0 ? Math.max(from, at2) : Math.max(at2, right[changeAt(folded, i - 1)]);
    return at2 <= from ? [anchor] : start >= to ? [] : [cutTo(anchor, { from: start, to, i, j: changesIn(anchor) }, offsets)];
  }
  function readUpTo(anchor, at2, offsets) {
    const { folded, from, to } = anchor;
    const { left, right } = folded.table;
    const j = countWhile(folded, (c) => right[c] < at2);
    const end = j === changesIn(anchor) ? Math.min(to, at2) : Math.min(at2, left[changeAt(folded, j)]);
    return at2 >= to ? [anchor] : end <= from ? [] : [cutTo(anchor, { from, to: end, i: 0, j }, offsets)];
  }
  var holdsChanges = (anchor) => anchor.folded !== void 0;
  function openChanges(anchor, isOpen, offsets) {
    const { folded, from, to, reversed } = anchor;
    const { left, right, own } = folded.table;
    const n = changesIn(anchor);
    const { folded: _, ...bare } = anchor;
    const parts = [];
    let start = from;
    let i = 0;
    let before = 0;
    let inside = { addedBp: 0, skippedBp: 0 };
    const insideBp = () => netBpOf({ totals: inside });
    const close = (end, j) => {
      const { lo, hi, descending } = folded;
      const above = netBpOf(anchor) - before - insideBp();
      parts.push({
        ...bare,
        from: start,
        to: end,
        at: anchor.at + (reversed ? to - end : start - from),
        bp: anchor.bp + (reversed ? offsets[to] - offsets[end] + above : offsets[start] - offsets[from] + before),
        ...j > i ? {
          folded: {
            ...folded,
            lo: descending ? hi - j : lo + i,
            hi: descending ? hi - i : lo + j,
            ...inside
          }
        } : {}
      });
    };
    for (let k = 0; k < n; k++) {
      const c = changeAt(folded, k);
      const skippedBp = offsets[right[c]] - offsets[left[c]];
      if (isOpen(k)) {
        close(left[c], k);
        before += insideBp() + own[c] - skippedBp;
        inside = { addedBp: 0, skippedBp: 0 };
        start = right[c];
        i = k + 1;
      } else {
        inside.addedBp += own[c];
        inside.skippedBp += skippedBp;
      }
    }
    if (parts.length === 0) {
      return [anchor];
    }
    close(to, n);
    return reversed ? parts.reverse() : parts;
  }
  var skipsUnplaced = ({ totals }) => (totals?.skippedBp ?? 0) > 0;
  function eachRead(stretch, from, to, visit) {
    const { folded } = stretch;
    let start = from;
    if (folded !== void 0) {
      const { left, right } = folded.table;
      const n = folded.hi - folded.lo;
      for (let i = countWhile(folded, (c) => right[c] <= from); i < n; i++) {
        const c = changeAt(folded, i);
        if (left[c] >= to) {
          break;
        }
        if (right[c] > left[c]) {
          if (left[c] > start) {
            visit(start, left[c]);
          }
          start = right[c];
        }
      }
    }
    if (to > start) {
      visit(start, to);
    }
  }
  function readsAny(folded, from, to) {
    let read = false;
    eachRead({ folded }, from, to, () => {
      read = true;
    });
    return read;
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/heap.js
  function heapOf(isBefore) {
    const items = [];
    const swap = (i, j) => {
      const item = items[i];
      items[i] = items[j];
      items[j] = item;
    };
    const isAhead = (i, j) => i < items.length && isBefore(items[i], items[j]);
    const leastChild = (i) => isAhead(2 * i + 2, 2 * i + 1) ? 2 * i + 2 : 2 * i + 1;
    return {
      top: () => items[0],
      push: (item) => {
        let i = items.push(item) - 1;
        let parent = i - 1 >> 1;
        while (i > 0 && isAhead(i, parent)) {
          swap(i, parent);
          i = parent;
          parent = i - 1 >> 1;
        }
      },
      pop: () => {
        const top = items[0];
        const last = items.pop();
        if (last !== void 0 && items.length > 0) {
          items[0] = last;
          let i = 0;
          let child = leastChild(i);
          while (isAhead(child, i)) {
            swap(child, i);
            i = child;
            child = leastChild(i);
          }
        }
        return top;
      }
    };
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/chain.js
  function firstRef({ from, to, reversed }) {
    return reversed ? to - 1 : from;
  }
  function lastRef({ from, to, reversed }) {
    return reversed ? from : to - 1;
  }
  function gapBetween(before, after) {
    return {
      left: Math.min(lastRef(before), firstRef(after)) + 1,
      right: Math.max(lastRef(before), firstRef(after))
    };
  }
  function endStep({ from, to, at: at2 }) {
    return at2 + to - from;
  }
  function bpPast(anchor, offsets) {
    const { from, to, bp } = anchor;
    return bp + offsets[to] - offsets[from] + netBpOf(anchor);
  }
  function chainsOnto(last, anchor) {
    return last.reversed === anchor.reversed && (anchor.reversed ? firstRef(anchor) < lastRef(last) : firstRef(anchor) > lastRef(last));
  }
  function runsOf(anchors) {
    const runs = [];
    for (const anchor of anchors) {
      const run = runs.at(-1);
      const last = run?.anchors.at(-1);
      if (run !== void 0 && last !== void 0 && chainsOnto(last, anchor)) {
        run.anchors.push(anchor);
      } else {
        runs.push({ reversed: anchor.reversed, anchors: [anchor] });
      }
    }
    return runs;
  }
  function droppedFrom(anchors, runs) {
    const kept = runs.flatMap((run) => run.anchors);
    const dropped = [];
    let k = 0;
    for (const anchor of anchors) {
      const end = endStep(anchor);
      let at2 = anchor.at;
      const drop = (upTo) => {
        if (upTo > at2) {
          const { from, to, reversed, folded, totals } = anchor;
          const first = at2 - anchor.at;
          const last = upTo - anchor.at;
          const stretch = {
            from: reversed ? to - last : from + first,
            to: reversed ? to - first : from + last,
            reversed,
            at: at2
          };
          if (folded === void 0) {
            dropped.push(totals === void 0 ? stretch : { ...stretch, totals });
          } else if (readsAny(folded, stretch.from, stretch.to)) {
            dropped.push({ ...stretch, folded });
          }
        }
      };
      while (k < kept.length && kept[k].at < end) {
        drop(kept[k].at);
        at2 = endStep(kept[k]);
        k += 1;
      }
      drop(end);
    }
    return dropped;
  }
  function boundsOf(first, last) {
    return {
      start: Math.min(first.from, last.from),
      end: Math.max(first.to, last.to)
    };
  }
  function runBounds({ anchors }) {
    return boundsOf(anchors[0], anchors.at(-1));
  }
  function spanBp(first, last, offsets) {
    const { start, end } = boundsOf(first, last);
    return offsets[end] - offsets[start];
  }
  var runBp = ({ anchors }, offsets) => spanBp(anchors[0], anchors.at(-1), offsets);
  function ownBpBetween(before, after, offsets) {
    return after.bp - bpPast(before, offsets);
  }
  function trimmedPast(anchor, reached, offsets) {
    if (holdsChanges(anchor)) {
      return anchor.reversed ? readUpTo(anchor, reached, offsets) : readFrom(anchor, reached + 1, offsets);
    }
    const { from, to, reversed, at: at2, bp, totals } = anchor;
    const cut = reversed ? Math.min(to, reached) : Math.max(from, reached + 1);
    const dropped = reversed ? to - cut : cut - from;
    const droppedBp = reversed ? offsets[to] - offsets[cut] : offsets[cut] - offsets[from];
    if (reversed ? cut <= from : cut >= to) {
      return [];
    }
    const keptBp = offsets[to] - offsets[from] - droppedBp;
    const kept = totals === void 0 ? void 0 : { ...totals, skippedBp: Math.min(totals.skippedBp, keptBp - 1) };
    const skippedBefore = (totals?.skippedBp ?? 0) - (kept?.skippedBp ?? 0);
    return [
      {
        from: reversed ? from : cut,
        to: reversed ? cut : to,
        reversed,
        at: at2 + dropped,
        bp: bp + droppedBp - skippedBefore,
        ...kept === void 0 ? {} : { totals: kept }
      }
    ];
  }
  function endRunsOf(anchors, found, offsets, threshold) {
    const lead = anchors.slice(0, found[0].anchors.length);
    const tail2 = anchors.slice(-found.at(-1).anchors.length);
    return {
      // the run to put back before the anchor the runs kept start with
      before: (first) => first.at > lead[0].at && ownBpBetween(lead.at(-1), first, offsets) >= threshold ? [...lead] : void 0,
      // the run to put back after the anchor they end with
      after: (last) => endStep(last) < endStep(tail2.at(-1)) && ownBpBetween(last, tail2[0], offsets) >= threshold ? [...tail2] : void 0
    };
  }
  function linkedRun(anchors, offsets) {
    const first = anchors[0];
    const last = anchors.at(-1);
    const part = { anchors, from: 0, next: void 0 };
    const run = {
      at: first.at,
      first,
      last,
      bp: spanBp(first, last, offsets),
      head: part,
      tail: part,
      before: void 0,
      after: void 0,
      isKept: true
    };
    return run;
  }
  function anchorsOf({ head }) {
    if (head.next === void 0 && head.from === 0) {
      return head.anchors;
    }
    const anchors = [];
    for (let part = head; part; part = part.next) {
      for (let k = part.from; k < part.anchors.length; k++) {
        anchors.push(part.anchors[k]);
      }
    }
    return anchors;
  }
  function stepsBack({ before, first, last }, offsets, threshold) {
    if (before === void 0 || before.last.reversed !== first.reversed) {
      return false;
    }
    const reached = lastRef(before.last);
    const entered = firstRef(first);
    const repeatedBp = first.reversed ? offsets[entered + 1] - offsets[reached] : offsets[reached + 1] - offsets[entered];
    const later = boundsOf(first, last);
    const earlier = boundsOf(before.first, before.last);
    return repeatedBp < threshold && later.start < earlier.end && earlier.start < later.end;
  }
  function settle(start, step2, bound) {
    let value = start;
    for (let pass = 0; pass < bound; pass++) {
      const next = step2(value);
      if (next === void 0) {
        return value;
      }
      value = next;
    }
    throw new Error(`the runs of a walk did not settle in ${bound} passes`);
  }
  function chain(anchors, offsets, threshold, read = [false, false]) {
    const found = runsOf(anchors);
    if (found.length < 2) {
      return found;
    }
    const endRuns = endRunsOf(anchors, found, offsets, threshold);
    const backs = heapOf((a, b) => a.at < b.at);
    const shorts = heapOf((a, b) => a.bp < b.bp || a.bp === b.bp && a.run.at < b.run.at);
    const offer = (run) => {
      if (run.bp < threshold) {
        shorts.push({ run, bp: run.bp });
      }
    };
    const linked = found.map((run) => linkedRun(run.anchors, offsets));
    linked.forEach((run, r) => {
      run.before = linked[r - 1];
      run.after = linked[r + 1];
      backs.push(run);
      offer(run);
    });
    let first = linked[0];
    let last = linked.at(-1);
    const meet = (before, after) => {
      if (chainsOnto(before.last, after.first)) {
        before.tail.next = after.head;
        before.tail = after.tail;
        before.last = after.last;
        before.bp = spanBp(before.first, before.last, offsets);
        before.after = after.after;
        after.isKept = false;
        if (after.after === void 0) {
          last = before;
        } else {
          after.after.before = before;
          backs.push(after.after);
        }
        backs.push(before);
        offer(before);
      } else {
        before.after = after;
        after.before = before;
        backs.push(after);
      }
    };
    const drop = (run) => {
      const { before, after } = run;
      run.isKept = false;
      if (before !== void 0 && after !== void 0) {
        meet(before, after);
      } else if (after !== void 0) {
        after.before = void 0;
        first = after;
      } else if (before !== void 0) {
        before.after = void 0;
        last = before;
      }
    };
    const pastBefore = (anchor, before) => trimmedPast(anchor, lastRef(before.last), offsets)[0];
    const trim = (run, before) => {
      if (pastBefore(run.last, before) === void 0) {
        drop(run);
        return;
      }
      let { head } = run;
      let left;
      while (left === void 0) {
        const anchor = head.anchors[head.from];
        if (anchor === void 0) {
          head = head.next;
        } else {
          left = pastBefore(anchor, before);
          head.from += left === void 0 ? 1 : 0;
        }
      }
      head.anchors[head.from] = left;
      run.head = head;
      run.first = left;
      run.last = run.tail.anchors.at(-1);
      meet(before, run);
    };
    const isTrimmed = (run, before) => stepsBack(run, offsets, threshold) && !(run === last && read[1] && ownBpBetween(before.last, run.first, offsets) >= threshold && pastBefore(run.last, before) === void 0);
    const trimFirstBack = () => {
      for (let run = backs.pop(); run !== void 0; run = backs.pop()) {
        const { before } = run;
        if (run.isKept && before !== void 0 && isTrimmed(run, before)) {
          trim(run, before);
          return true;
        }
      }
      return false;
    };
    const shortestInside = () => {
      let top = shorts.top();
      while (top !== void 0 && (!top.run.isKept || top.bp !== top.run.bp || top.run === first || top.run === last)) {
        shorts.pop();
        top = shorts.top();
      }
      return top?.run;
    };
    const besideShortOwn = (before, after) => ownBpBetween(before.last, after.first, offsets) < threshold;
    const dropShortest = () => {
      if (first === last) {
        return false;
      }
      const short = [
        read[0] && besideShortOwn(first, first.after) ? first : void 0,
        shortestInside(),
        read[1] && besideShortOwn(last.before, last) ? last : void 0
      ].reduce((least2, run) => run !== void 0 && run.bp < (least2?.bp ?? threshold) ? run : least2, void 0);
      if (short !== void 0) {
        drop(short);
      }
      return short !== void 0;
    };
    const bringBackEnds = () => {
      const lead = read[0] ? endRuns.before(first.first) : void 0;
      const tail2 = read[1] ? endRuns.after(last.last) : void 0;
      if (lead !== void 0) {
        const inner = first;
        first = linkedRun(lead, offsets);
        meet(first, inner);
      }
      if (tail2 !== void 0) {
        const inner = last;
        last = linkedRun(tail2, offsets);
        meet(inner, last);
      }
    };
    const steps2 = anchors.reduce((sum, { from, to }) => sum + to - from, 0);
    settle(true, () => {
      const isChanged = trimFirstBack() || dropShortest();
      if (isChanged) {
        bringBackEnds();
      }
      return isChanged ? true : void 0;
    }, 3 * steps2 + anchors.length + 3);
    const runs = [];
    for (let run = first; run; run = run.after) {
      runs.push({ reversed: run.first.reversed, anchors: anchorsOf(run) });
    }
    return runs;
  }
  function twinAnchors({ steps: steps2, bp }, anchors, offsets) {
    return [...anchors].reverse().map((anchor) => {
      const { from, to, reversed, at: at2, folded, totals } = anchor;
      const twin = {
        ...folded === void 0 ? {} : { folded },
        ...totals === void 0 ? {} : { totals },
        from,
        to,
        reversed: !reversed,
        at: steps2 - at2 - (to - from),
        bp: bp - bpPast(anchor, offsets)
      };
      return twin;
    });
  }
  function readBp(anchors, offsets) {
    return anchors.reduce((bp, anchor) => bp + offsets[anchor.to] - offsets[anchor.from] - skippedIn(anchor), 0);
  }
  function strandBp(anchors, offsets) {
    return {
      forward: readBp(anchors.filter((anchor) => !anchor.reversed), offsets),
      reversed: readBp(anchors.filter((anchor) => anchor.reversed), offsets)
    };
  }
  function sortsBefore(anchors, others2) {
    const key = (list2) => runsOf(list2).flatMap((run) => {
      const { start, end } = runBounds(run);
      return [start, end, Number(run.reversed), run.anchors[0].bp];
    });
    const own = key(anchors);
    const other = key(others2);
    const k = own.findIndex((value, n) => value !== other[n]);
    return k >= 0 && own[k] < other[k];
  }
  function storedBackward(walk, offsets) {
    const { anchors } = walk;
    const first = anchors[0];
    const strands = first?.reversed === anchors.at(-1)?.reversed ? void 0 : strandBp(anchors, offsets);
    return strands === void 0 ? first?.reversed === true : strands.forward !== strands.reversed ? strands.reversed > strands.forward : sortsBefore(twinAnchors(walk, anchors, offsets), anchors);
  }
  function chainWalk(walk, offsets, threshold, read) {
    const backward = storedBackward(walk, offsets);
    const runs = backward ? chain(twinAnchors(walk, walk.anchors, offsets), offsets, threshold, [
      read[1],
      read[0]
    ]).reverse().map((run) => {
      const forward2 = {
        reversed: !run.reversed,
        anchors: twinAnchors(walk, run.anchors, offsets)
      };
      return forward2;
    }) : chain(walk.anchors, offsets, threshold, read);
    return { runs, backward };
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/broken-changes.js
  var APART_BP2 = 50;
  var none = { first: -1, last: -1, score: 0 };
  function bestStretch(gaps, from, to, changed) {
    let best = none;
    let first = from;
    let score = 0;
    let peak = 0;
    for (let k = from; k < to; k++) {
      const gap = gaps[k];
      const left = score - gap.matched;
      if (gap.alone) {
        first = k + 1;
        score = 0;
        peak = 0;
      } else {
        if (left <= 0 || left <= peak - APART_BP2) {
          first = k;
          score = changed(gap);
          peak = score;
        } else {
          score = left + changed(gap);
          peak = Math.max(peak, score);
        }
        if (score > best.score) {
          best = { first, last: k, score };
        }
      }
    }
    return best;
  }
  function brokenChanges(gaps, from, to, threshold) {
    const joined = [];
    const ranges = [{ from, to }];
    for (let range2 = ranges.pop(); range2 !== void 0; range2 = ranges.pop()) {
      const { from: from2, to: to2 } = range2;
      const own = bestStretch(gaps, from2, to2, (gap) => gap.inserted);
      const skipped = bestStretch(gaps, from2, to2, (gap) => gap.deleted);
      const best = skipped.score > own.score ? skipped : own;
      if (best.score >= threshold) {
        joined.push(best);
        ranges.push({ from: from2, to: best.first }, { from: best.last + 1, to: to2 });
      }
    }
    return joined;
  }
  function apartFrom(gaps) {
    const ranges = [];
    let from = 0;
    gaps.forEach(({ alone, matched }, k) => {
      if (alone || matched >= APART_BP2) {
        ranges.push({ from, to: k });
        from = alone ? k + 1 : k;
      }
    });
    ranges.push({ from, to: gaps.length });
    return ranges.filter((range2) => range2.to > range2.from);
  }
  function scorer() {
    let score = 0;
    let peak = 0;
    let best = 0;
    return {
      add: (matched, changed) => {
        const left = score - matched;
        if (left <= 0 || left <= peak - APART_BP2) {
          score = changed;
          peak = changed;
        } else {
          score = left + changed;
          peak = Math.max(peak, score);
        }
        best = Math.max(best, score);
      },
      best: () => best,
      clear: () => {
        score = 0;
        peak = 0;
        best = 0;
      }
    };
  }
  function withChangesOpened(run, { offsets, refBp, endBp }, threshold, joinPieces2) {
    if (!run.anchors.some(holdsChanges)) {
      return run;
    }
    const apartBp = joinPieces2 ? APART_BP2 : 0;
    const alongRef = run.reversed ? [...run.anchors].reverse() : run.anchors;
    const opened = alongRef.map(() => void 0);
    const open = (a, i) => {
      opened[a] = (opened[a] ?? /* @__PURE__ */ new Set()).add(i);
    };
    const own = scorer();
    const skipped = scorer();
    let from = { a: 0, i: 0 };
    let gap = false;
    const close = (a, i) => {
      if (gap || own.best() >= threshold || skipped.best() >= threshold) {
        for (let b = from.a; b <= a; b++) {
          const end = b === a ? i : changesIn(alongRef[b]);
          for (let k = b === from.a ? from.i : 0; k < end; k++) {
            open(b, k);
          }
        }
      }
      own.clear();
      skipped.clear();
      gap = false;
    };
    alongRef.forEach((anchor, a) => {
      let reached = anchor.from;
      const { folded } = anchor;
      if (folded !== void 0) {
        const { left, right, own: ownBp } = folded.table;
        const n = changesIn(anchor);
        for (let i = 0; i < n; i++) {
          const c = changeAt(folded, i);
          const matched = refBp(reached, left[c]);
          const skip = refBp(left[c], right[c]);
          if (matched >= apartBp) {
            close(a, i);
            from = { a, i };
          }
          own.add(matched, ownBp[c]);
          skipped.add(matched, skip);
          reached = right[c];
        }
      }
      const next = alongRef[a + 1];
      if (next !== void 0) {
        const [before, after] = run.reversed ? [next, anchor] : [anchor, next];
        const { left, right } = gapBetween(before, after);
        const alone = after.bp - endBp(before) >= threshold || refBp(left, right) >= threshold;
        if (alone || refBp(reached, anchor.to) >= apartBp) {
          close(a, changesIn(anchor));
          from = { a: a + 1, i: 0 };
        }
        gap = !alone;
      }
    });
    const last = alongRef.length - 1;
    close(last, changesIn(alongRef[last]));
    return opened.some((held) => held !== void 0) ? { ...run, anchors: openedAnchors(run, opened, offsets) } : run;
  }
  function openedAnchors(run, opened, offsets) {
    const { anchors, reversed } = run;
    return anchors.flatMap((anchor, k) => {
      const held = opened[reversed ? anchors.length - 1 - k : k];
      return held !== void 0 && holdsChanges(anchor) ? openChanges(anchor, (i) => held.has(i), offsets) : [anchor];
    });
  }
  function joinBrokenChanges(run, hasLengthOnly, { refBp, endBp }, threshold) {
    const alongRef = run.reversed ? [...run.anchors].reverse() : run.anchors;
    const gaps = alongRef.slice(1).map((right, k) => {
      const left = alongRef[k];
      const [before, after] = run.reversed ? [right, left] : [left, right];
      const inserted = after.bp - endBp(before);
      const gap = gapBetween(before, after);
      const deleted = refBp(gap.left, gap.right);
      return {
        inserted,
        deleted,
        matched: refBp(left.from, left.to),
        alone: inserted >= threshold || deleted >= threshold || hasLengthOnly(endStep(before), after.at)
      };
    });
    const joined = apartFrom(gaps).flatMap(({ from, to }) => brokenChanges(gaps, from, to, threshold));
    const inside = new Set(joined.flatMap(({ first, last }) => Array.from({ length: last - first }, (_, k) => first + 1 + k)));
    const kept = alongRef.filter((_, a) => !inside.has(a));
    return joined.length === 0 ? run : { ...run, anchors: run.reversed ? kept.reverse() : kept };
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/steps.js
  function isReversedStep(step2) {
    return step2.charCodeAt(0) === 45;
  }
  function nodeName2(step2) {
    return isReversedStep(step2) ? step2.slice(1) : step2;
  }
  function stepText(name2, reversed) {
    return reversed ? `-${name2}` : name2;
  }
  function isBp(bp) {
    return bp !== void 0 && bp >= 0 && Number.isFinite(bp);
  }
  function bpOf(items) {
    return items.reduce((sum, item) => sum + item.length, 0);
  }
  function offsetsOf(lengths) {
    const offsets = [0];
    for (const length of lengths) {
      offsets.push(offsets.at(-1) + length);
    }
    return offsets;
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/ends.js
  var END_KINDS2 = ["beyond", "elsewhere", "edge", "nowhere"];
  function endKind(table, row) {
    const kind = table?.kinds[row];
    return typeof kind === "number" ? END_KINDS2[kind] : kind;
  }
  function whyEndsUnreadable(ends, walks, nameOf, unread) {
    const problems = ["before", "after"].flatMap((side) => {
      const table = ends?.[side];
      const columns2 = table === void 0 ? [] : [
        ["kinds", table.kinds.length],
        ["pos", table.pos.length],
        ["reversed", table.reversed.length],
        ["ownBp", table.ownBp.length],
        ["missingBp", table.missingBp.length]
      ];
      const short = columns2.find(([, length]) => length !== walks);
      const rows = Array.from({ length: table === void 0 || short !== void 0 ? 0 : walks }, (_, row) => row).filter((row) => row !== unread);
      const unknown = rows.find((row) => table !== void 0 && !END_KINDS2.some((kind) => kind === endKind(table, row)));
      const departs = (row) => {
        const kind = endKind(table, row);
        return kind === "beyond" || kind === "elsewhere";
      };
      const unplaced = rows.find((row) => table !== void 0 && departs(row) && !(Number.isFinite(table.pos[row]) && isBp(table.ownBp[row]) && isBp(table.missingBp[row])));
      const overstated = rows.find((row) => table !== void 0 && departs(row) && table.missingBp[row] > table.ownBp[row]);
      return short !== void 0 ? [`ends.${side} has ${short[1]} ${short[0]} for ${walks} walks`] : unknown !== void 0 ? [
        `ends.${side} gives ${nameOf(unknown)} the end kind ${String(table?.kinds[unknown])}`
      ] : unplaced !== void 0 ? [
        `ends.${side} gives ${nameOf(unplaced)} a departure without a finite position and own bp`
      ] : overstated !== void 0 ? [
        `ends.${side} gives ${nameOf(overstated)} ${table?.missingBp[overstated]} bp missing of ${table?.ownBp[overstated]} bp of its own`
      ] : [];
    });
    return problems[0];
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/length-only.js
  function lengthOnlyAt({ lengthOnlyBefore }, k) {
    return lengthOnlyBefore?.[k] ?? void 0;
  }
  function isLengthOnlyEntry(entry2) {
    return entry2 === void 0 || typeof entry2 === "string" || // unlike `every`, `findIndex` visits the holes of a list
    Array.isArray(entry2) && entry2.findIndex((node) => !isStretch(node)) < 0;
  }
  function isStretch(node) {
    const { name: name2, bp } = node ?? {};
    return typeof name2 === "string" && typeof bp === "number";
  }
  function lengthOnlyGroups(steps2, threshold, { keepShort }) {
    const groups = [];
    for (const step2 of steps2) {
      const last = groups.at(-1);
      if (last !== void 0 && step2.length < threshold && last[0].length < threshold) {
        last.push(step2);
      } else {
        groups.push([step2]);
      }
    }
    return groups.flatMap((group) => {
      const kept = { steps: group, bp: bpOf(group) };
      return keepShort || kept.bp >= threshold ? [kept] : [];
    });
  }
  function firstLoaded(from, lengthOnly2) {
    return lengthOnly2.reduce((at2, step2) => step2.at === at2 ? at2 + 1 : at2, from);
  }
  function lastLoaded(to, lengthOnly2) {
    return lengthOnly2.reduceRight((at2, step2) => step2.at === at2 ? at2 - 1 : at2, to - 1);
  }
  function stepsBetween(steps2, from, to) {
    let low = 0;
    let high = steps2.length;
    while (low < high) {
      const mid = low + high >>> 1;
      if (steps2[mid].at < from) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }
    let end = low;
    while (end < steps2.length && steps2[end].at < to) {
      end += 1;
    }
    return steps2.slice(low, end);
  }
  function readsBackward(steps2, backward) {
    const reversed = steps2.filter((step2) => step2.reversed).length;
    const along = steps2.map((step2) => stepText(step2.name, step2.reversed)).join("\0");
    const against = steps2.map((step2) => stepText(step2.name, !step2.reversed)).reverse().join("\0");
    return 2 * reversed === steps2.length ? against === along ? backward : against < along : 2 * reversed > steps2.length;
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/search.js
  function countWhile2(count2, test) {
    let low = 0;
    let high = count2;
    while (low < high) {
      const mid = low + high >>> 1;
      if (test(mid)) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }
    return low;
  }
  function overlapCounter(starts, ends) {
    const alongStarts = [...starts].sort((a, b) => a - b);
    const alongEnds = [...ends].sort((a, b) => a - b);
    return (left, right) => left < right ? countWhile2(alongStarts.length, (k) => alongStarts[k] < right) - countWhile2(alongEnds.length, (k) => alongEnds[k] <= left) : 0;
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/prepare-walks.js
  function entryOf(run) {
    return run.reversed ? run.end : run.start;
  }
  function exitOf(run) {
    return run.reversed ? run.start : run.end;
  }
  function openEnd({ refPos, refNames }, threshold, { table, row, side, run, held }) {
    const pos = table?.pos[row] ?? Number.NaN;
    const outside2 = pos <= refPos(0) || pos >= refPos(refNames.length);
    const kind = endKind(table, row);
    const outsideLeft = side === "lead" !== run.reversed;
    const boundary = outsideLeft ? run.start : run.end;
    const at2 = refPos(boundary);
    const own = table?.ownBp[row] ?? held;
    const replaced = Math.abs(at2 - pos);
    const farReversed = table?.reversed[row] !== 0 !== run.reversed;
    const inOrder2 = outsideLeft ? pos <= at2 : pos >= at2;
    const inserted = own >= threshold ? own : 0;
    const end = {
      boundary,
      outsideLeft,
      own,
      beyond: pos,
      replaced,
      emitted: own >= threshold || replaced >= threshold,
      site: { left: boundary, right: boundary, inserted, beyond: pos }
    };
    return kind === "beyond" && outside2 && inOrder2 && !farReversed ? end : void 0;
  }
  function wholeEnd(table, row) {
    const kind = endKind(table, row);
    return kind === "nowhere" || kind === "elsewhere" && table?.missingBp[row] === 0;
  }
  function turnsPast(table, row, side, run, { refPos, refNames }) {
    if (table === void 0 || run === void 0 || endKind(table, row) !== "elsewhere") {
      return false;
    }
    const pos = table.pos[row];
    const farReversed = table.reversed[row] !== 0;
    const [start, end] = [refPos(0), refPos(refNames.length)];
    const isOnRead = side === "tail" !== farReversed ? start <= pos && pos < end : start < pos && pos <= end;
    return farReversed !== run.reversed && !isOnRead;
  }
  function endState(table, row, { shortRun, open, turns: turns2 }) {
    const kind = endKind(table, row);
    return {
      read: kind !== void 0,
      nowhere: kind === "nowhere",
      turns: turns2,
      shortRun,
      open
    };
  }
  var meets = (left, right) => ({ from, to }) => from < right && left < to;
  function eachMeeting(a, b, visit) {
    const start = Math.max(a[0]?.from ?? 0, b[0]?.from ?? 0);
    let i = countWhile2(a.length, (k) => a[k].to <= start);
    let j = countWhile2(b.length, (k) => b[k].to <= start);
    while (i < a.length && j < b.length) {
      const x = a[i];
      const y = b[j];
      const from = Math.max(x.from, y.from);
      const to = Math.min(x.to, y.to);
      if (from < to && !visit(from, to, x)) {
        return;
      }
      if (x.to < y.to) {
        i += 1;
      } else {
        j += 1;
      }
    }
  }
  function meetBp(a, b, refBp, cap) {
    let bp = 0;
    eachMeeting(a, b, (from, to) => {
      bp += refBp(from, to);
      return bp < cap;
    });
    return bp;
  }
  function passedBy(run, detours) {
    const { start, end } = runBounds(run);
    const cuts = detours.filter((d) => d.right > d.left).map((d) => [d.left, d.right]).sort((a, b) => a[0] - b[0]);
    const passed = [];
    let at2 = start;
    for (const [left, right] of cuts) {
      if (left > at2) {
        passed.push({ from: at2, to: left, reversed: run.reversed });
      }
      at2 = Math.max(at2, right);
    }
    if (end > at2) {
      passed.push({ from: at2, to: end, reversed: run.reversed });
    }
    return passed;
  }
  function eachOverlap(runs, visit) {
    const bounds = runs.map(runBounds);
    for (const reversed of [false, true]) {
      const alongRef = runs.flatMap((run, k) => run.reversed === reversed ? [k] : []).sort((a, b) => bounds[a].start - bounds[b].start);
      let reaching = [];
      for (const k of alongRef) {
        const { start } = bounds[k];
        reaching = reaching.filter((j) => bounds[j].end > start);
        for (const j of reaching) {
          visit(j, k);
        }
        reaching.push(k);
      }
    }
  }
  function skipsOf(run, kept) {
    const detours = new Set(kept.map((detour) => detour.pair));
    const skips = run.anchors.flatMap((anchor, pair) => {
      const before = run.anchors[pair - 1];
      if (before === void 0 || detours.has(pair)) {
        return [];
      }
      const { left, right } = gapBetween(before, anchor);
      return left < right ? [{ from: left, to: right, reversed: run.reversed, pair }] : [];
    });
    return run.reversed ? skips.reverse() : skips;
  }
  function readInSkips(skips, read, refBp) {
    const readBp2 = /* @__PURE__ */ new Map();
    eachMeeting(skips, read, (from, to, { pair }) => {
      readBp2.set(pair, (readBp2.get(pair) ?? 0) + refBp(from, to));
      return true;
    });
    return readBp2;
  }
  function leastJumped(readBp2, bothBp) {
    let aloneBp = readBp2.reduce((sum, bp) => sum + bp, 0);
    let least2 = Infinity;
    for (const bp of readBp2.sort((a, b) => b - a)) {
      if (aloneBp > bothBp) {
        least2 = bp;
        aloneBp -= bp;
      }
    }
    return least2;
  }
  function movedSkips(runs, kept, refBp, threshold) {
    const passed = runs.map((run, k) => passedBy(run, kept[k]));
    const read = runs.map((run) => run.reversed ? [...run.anchors].reverse() : run.anchors);
    const skips = runs.map((run, k) => skipsOf(run, kept[k]));
    const moved = runs.map(() => /* @__PURE__ */ new Set());
    eachOverlap(runs, (j, k) => {
      if (meetBp(passed[j], passed[k], refBp, threshold) >= threshold) {
        const bothBp = meetBp(read[j], read[k], refBp, threshold);
        if (bothBp < threshold) {
          const alone = [
            { by: j, readBp: readInSkips(skips[j], read[k], refBp) },
            { by: k, readBp: readInSkips(skips[k], read[j], refBp) }
          ];
          const least2 = leastJumped(alone.flatMap(({ readBp: readBp2 }) => [...readBp2.values()]), bothBp);
          for (const { by, readBp: readBp2 } of alone) {
            for (const [pair, bp] of readBp2) {
              if (bp >= least2) {
                moved[by].add(pair);
              }
            }
          }
        }
      }
    });
    return moved;
  }
  function withSharedOpened(runs, { offsets }) {
    if (!runs.some((run) => run.anchors.some(holdsChanges))) {
      return runs;
    }
    const sharedBy = runs.map(() => []);
    eachOverlap(runs, (j, k) => {
      const one = runBounds(runs[j]);
      const other = runBounds(runs[k]);
      const both2 = {
        from: Math.max(one.start, other.start),
        to: Math.min(one.end, other.end)
      };
      sharedBy[j].push(both2);
      sharedBy[k].push(both2);
    });
    return runs.map((run, k) => {
      const shared = sharedBy[k];
      if (shared.length === 0 || !run.anchors.some(holdsChanges)) {
        return run;
      }
      const alongRef = run.reversed ? [...run.anchors].reverse() : run.anchors;
      const opened = alongRef.map(({ folded, from, to }) => {
        const here = shared.filter(meets(from, to));
        if (folded === void 0 || here.length === 0) {
          return void 0;
        }
        const { left, right } = folded.table;
        const held = /* @__PURE__ */ new Set();
        for (let i = 0; i < changesIn({ folded }); i++) {
          const c = changeAt(folded, i);
          if (left[c] < right[c] && here.some(meets(left[c], right[c]))) {
            held.add(i);
          }
        }
        return held;
      });
      return { ...run, anchors: openedAnchors(run, opened, offsets) };
    });
  }
  function detoursOf(walk, run, { refBp, endBp }, threshold, moved = /* @__PURE__ */ new Set()) {
    const detours = [];
    run.anchors.forEach((anchor, pair) => {
      if (pair > 0) {
        const before = run.anchors[pair - 1];
        const inserted = anchor.bp - endBp(before);
        const { left, right } = gapBetween(before, anchor);
        const deleted = refBp(left, right);
        const held = { from: endStep(before), to: anchor.at };
        const lengthOnly2 = walk.lengthOnly(held.from, held.to);
        const loaded = inserted - bpOf(lengthOnly2);
        const groups = lengthOnlyGroups(lengthOnly2, threshold, {
          keepShort: false
        });
        const isAllele = loaded >= threshold || deleted >= threshold && groups.length === 0;
        if (isAllele || groups.length > 0) {
          detours.push({
            pair,
            left,
            right,
            inserted: loaded >= threshold ? loaded : 0,
            held,
            lengthOnly: groups,
            isAllele
          });
        } else if (moved.has(pair)) {
          detours.push({
            pair,
            left,
            right,
            inserted: 0,
            held,
            lengthOnly: [],
            isAllele: false,
            moved: true
          });
        }
      }
    });
    return detours;
  }
  function mostlyReversedOf(runs, backward, offsets) {
    const strandBp2 = [0, 0];
    for (const run of runs) {
      strandBp2[Number(run.reversed)] += readBp(run.anchors, offsets);
    }
    const flanksAgree = runs[0]?.reversed === runs.at(-1)?.reversed;
    return flanksAgree ? runs[0]?.reversed === true : strandBp2[1] === strandBp2[0] ? backward : strandBp2[1] > strandBp2[0];
  }
  function turnedBothEnds(runs, ends, row) {
    const strand3 = runs[0]?.reversed;
    const turned2 = (table) => endKind(table, row) === "elsewhere" && table?.reversed[row] !== 0 !== strand3;
    return strand3 !== void 0 && runs.every((run) => run.reversed === strand3) && turned2(ends?.before) && turned2(ends?.after);
  }
  function prepareWalks(walks, frame, threshold, ends, joinPieces2) {
    const { offsets, endBp, refBp } = frame;
    return walks.map((walk) => {
      const whole = [
        wholeEnd(ends?.before, walk.row),
        wholeEnd(ends?.after, walk.row)
      ];
      const { runs: read, backward } = chainWalk(walk, offsets, threshold, whole);
      const opened = withSharedOpened(read, frame).map((run) => withChangesOpened(run, frame, threshold, joinPieces2));
      const chained = joinPieces2 ? opened.map((run) => joinBrokenChanges(run, (from, to) => walk.lengthOnly(from, to).length > 0, frame, threshold)) : opened;
      const kept = chained.map((run) => detoursOf(walk, run, frame, threshold));
      const moved = movedSkips(chained, kept, refBp, threshold);
      const runs = chained.map((run, k) => ({
        ...run,
        ...runBounds(run),
        detours: moved[k].size === 0 ? kept[k] : detoursOf(walk, run, frame, threshold, moved[k])
      }));
      const firstRun = runs[0];
      const lastRun = runs.at(-1);
      const firstAnchor = firstRun?.anchors[0];
      const lastAnchor = lastRun?.anchors.at(-1);
      const turned2 = turnedBothEnds(runs, ends, walk.row);
      return {
        ...walk,
        backward,
        runs,
        turned: turned2,
        // of all the reference the walk reads, that inside a joined change too
        mostlyReversed: turned2 ? firstRun?.reversed !== true : mostlyReversedOf(read, backward, offsets),
        lead: endState(ends?.before, walk.row, {
          turns: turnsPast(ends?.before, walk.row, "lead", firstRun, frame),
          shortRun: !whole[0] && firstRun !== void 0 && runBp(firstRun, offsets) < threshold,
          open: firstRun === void 0 || firstAnchor === void 0 || walk.lengthOnly(0, firstAnchor.at).length > 0 ? void 0 : openEnd(frame, threshold, {
            table: ends?.before,
            row: walk.row,
            side: "lead",
            run: firstRun,
            held: firstAnchor.bp
          })
        }),
        tail: endState(ends?.after, walk.row, {
          turns: turnsPast(ends?.after, walk.row, "tail", lastRun, frame),
          shortRun: !whole[1] && lastRun !== void 0 && runBp(lastRun, offsets) < threshold,
          open: lastRun === void 0 || lastAnchor === void 0 || walk.lengthOnly(endStep(lastAnchor), walk.steps).length > 0 ? void 0 : openEnd(frame, threshold, {
            table: ends?.after,
            row: walk.row,
            side: "tail",
            run: lastRun,
            held: walk.bp - endBp(lastAnchor)
          })
        })
      };
    });
  }
  function inRefOrder(run, items) {
    return run.reversed ? [...items].reverse() : items;
  }
  function piecesOf(run) {
    const detours = inRefOrder(run, run.drawn);
    const cuts = [run.start, ...detours.flatMap((d) => [d.left, d.right]), run.end];
    return detours.map((_, k) => k).concat(detours.length).map((k) => ({
      from: cuts[2 * k],
      to: cuts[2 * k + 1],
      detour: detours[k]
    }));
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/backbone.js
  function unusedNamer(taken) {
    const unusedName = (name2) => taken(name2) ? unusedName(`${name2}'`) : name2;
    return unusedName;
  }
  function breakpointsOf2(walks, { refNames, unwalkedPast }, threshold) {
    const breakpoints = /* @__PURE__ */ new Set([0, refNames.length]);
    for (const { runs, lead, tail: tail2 } of walks) {
      for (const { open } of [lead, tail2]) {
        if (open?.emitted === true) {
          breakpoints.add(open.boundary);
        }
      }
      runs.forEach((run, r) => {
        const entered = entryOf(run);
        const left = exitOf(run);
        if (r > 0 || unwalkedPast(entered, !run.reversed) >= threshold) {
          breakpoints.add(entered);
        }
        if (r < runs.length - 1 || unwalkedPast(left, run.reversed) >= threshold) {
          breakpoints.add(left);
        }
        for (const detour of run.drawn) {
          breakpoints.add(detour.left);
          breakpoints.add(detour.right);
        }
      });
    }
    return [...breakpoints].sort((a, b) => a - b);
  }
  function buildBackbone(walks, frame, threshold, taken) {
    const { refNames, refBp } = frame;
    const bounds = breakpointsOf2(walks, frame, threshold);
    const names = /* @__PURE__ */ new Set();
    const unusedName = unusedNamer((name2) => taken(name2) || names.has(name2));
    const segmentOf = [];
    const segments = bounds.slice(0, -1).map((start, segment) => {
      const end = bounds[segment + 1];
      for (let ref = start; ref < end; ref++) {
        segmentOf.push(segment);
      }
      const first = refNames[start];
      const last = refNames[end - 1];
      const name2 = end - start === 1 ? first : unusedName(`${first}~${last}`);
      names.add(name2);
      return {
        name: name2,
        start,
        end,
        length: refBp(start, end)
      };
    });
    const segmentsIn = (from, to) => from < to ? segments.slice(segmentOf[from], segmentOf[to - 1] + 1).map((_, k) => segmentOf[from] + k) : [];
    return {
      segments,
      segmentOf,
      names,
      unusedName,
      segmentsIn,
      segmentNameAt: (ref) => segments[segmentOf[ref]].name,
      segmentNames: (from, to) => segmentsIn(from, to).map((s) => segments[s].name)
    };
  }
  function passesOf({ segments, segmentsIn }, { runs, mostlyReversed }) {
    const passes = segments.map(() => ({ total: 0, against: 0 }));
    for (const run of runs) {
      for (const { from, to } of piecesOf(run)) {
        for (const s of segmentsIn(from, to)) {
          passes[s].total += 1;
          passes[s].against += Number(run.reversed !== mostlyReversed);
        }
      }
    }
    return passes;
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/cluster.js
  function nearSize(a, b, within3) {
    return Math.abs(a - b) <= Math.max(within3, Math.max(a, b) / 10);
  }
  function alleleKey({ left, right, inserted, beyond, join }) {
    const past = beyond ?? join;
    return past === void 0 ? `${left}:${right}:${inserted}` : `${left}:${right}:${inserted}:${past}`;
  }
  function near(leader, allele, threshold, byLength) {
    return Math.abs(leader.inserted - allele.inserted) < threshold || !byLength && leader.inserted > 0 && allele.inserted > 0;
  }
  function clusterLeaders(tally, threshold, open = () => false) {
    const leadersAt = /* @__PURE__ */ new Map();
    const leaderOf = /* @__PURE__ */ new Map();
    const mostCarriedFirst = [...tally.values()].sort((a, b) => b.haplotypes - a.haplotypes || a.allele.left - b.allele.left || a.allele.right - b.allele.right || a.allele.inserted - b.allele.inserted);
    for (const { allele } of mostCarriedFirst) {
      const place2 = alleleKey({ ...allele, inserted: 0 });
      const leaders = leadersAt.get(place2) ?? [];
      leadersAt.set(place2, leaders);
      const leader = leaders.find((l) => near(l, allele, threshold, open(allele)));
      leaderOf.set(alleleKey(allele), leader ?? allele);
      if (leader === void 0) {
        leaders.push(allele);
      }
    }
    return leaderOf;
  }
  function nearLength(a, b, threshold) {
    return Math.abs(a - b) < threshold || nearSize(a, b, 0);
  }
  function lengthGroups(lengths, threshold) {
    const groups = [];
    let left = lengths;
    while (left.length > 0) {
      let from = 0;
      let to = 0;
      let support = 0;
      let best = { support: -Infinity, haplotypes: 0, from: 0, to: 0, at: 0 };
      left.forEach(({ allele, haplotypes }, at2) => {
        const isNear = (k) => nearLength(left[k].allele.inserted, allele.inserted, threshold);
        while (to < left.length && (to <= at2 || isNear(to))) {
          support += left[to].haplotypes;
          to += 1;
        }
        while (!isNear(from)) {
          support -= left[from].haplotypes;
          from += 1;
        }
        if (support > best.support || support === best.support && haplotypes > best.haplotypes) {
          best = { support, haplotypes, from, to, at: at2 };
        }
      });
      groups.push({
        leader: left[best.at].allele,
        members: left.slice(best.from, best.to)
      });
      left = [...left.slice(0, best.from), ...left.slice(best.to)];
    }
    return groups;
  }
  function junctionLeaders(tally, threshold) {
    const leaderOf = /* @__PURE__ */ new Map();
    const openLeaderOf = /* @__PURE__ */ new Map();
    const places = /* @__PURE__ */ new Map();
    for (const entry2 of tally.values()) {
      const place2 = alleleKey({ ...entry2.allele, inserted: 0 });
      const here = places.get(place2) ?? [];
      places.set(place2, here);
      here.push(entry2);
    }
    for (const here of places.values()) {
      const byLength = here.sort((a, b) => a.allele.inserted - b.allele.inserted);
      for (const { leader, members } of lengthGroups(byLength, threshold)) {
        const held = new Map(members.map((m) => [alleleKey(m.allele), m]));
        for (const key of held.keys()) {
          leaderOf.set(key, leader);
        }
        for (const [key, open] of clusterLeaders(held, threshold, () => true)) {
          openLeaderOf.set(key, open);
        }
      }
    }
    return { leaderOf, openLeaderOf };
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/branch-list.js
  function tracksOf(walks, trackOfWalk) {
    return [...new Set([...walks].map((w) => trackOfWalk.get(w) ?? 0))].sort((a, b) => a - b);
  }
  function lengthGroupsOf(tally, { refStart, refEnd }, openLeaderOf) {
    const groups = /* @__PURE__ */ new Map();
    const here = [...tally.alleles].filter(([, { allele }]) => allele.refStart === refStart && allele.refEnd === refEnd);
    for (const [key, { allele }] of here) {
      const leader = openLeaderOf.get(key);
      const length = leader?.inserted ?? allele.insertedBp;
      const at2 = leader === void 0 ? key : alleleKey(leader);
      const group = groups.get(at2);
      groups.set(at2, {
        length,
        minLength: Math.min(group?.minLength ?? Infinity, allele.insertedBp),
        maxLength: Math.max(group?.maxLength ?? -Infinity, allele.insertedBp)
      });
    }
    return [...groups.values()].sort((a, b) => a.length - b.length);
  }
  function clusterOf(tally, draft, { haplotypesIn: haplotypesIn2, openLeaderOf }) {
    const alleles = [...tally?.alleles.values() ?? []].map(({ allele, walks: carried }) => ({
      ...allele,
      haplotypes: haplotypesIn2(carried)
    }));
    const sizes = alleles.map((a) => a.insertedBp > 0 ? a.insertedBp : a.deletedBp);
    const info = tally !== void 0 && alleles.length > 1 ? {
      members: alleles.length,
      minLength: sizes.reduce((a, b) => Math.min(a, b), Infinity),
      maxLength: sizes.reduce((a, b) => Math.max(a, b), -Infinity),
      haplotypes: haplotypesIn2(tally.walks),
      ...tally.open ? {} : { groups: lengthGroupsOf(tally, draft, openLeaderOf) }
    } : void 0;
    return info === void 0 ? void 0 : {
      cluster: info,
      alleles: alleles.sort((a, b) => b.haplotypes - a.haplotypes || a.refStart - b.refStart || a.insertedBp - b.insertedBp)
    };
  }
  function copiesOf(repeat, { haplotypesIn: haplotypesIn2, trackOfWalk }) {
    const walked = [...repeat ?? []];
    const counts = /* @__PURE__ */ new Map();
    for (const [index, passes] of walked) {
      const key = `${passes.total}:${passes.against}`;
      counts.set(key, {
        passes,
        walks: [...counts.get(key)?.walks ?? [], index]
      });
    }
    const copies = [...counts.values()].map(({ passes, walks: held }) => ({
      passes: passes.total,
      reversed: passes.against,
      haplotypes: haplotypesIn2(held),
      tracks: tracksOf(held, trackOfWalk)
    }));
    return walked.length > 0 ? {
      copies: copies.sort((a, b) => a.passes - b.passes || a.reversed - b.reversed)
    } : {};
  }
  function carrierGroups({ carriers, inversions }, key) {
    const walks = [...carriers.get(key) ?? []];
    const reads = inversions.get(key);
    const closed = [...reads?.values() ?? []].includes("closed");
    const isOpen = (walk) => reads !== void 0 && (!closed || reads.get(walk) === "unread");
    return [
      { open: false, walks: walks.filter((walk) => !isOpen(walk)) },
      { open: true, walks: walks.filter(isOpen) }
    ].filter((group) => group.walks.length > 0);
  }
  function listBranches(registry, nodes, listing) {
    const { drafts, tallies, repeats } = registry;
    const { haplotypesIn: haplotypesIn2, trackOfWalk } = listing;
    return [...drafts].flatMap(([key, draft]) => carrierGroups(registry, key).map(({ open, walks }) => ({
      key,
      draft: open ? { ...draft, open } : draft,
      walks
    }))).map(({ key, draft, walks }) => {
      const clustered = clusterOf(tallies.get(key), draft, listing);
      if (clustered !== void 0) {
        for (const name2 of draft.nodes) {
          nodes.setCluster(name2, clustered.cluster);
        }
      }
      return {
        ...draft,
        haplotypes: haplotypesIn2(walks),
        ...clustered,
        ...copiesOf(repeats.get(key), listing),
        tracks: tracksOf(walks, trackOfWalk),
        anchored: draft.nodes.length > 0 || draft.from !== void 0 && draft.to !== void 0
      };
    }).sort((a, b) => a.refStart - b.refStart || a.refEnd - b.refEnd);
  }
  function carriedBranches(registry) {
    const carried = /* @__PURE__ */ new Map();
    for (const key of registry.drafts.keys()) {
      for (const { open, walks } of carrierGroups(registry, key)) {
        for (const walk of walks) {
          const keys = carried.get(walk) ?? [];
          keys.push(`${key}:${open}`);
          carried.set(walk, keys);
        }
      }
    }
    for (const keys of carried.values()) {
      keys.sort();
    }
    return carried;
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/branches.js
  function kindOf2(insertedBp, deletedBp) {
    return insertedBp > 0 && deletedBp > 0 ? "other" : insertedBp > 0 ? "insertion" : "deletion";
  }
  function branchRegistry() {
    const drafts = /* @__PURE__ */ new Map();
    const carriers = /* @__PURE__ */ new Map();
    const tallies = /* @__PURE__ */ new Map();
    const repeats = /* @__PURE__ */ new Map();
    const inversions = /* @__PURE__ */ new Map();
    const carry = (key, walk, branch) => {
      const draft = drafts.get(key) ?? branch();
      drafts.set(key, draft);
      carriers.set(key, (carriers.get(key) ?? /* @__PURE__ */ new Set()).add(walk.index));
    };
    const listNode = (key, node) => {
      const listed2 = drafts.get(key);
      if (listed2 !== void 0 && !listed2.nodes.includes(node)) {
        listed2.nodes.push(node);
      }
    };
    const tallyAllele = (key, walk, open, original, allele) => {
      const tally = tallies.get(key) ?? {
        open,
        walks: /* @__PURE__ */ new Set(),
        alleles: /* @__PURE__ */ new Map()
      };
      const seen = tally.alleles.get(original) ?? { allele, walks: /* @__PURE__ */ new Set() };
      tally.walks.add(walk.index);
      tally.alleles.set(original, {
        ...seen,
        walks: seen.walks.add(walk.index)
      });
      tallies.set(key, tally);
    };
    const countRepeat = (key, walk, passes) => {
      repeats.set(key, (repeats.get(key) ?? /* @__PURE__ */ new Map()).set(walk.index, passes));
    };
    const readInversion = (key, walk, read) => {
      inversions.set(key, (inversions.get(key) ?? /* @__PURE__ */ new Map()).set(walk.index, read));
    };
    return {
      drafts,
      carriers,
      tallies,
      repeats,
      carry,
      listNode,
      tallyAllele,
      countRepeat,
      inversions,
      readInversion
    };
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/junctions.js
  function joinPlace({ refNameAt }, before, run, backward) {
    const from = lastRef(before.anchors.at(-1));
    const to = firstRef(run.anchors[0]);
    const flipped = before.reversed === run.reversed ? before.reversed : to === from ? backward : to < from;
    const [a, b] = flipped ? [
      stepText(refNameAt(to), !run.reversed),
      stepText(refNameAt(from), !before.reversed)
    ] : [
      stepText(refNameAt(from), before.reversed),
      stepText(refNameAt(to), run.reversed)
    ];
    return { label: `join:${a}:${b}`, flipped };
  }
  function junctionBetween(frame, walk, before, run, threshold) {
    const last = before.anchors.at(-1);
    const first = run.anchors[0];
    const place2 = joinPlace(frame, before, run, walk.backward);
    const from = endStep(last);
    const to = first.at;
    const bp = first.bp - frame.endBp(last);
    const boundary = place2.flipped ? entryOf(run) : exitOf(before);
    const inserted = bp - bpOf(walk.lengthOnly(from, to));
    const allele = inserted >= threshold ? { left: boundary, right: boundary, inserted, join: place2.label } : void 0;
    return { place: place2, from, to, bp, boundary, allele };
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/walk-branches.js
  function segmentSpans(keys) {
    const spans = [];
    keys.forEach((key, s) => {
      if (key !== void 0) {
        const last = spans.at(-1);
        if (last?.to === s && keys[s - 1] === key) {
          last.to = s + 1;
        } else {
          spans.push({ from: s, to: s + 1 });
        }
      }
    });
    return spans;
  }
  function reportDetour({ frame, backbone, branches, isOpen }, { walk }, { drawn, original, node }) {
    const { refPos, refBp, siteOf } = frame;
    const key = `detour:${alleleKey(drawn)}`;
    const deletedBp = refBp(drawn.left, drawn.right);
    if (node !== void 0) {
      branches.listNode(key, node);
    }
    branches.carry(key, walk, () => ({
      kind: kindOf2(drawn.inserted, deletedBp),
      form: "detour",
      insertedBp: drawn.inserted,
      deletedBp,
      refStart: refPos(drawn.left),
      refEnd: refPos(drawn.right),
      site: siteOf(drawn),
      nodes: node === void 0 ? [] : [node],
      from: backbone.segmentNameAt(drawn.left - 1),
      to: backbone.segmentNameAt(drawn.right)
    }));
    branches.tallyAllele(key, walk, isOpen(drawn), alleleKey(original), {
      refStart: refPos(original.left),
      refEnd: refPos(original.right),
      insertedBp: original.inserted,
      deletedBp: refBp(original.left, original.right)
    });
  }
  function reportOpen({ frame, backbone, nodes, branches, isOpen, leaderOf }, { walk }, open) {
    if (!open.emitted) {
      return void 0;
    }
    const { refNames, refPos, siteOf, refNameAt } = frame;
    const drawnSite = leaderOf.get(alleleKey(open.site)) ?? open.site;
    const inserted = drawnSite.inserted;
    const deletedBp = open.replaced;
    const at2 = refPos(open.boundary);
    const key = `open:${alleleKey(drawnSite)}`;
    const inside = refNameAt(open.outsideLeft ? open.boundary : open.boundary - 1);
    const node = nodes.branchNode(`open:${inside}:${open.outsideLeft ? "left" : "right"}:${inserted}:${open.beyond}`, inserted);
    nodes.replaces(node, Math.min(at2, open.beyond), Math.max(at2, open.beyond));
    nodes.placeSite(node, siteOf(drawnSite));
    const span = open.outsideLeft ? { refStart: refPos(0), refEnd: at2 } : { refStart: at2, refEnd: refPos(refNames.length) };
    branches.carry(key, walk, () => ({
      kind: kindOf2(inserted, deletedBp),
      form: "departure",
      insertedBp: inserted,
      deletedBp,
      ...deletedBp > 0 ? span : { refStart: at2, refEnd: at2 },
      nodes: [node],
      site: siteOf(drawnSite),
      ...open.outsideLeft ? { to: backbone.segmentNameAt(open.boundary) } : { from: backbone.segmentNameAt(open.boundary - 1) },
      open: true,
      beyond: open.beyond
    }));
    branches.tallyAllele(key, walk, isOpen(drawnSite), alleleKey(open.site), {
      ...open.replaced > 0 ? span : { refStart: at2, refEnd: at2 },
      insertedBp: open.site.inserted,
      deletedBp: open.replaced
    });
    return node;
  }
  function reportWalkEnd({ frame, threshold, branches }, { walk }, run, side) {
    const boundary = side === "lead" ? entryOf(run) : exitOf(run);
    const leftward = side === "lead" !== run.reversed;
    const unwalked = frame.unwalkedPast(boundary, leftward);
    if (unwalked >= threshold && leftward === (side === "lead" !== walk.mostlyReversed)) {
      branches.carry(`end:${boundary}:${leftward}`, walk, () => ({
        kind: "other",
        form: "walk-end",
        insertedBp: 0,
        deletedBp: 0,
        refStart: frame.refPos(boundary),
        refEnd: frame.refPos(boundary),
        nodes: []
      }));
    }
  }
  function reportStrandSwitch({ frame, branches }, { walk }, run, side) {
    const boundary = side === "lead" ? entryOf(run) : exitOf(run);
    branches.carry(`switch:${boundary}`, walk, () => ({
      kind: "other",
      form: "strand-switch",
      insertedBp: 0,
      deletedBp: 0,
      refStart: frame.refPos(boundary),
      refEnd: frame.refPos(boundary),
      nodes: []
    }));
  }
  function reportOutsideRun({ frame, branches, isOpen }, { walk }, { node, form, insertedBp, boundary, allele }) {
    const key = `${form}:${node}`;
    branches.carry(key, walk, () => ({
      kind: "other",
      form,
      insertedBp,
      deletedBp: 0,
      refStart: frame.refPos(boundary),
      refEnd: frame.refPos(boundary),
      nodes: [node]
    }));
    if (allele !== void 0) {
      branches.tallyAllele(key, walk, isOpen(allele), alleleKey(allele), {
        refStart: frame.refPos(boundary),
        refEnd: frame.refPos(boundary),
        insertedBp: allele.inserted,
        deletedBp: 0
      });
    }
  }
  function reportLengthOnly({ branches }, { walk }, visited, place2, draft) {
    const nodes = visited.map((visit) => visit.node);
    const along = place2.flipped ? [...nodes].reverse() : nodes;
    branches.carry(`length-only:${place2.label}:${along.join("\0")}`, walk, () => ({
      ...draft,
      form: "length-only",
      nodes: along
    }));
  }
  function reportLengthOnlyAt(fold, scope, visited, place2, boundary) {
    reportLengthOnly(fold, scope, visited, place2, {
      kind: "other",
      insertedBp: bpOf(visited),
      deletedBp: 0,
      refStart: fold.frame.refPos(boundary),
      refEnd: fold.frame.refPos(boundary)
    });
  }
  function repeatSpans({ frame, threshold, backbone }, passes) {
    const { segments } = backbone;
    if (!passes.some((p) => p.total > 1)) {
      return [];
    }
    return segmentSpans(passes.map((p) => p.total > 1 ? `${p.total}:${p.against}` : void 0)).flatMap((span) => {
      const from = segments[span.from].start;
      const to = segments[span.to - 1].end;
      return frame.refBp(from, to) >= threshold ? [{ from, to, walked: passes[span.from] }] : [];
    });
  }
  function reportRepeats({ frame, boxed, backbone, nodes, branches }, { walk, repeats }) {
    for (const { from, to, walked } of repeats) {
      const names = backbone.segmentNames(from, to);
      const key = `repeat:${from}:${to}:${walked.against > 0}`;
      branches.countRepeat(key, walk, walked);
      branches.carry(key, walk, () => ({
        kind: "other",
        form: "repeat",
        insertedBp: 0,
        deletedBp: 0,
        refStart: frame.refPos(from),
        refEnd: frame.refPos(to),
        nodes: boxed && walked.against > 0 ? [...names, ...names.map(nodes.invertedCopy)] : names
      }));
    }
  }
  function reportUnwalked(fold, scope) {
    const { frame, threshold, backbone } = fold;
    const { walk, passes } = scope;
    const { runs } = walk;
    const junctions = new Set(runs.flatMap((run, r) => [
      ...r > 0 ? [entryOf(run)] : [],
      ...r < runs.length - 1 ? [exitOf(run)] : []
    ]));
    if (junctions.size === 0) {
      return;
    }
    const unread = new Set(runs.slice(1).flatMap((run, r) => {
      const before = runs[r];
      const steps2 = walk.lengthOnly(endStep(before.anchors.at(-1)), run.anchors[0].at);
      return lengthOnlyGroups(steps2, threshold, { keepShort: false }).length > 0 ? [exitOf(before), entryOf(run)] : [];
    }));
    const jumped = runs.flatMap((run) => run.drawn.filter((detour) => detour.right > detour.left));
    const jumpedIn = overlapCounter(jumped.map((detour) => detour.left), jumped.map((detour) => detour.right));
    for (const span of segmentSpans(passes.map((p) => p.total === 0 ? "unwalked" : void 0))) {
      const left = backbone.segments[span.from].start;
      const right = backbone.segments[span.to - 1].end;
      const site = { left, right, inserted: 0 };
      if (frame.refBp(left, right) >= threshold && junctions.has(left) && junctions.has(right) && !unread.has(left) && !unread.has(right) && jumpedIn(left, right) === 0) {
        reportDetour(fold, scope, { drawn: site, original: site });
      }
    }
  }
  function outOfOrderSpan({ backbone }, { passes }, before, run) {
    const entered = entryOf(run);
    const reached = exitOf(before);
    const from = Math.min(entered, reached);
    const to = Math.max(entered, reached);
    return before.reversed === run.reversed && backbone.segmentsIn(from, to).every((s) => passes[s].total < 2) ? { from, to } : void 0;
  }
  function carryOutOfOrder({ frame, backbone, branches }, { walk, against }, run, { from, to }) {
    branches.carry(`back:${from}:${to}:${against(run)}`, walk, () => ({
      kind: "other",
      form: "out-of-order",
      insertedBp: 0,
      deletedBp: 0,
      refStart: frame.refPos(from),
      refEnd: frame.refPos(to),
      nodes: backbone.segmentNames(from, to)
    }));
  }
  function reportOutOfOrder(fold, scope, before, run) {
    const span = outOfOrderSpan(fold, scope, before, run);
    if (span !== void 0) {
      carryOutOfOrder(fold, scope, run, span);
    }
  }
  function reportMoved(fold, scope) {
    const { runs } = scope.walk;
    const spans = runs.flatMap((run, r) => {
      const span = r > 0 ? outOfOrderSpan(fold, scope, runs[r - 1], run) : void 0;
      return span === void 0 ? [] : [span];
    });
    const stretches = [];
    for (const { from, to } of spans.sort((a, b) => a.from - b.from)) {
      const last = stretches.at(-1);
      if (last !== void 0 && from <= last.to) {
        last.to = Math.max(last.to, to);
      } else {
        stretches.push({ from, to });
      }
    }
    const held = (left, right) => {
      const started = countWhile2(stretches.length, (k) => stretches[k].from <= left);
      const stretch = stretches[started - 1];
      return stretch !== void 0 && stretch.to >= right;
    };
    for (const run of runs) {
      for (const { left, right, moved } of run.drawn) {
        if (moved === true && !held(left, right)) {
          carryOutOfOrder(fold, scope, run, { from: left, to: right });
        }
      }
    }
  }
  function invertedSpan({ threshold, backbone }, { passes, against }, run, pieces) {
    const { segments, segmentsIn } = backbone;
    const passed = pieces.flatMap(({ from, to }) => segmentsIn(from, to));
    const alone = passed.filter((s) => passes[s].total === 1);
    const whole = alone.length === passed.length;
    const aloneBp = alone.reduce((bp, s) => bp + segments[s].length, 0);
    return against(run) && (whole || aloneBp >= threshold) ? {
      start: whole ? run.start : segments[alone[0] ?? 0]?.start ?? 0,
      end: whole ? run.end : segments[alone.at(-1) ?? 0]?.end ?? 0
    } : void 0;
  }
  function reportInversion({ frame, boxed, backbone, nodes, branches }, { walk }, r, inverted) {
    const { runs, lead, tail: tail2 } = walk;
    const { segmentNameAt, segmentNames } = backbone;
    if (inverted !== void 0) {
      const { start, end } = inverted;
      const { anchors } = runs[r];
      const unread = walk.anchors[0].at === anchors[0].at && !lead.nowhere || endStep(walk.anchors.at(-1)) === endStep(anchors.at(-1)) && !tail2.nowhere;
      const short = r === 0 && !lead.nowhere || r === runs.length - 1 && !tail2.nowhere || r === 1 && lead.shortRun || r === runs.length - 2 && tail2.shortRun;
      const key = `inversion:${start}:${end}`;
      branches.readInversion(key, walk, walk.turned ? "closed" : unread ? "unread" : short ? "short" : "closed");
      branches.carry(key, walk, () => ({
        kind: "inversion",
        form: "inversion",
        insertedBp: 0,
        deletedBp: 0,
        refStart: frame.refPos(start),
        refEnd: frame.refPos(end),
        nodes: boxed ? segmentNames(start, end).map(nodes.invertedCopy) : segmentNames(start, end),
        ...start > 0 ? { from: segmentNameAt(start - 1) } : {},
        ...end < frame.refNames.length ? { to: segmentNameAt(end) } : {}
      }));
    }
  }
  function reportRunDetours(fold, scope, run, { lengthOnlyAt: lengthOnlyAt2, byPair }) {
    const { refPos, refBp, siteOf } = fold.frame;
    const { segmentNameAt } = fold.backbone;
    for (const detour of run.drawn) {
      const own = (lengthOnlyAt2.get(detour.pair) ?? []).map(({ visit }) => visit);
      const deletedBp = refBp(detour.left, detour.right);
      if (detour.isAllele) {
        reportDetour(fold, scope, {
          drawn: detour,
          original: detour.original,
          node: byPair.get(detour.pair)?.node
        });
      }
      if (own.length > 0) {
        reportLengthOnly(fold, scope, own, {
          label: `detour:${detour.left}:${detour.right}`,
          flipped: run.reversed
        }, {
          kind: kindOf2(bpOf(own), deletedBp),
          insertedBp: bpOf(own),
          deletedBp,
          refStart: refPos(detour.left),
          refEnd: refPos(detour.right),
          site: siteOf(detour),
          from: segmentNameAt(detour.left - 1),
          to: segmentNameAt(detour.right)
        });
      }
    }
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/visits.js
  function visitOf(kind, node, length, reversed) {
    return {
      kind,
      node,
      reversed,
      length,
      walked: 0,
      absorbed: 0,
      clipped: 0,
      largestHidden: 0,
      largestSkipped: 0,
      passed: 0,
      turned: 0,
      passesTotals: false,
      added: "none",
      skipped: "none"
    };
  }
  function ownVisit(node, length, reversed) {
    return visitOf("own", node, length, reversed);
  }
  function segmentVisit(node, length, reversed) {
    return visitOf("segment", node, length, reversed);
  }
  function around(from, to, skipped) {
    return [...skipped, to].map((end, k) => ({
      from: k === 0 ? from : skipped[k - 1] + 1,
      to: end
    }));
  }
  function walkScope(fold, walk) {
    const { boxed, backbone, nodes } = fold;
    const visits = [];
    const totals = { outerBp: 0, lengthOnlyBp: 0 };
    const onSegment = /* @__PURE__ */ new Map();
    const absorb = (visit, from, to, bp) => {
      nodes.hold(visit.node, walk.hold(from, to));
      visit.absorbed += bp;
    };
    const absorbAround = (visit, from, to, skipped, bp) => {
      around(from, to, skipped).forEach((range2, k) => {
        absorb(visit, range2.from, range2.to, k === 0 ? bp : 0);
      });
    };
    const against = (run) => run.reversed !== walk.mostlyReversed;
    const passes = passesOf(backbone, walk);
    const repeats = repeatSpans(fold, passes);
    const reversedRepeats = new Set(repeats.flatMap(({ from, to, walked }) => walked.against > 0 ? backbone.segmentsIn(from, to) : []));
    return {
      walk,
      dropped: droppedFrom(walk.anchors, walk.runs),
      visits,
      totals,
      onSegment,
      against,
      boxesIn: (run, inverted) => {
        const alone = new Set(inverted === void 0 ? [] : backbone.segmentsIn(inverted.start, inverted.end));
        return (s) => boxed && against(run) && (reversedRepeats.has(s) || alone.has(s));
      },
      passes,
      repeats,
      absorb,
      absorbAround,
      hide: (visit, from, to, skipped, bp, loadedBp) => {
        absorbAround(visit, from, to, skipped, bp);
        visit.largestHidden = Math.max(visit.largestHidden, loadedBp);
      },
      leave: (bp) => {
        totals.outerBp += bp;
      },
      hideLengthOnly: (bp) => {
        totals.lengthOnlyBp += bp;
      }
    };
  }
  function lengthOnlyVisits({ frame, nodes }, { walk, absorb }, groups, at2) {
    return groups.map(({ steps: steps2, bp }) => {
      const first = steps2[0];
      const flipped = readsBackward(steps2, walk.backward);
      const node = nodes.lengthOnlyNode(steps2.length === 1 ? first.name : nodes.joinedName(flipped ? [...steps2].reverse() : steps2), bp, at2);
      if (at2 !== void 0) {
        nodes.replaces(node, frame.refPos(at2.left), frame.refPos(at2.right));
      }
      const visit = ownVisit(node, bp, flipped);
      for (const step2 of steps2) {
        absorb(visit, step2.at, step2.at + 1, step2.length);
      }
      return {
        first: first.at,
        last: steps2.at(-1).at,
        visit,
        steps: steps2.map((step2) => step2.at)
      };
    });
  }
  function inWalkOrder(groups, loaded, backward) {
    const placed2 = [
      ...groups,
      ...loaded === void 0 ? [] : [
        {
          first: firstLoaded(loaded.from, loaded.lengthOnly),
          last: lastLoaded(loaded.to, loaded.lengthOnly),
          visit: loaded.visit
        }
      ]
    ];
    const step2 = ({ first, last }) => backward ? last : first;
    return placed2.sort((a, b) => step2(a) - step2(b)).map(({ visit }) => visit);
  }
  function visitBp({ kind, length, walked, absorbed, clipped }) {
    return kind === "segment" ? { insertedBp: absorbed, skippedBp: length - clipped - walked } : {
      insertedBp: Math.max(0, absorbed + clipped - length),
      skippedBp: Math.max(0, length - clipped - absorbed)
    };
  }
  function foldedSteps(visits) {
    return visits.flatMap((visit, step2) => {
      const { node, clipped, added, skipped } = visit;
      const { largestHidden, largestSkipped, passed, turned: turned2, passesTotals } = visit;
      const { insertedBp, skippedBp } = visitBp(visit);
      return insertedBp > 0 || skippedBp > 0 || clipped > 0 || largestHidden > 0 || largestSkipped > 0 || added === "shared" || skipped === "shared" ? [
        {
          step: step2,
          node,
          ...added === "shared" ? {} : { insertedBp },
          ...skipped === "shared" || passesTotals ? {} : { skippedBp },
          clippedBp: clipped,
          ...added === "none" ? { largestInsertedBp: largestHidden } : {},
          ...skipped === "none" ? { largestSkippedBp: largestSkipped } : {},
          ...passed > 0 && !passesTotals ? { passedBp: passed, turnedBp: turned2 } : {}
        }
      ] : [];
    });
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/outside-runs.js
  function endPlace({ refNameAt }, run, side) {
    const ref = side === "lead" ? firstRef(run.anchors[0]) : lastRef(run.anchors.at(-1));
    const onRight = side === "tail" !== run.reversed;
    return {
      label: `${onRight ? "tail" : "lead"}:${refNameAt(ref)}`,
      flipped: run.reversed
    };
  }
  function unanchoredEnd({ frame }, { walk }, run, side) {
    const first = run.anchors[0];
    const last = run.anchors.at(-1);
    const place2 = endPlace(frame, run, side);
    return side === "lead" ? { place: place2, from: 0, to: first.at, bp: first.bp, boundary: entryOf(run) } : {
      place: place2,
      from: endStep(last),
      to: walk.steps,
      bp: walk.bp - frame.endBp(last),
      boundary: exitOf(run)
    };
  }
  function foldUnanchored(fold, scope, { place: place2, from, to, bp, boundary, allele, hideIn, form }) {
    const { threshold, nodes, leaderOf } = fold;
    const { walk, visits, absorbAround, hide, hideLengthOnly } = scope;
    const lengthOnly2 = walk.lengthOnly(from, to);
    const loadedBp = bp - bpOf(lengthOnly2);
    const groups = lengthOnlyVisits(fold, scope, lengthOnlyGroups(lengthOnly2, threshold, {
      keepShort: hideIn === void 0
    }));
    const own = groups.map(({ visit }) => visit);
    const groupBp = bpOf(own);
    const skipped = groups.flatMap((group) => group.steps);
    const drawnBp = (allele === void 0 ? void 0 : leaderOf.get(alleleKey(allele)))?.inserted ?? loadedBp;
    const node = loadedBp >= threshold || hideIn === void 0 && loadedBp > 0 ? nodes.branchNode(`${place2.label}:${drawnBp}`, drawnBp) : void 0;
    const loaded = node === void 0 ? void 0 : ownVisit(node, drawnBp, place2.flipped);
    hideLengthOnly(bpOf(lengthOnly2) - groupBp);
    if (loaded !== void 0) {
      absorbAround(loaded, from, to, skipped, bp - groupBp);
    } else if (hideIn !== void 0 && to > from) {
      hide(hideIn, from, to, skipped, bp - groupBp, loadedBp);
    } else if (own[0] !== void 0) {
      absorbAround(own[0], from, to, skipped, bp - groupBp);
    }
    visits.push(...inWalkOrder(groups, loaded === void 0 ? void 0 : { visit: loaded, from, to, lengthOnly: lengthOnly2 }, walk.backward));
    if (node !== void 0) {
      reportOutsideRun(fold, scope, {
        node,
        form,
        insertedBp: drawnBp,
        boundary,
        allele
      });
    }
    if (own.length > 0) {
      reportLengthOnlyAt(fold, scope, own, place2, boundary);
    }
  }
  function foldEndLengthOnly(fold, scope, { place: place2, from, to, boundary }) {
    const groups = lengthOnlyVisits(fold, scope, lengthOnlyGroups(scope.walk.lengthOnly(from, to), fold.threshold, {
      keepShort: true
    }));
    const own = groups.map(({ visit }) => visit);
    scope.visits.push(...own);
    if (own.length > 0) {
      reportLengthOnlyAt(fold, scope, own, place2, boundary);
    }
    return bpOf(own);
  }
  function openVisit({ nodes }, { visits, absorb }, { open, node, reversed }, { from, to, bp }) {
    const visit = ownVisit(node, nodes.lengthOf(node), reversed);
    absorb(visit, from, to, bp);
    visit.clipped = Math.max(0, open.own - bp);
    visits.push(visit);
  }
  function foldWalkEnd(fold, scope, run, side) {
    const { walk, leave } = scope;
    const { read, nowhere, open, turns: turns2 } = walk[side];
    const overhang = unanchoredEnd(fold, scope, run, side);
    const node = open === void 0 ? void 0 : reportOpen(fold, scope, open);
    if (!read) {
      if (side === "lead") {
        reportWalkEnd(fold, scope, run, side);
      }
      foldUnanchored(fold, scope, { ...overhang, form: "overhang" });
      if (side === "tail") {
        reportWalkEnd(fold, scope, run, side);
      }
    } else if (open !== void 0 && node !== void 0) {
      openVisit(fold, scope, { open, node, reversed: run.reversed }, overhang);
    } else {
      if (nowhere) {
        reportWalkEnd(fold, scope, run, side);
      }
      if (turns2 && run.reversed === walk.mostlyReversed) {
        reportStrandSwitch(fold, scope, run, side);
      }
      const lengthOnlyBp = open === void 0 ? foldEndLengthOnly(fold, scope, overhang) : 0;
      if (overhang.to > overhang.from) {
        leave(overhang.bp - lengthOnlyBp);
      }
    }
  }
  function foldJunction(fold, scope, before, run) {
    const { walk, visits } = scope;
    const { allele, ...held } = junctionBetween(fold.frame, walk, before, run, fold.threshold);
    foldUnanchored(fold, scope, {
      ...held,
      allele: fold.clusterJunctions ? allele : void 0,
      hideIn: visits.at(-1),
      form: "junction"
    });
    reportOutOfOrder(fold, scope, before, run);
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/run-visits.js
  function insertionVisit({ frame, nodes }, { walk }, run, detour, boxing) {
    const { refNameAt, refPos } = frame;
    const name2 = detour.right > detour.left ? `ins:${refNameAt(detour.left - 1)}:${detour.inserted}:${refNameAt(detour.right)}` : `ins:${refNameAt(detour.left - 1)}:${detour.inserted}`;
    const node = boxing ? nodes.insideInversion(name2, detour.inserted, detour) : nodes.branchNode(name2, detour.inserted, detour);
    const { left, right } = detour.original;
    nodes.replaces(node, refPos(left), refPos(right));
    return ownVisit(node, detour.inserted, boxing ? walk.mostlyReversed : run.reversed);
  }
  function runElements(fold, scope, run, pieces, inverted) {
    const { frame, backbone, nodes } = fold;
    const { walk } = scope;
    const inBox = scope.boxesIn(run, inverted);
    const bySegment = /* @__PURE__ */ new Map();
    const byPair = /* @__PURE__ */ new Map();
    const lengthOnlyAt2 = /* @__PURE__ */ new Map();
    const elements = [];
    for (const { from, to, detour } of pieces) {
      for (const s of backbone.segmentsIn(from, to)) {
        const segment = backbone.segments[s];
        const boxed = inBox(s);
        const visit = segmentVisit(boxed ? nodes.invertedCopy(segment.name) : segment.name, segment.length, boxed ? walk.mostlyReversed : run.reversed);
        visit.clipped = segment.length - frame.refBp(Math.max(from, segment.start), Math.min(to, segment.end));
        bySegment.set(s, visit);
        const there = scope.onSegment.get(s);
        if (there === void 0) {
          scope.onSegment.set(s, [visit]);
        } else {
          there.push(visit);
        }
        elements.push(visit);
      }
      if (detour !== void 0) {
        const groups = lengthOnlyVisits(fold, scope, detour.lengthOnly, detour);
        lengthOnlyAt2.set(detour.pair, groups);
        const allele = detour.inserted > 0 ? insertionVisit(fold, scope, run, detour, inBox(backbone.segmentOf[detour.left - 1]) && inBox(backbone.segmentOf[detour.right])) : void 0;
        if (allele !== void 0) {
          byPair.set(detour.pair, allele);
        }
        elements.push(...inRefOrder(run, inWalkOrder(groups, allele === void 0 ? void 0 : {
          visit: allele,
          ...detour.held,
          lengthOnly: walk.lengthOnly(detour.held.from, detour.held.to)
        }, walk.backward)));
      }
    }
    return {
      bySegment,
      byPair,
      lengthOnlyAt: lengthOnlyAt2,
      jumps: new Set(run.drawn.flatMap((d) => d.right > d.left ? [d.pair] : [])),
      runVisits: inRefOrder(run, elements)
    };
  }
  function passedBetween(dropped, run, before, anchor) {
    const { left, right } = gapBetween(before, anchor);
    const leaves = endStep(before);
    const turnedAt = /* @__PURE__ */ new Map();
    const unsure = [];
    let first = 0;
    let past = dropped.length;
    while (first < past) {
      const mid = first + past >>> 1;
      if (dropped[mid].at < leaves) {
        first = mid + 1;
      } else {
        past = mid;
      }
    }
    for (let d = first; d < dropped.length && dropped[d].at < anchor.at; d++) {
      const stretch = dropped[d];
      const turned2 = stretch.reversed !== run.reversed;
      const low = Math.max(left, stretch.from);
      const high = Math.min(right, stretch.to);
      eachRead(stretch, low, high, (from, to) => {
        for (let ref = from; ref < to; ref++) {
          turnedAt.set(ref, turned2 && turnedAt.get(ref) !== false);
        }
      });
      if (high > low && skipsUnplaced(stretch)) {
        unsure.push({ from: low, to: high });
      }
    }
    return { turnedAt, unsure };
  }
  function foldGap({ frame, backbone }, { walk, dropped, absorbAround, hide, hideLengthOnly }, { bySegment, byPair, lengthOnlyAt: lengthOnlyAt2, jumps }, run, { before, anchor, pair, home }) {
    const { refBp, endBp } = frame;
    const drawnAs = byPair.get(pair);
    const gapBp = anchor.bp - endBp(before);
    const from = endStep(before);
    const lengthOnlyBp = bpOf(walk.lengthOnly(from, anchor.at));
    const groups = lengthOnlyAt2.get(pair) ?? [];
    const groupBp = bpOf(groups.map(({ visit }) => visit));
    const skipped = groups.flatMap((group) => group.steps);
    hideLengthOnly(lengthOnlyBp - groupBp);
    if (drawnAs === void 0) {
      hide(home, from, anchor.at, skipped, gapBp - groupBp, gapBp - lengthOnlyBp);
    } else {
      absorbAround(drawnAs, from, anchor.at, skipped, gapBp - groupBp);
    }
    const { left, right } = gapBetween(before, anchor);
    if (!jumps.has(pair) && right > left) {
      for (const s of backbone.segmentsIn(left, right)) {
        const visit = bySegment.get(s);
        if (visit !== void 0) {
          visit.largestSkipped = Math.max(visit.largestSkipped, refBp(left, right));
        }
      }
      const { turnedAt, unsure } = passedBetween(dropped, run, before, anchor);
      for (const [ref, turned2] of turnedAt) {
        const visit = bySegment.get(backbone.segmentOf[ref]);
        if (visit !== void 0) {
          const bp = refBp(ref, ref + 1);
          visit.passed += bp;
          visit.turned += turned2 ? bp : 0;
        }
      }
      for (const { from: low, to: high } of unsure) {
        for (const s of backbone.segmentsIn(low, high)) {
          const visit = bySegment.get(s);
          if (visit !== void 0) {
            visit.passesTotals = true;
          }
        }
      }
    }
  }
  function followStretch({ frame, backbone }, { absorb }, { bySegment }, anchor, home) {
    const { segments, segmentOf } = backbone;
    const lowest = segmentOf[anchor.from];
    const highest = segmentOf[anchor.to - 1];
    let reached = home;
    for (let k = 0; k <= highest - lowest; k++) {
      const s = anchor.reversed ? highest - k : lowest + k;
      const from = Math.max(anchor.from, segments[s].start);
      const to = Math.min(anchor.to, segments[s].end);
      const visit = bySegment.get(s);
      if (visit === void 0) {
        const at2 = anchor.reversed ? anchor.at + anchor.to - to : anchor.at + from - anchor.from;
        absorb(reached, at2, at2 + to - from, frame.refBp(from, to));
      } else {
        visit.walked += frame.refBp(from, to);
        reached = visit;
      }
    }
    return reached;
  }
  function hideChange({ frame, backbone }, { bySegment }, { left, right, own }, home) {
    home.absorbed += own;
    home.largestHidden = Math.max(home.largestHidden, own);
    if (right > left) {
      const bp = frame.refBp(left, right);
      const last = backbone.segmentOf[right - 1];
      for (let s = backbone.segmentOf[left]; s <= last; s++) {
        const visit = bySegment.get(s);
        if (visit !== void 0) {
          visit.largestSkipped = Math.max(visit.largestSkipped, bp);
        }
      }
    }
  }
  function followTotals({ frame, backbone }, { absorb }, { bySegment }, anchor, home) {
    const { from, to, reversed, totals } = anchor;
    const segments = backbone.segmentsIn(from, to).map((s) => {
      const low = Math.max(from, backbone.segments[s].start);
      const high = Math.min(to, backbone.segments[s].end);
      return { low, high, bp: frame.refBp(low, high), visit: bySegment.get(s) };
    });
    const on2 = segments.filter(({ visit }) => visit !== void 0);
    const ofBp = on2.reduce((sum, { bp }) => sum + bp, 0);
    let ahead = ofBp - on2.length;
    let reached = home;
    let passed = 0;
    let added = 0;
    let skipped = 0;
    for (const { low, high, bp, visit } of reversed ? segments.reverse() : segments) {
      if (visit === void 0) {
        const at2 = anchor.at + (reversed ? to - high : low - from);
        absorb(reached, at2, at2 + high - low, bp);
      } else {
        passed += bp;
        ahead -= bp - 1;
        const share = shareOf2(totals, passed, ofBp);
        const skips = Math.min(bp, Math.max(Math.min(share.skippedBp - skipped, bp - 1), totals.skippedBp - skipped - ahead));
        visit.walked += bp - skips;
        visit.absorbed += share.addedBp - added;
        const held = on2.length > 1 ? "shared" : "alone";
        if (totals.addedBp > 0 && visit.added !== "shared") {
          visit.added = held;
        }
        if (totals.skippedBp > 0 && visit.skipped !== "shared") {
          visit.skipped = held;
        }
        reached = visit;
        added = share.addedBp;
        skipped += skips;
      }
    }
    return reached;
  }
  function followAnchor(fold, scope, elements, anchor, home) {
    const { folded, totals, from, to, reversed } = anchor;
    if (totals !== void 0) {
      return followTotals(fold, scope, elements, { ...anchor, totals }, home);
    }
    if (folded === void 0) {
      return followStretch(fold, scope, elements, anchor, home);
    }
    const { left, right, own } = folded.table;
    const { segmentOf } = fold.backbone;
    const n = changesIn(anchor);
    const only = segmentOf[from] === segmentOf[to - 1] ? elements.bySegment.get(segmentOf[from]) : void 0;
    let reached = only ?? home;
    let start = reversed ? to : from;
    const follow = (end) => {
      const [low, high] = reversed ? [end, start] : [start, end];
      if (only === void 0) {
        reached = followStretch(fold, scope, elements, {
          from: low,
          to: high,
          reversed,
          at: anchor.at + (reversed ? to - high : low - from)
        }, reached);
      } else {
        only.walked += fold.frame.refBp(low, high);
      }
    };
    for (let k = 0; k < n; k++) {
      const c = changeAt(folded, reversed ? n - 1 - k : k);
      const change = { left: left[c], right: right[c], own: own[c] };
      follow(reversed ? change.right : change.left);
      hideChange(fold, elements, change, reached);
      start = reversed ? change.left : change.right;
    }
    follow(reversed ? from : to);
    return reached;
  }
  function followAnchors(fold, scope, run, elements) {
    let home = elements.runVisits[0];
    run.anchors.forEach((anchor, pair) => {
      const before = run.anchors[pair - 1];
      if (before !== void 0) {
        foldGap(fold, scope, elements, run, { before, anchor, pair, home });
      }
      home = followAnchor(fold, scope, elements, anchor, home);
    });
  }
  function foldRun(fold, scope, run, r) {
    const { walk, visits } = scope;
    const before = walk.runs[r - 1];
    if (before === void 0) {
      foldWalkEnd(fold, scope, run, "lead");
    } else {
      foldJunction(fold, scope, before, run);
    }
    const pieces = piecesOf(run);
    const inverted = invertedSpan(fold, scope, run, pieces);
    reportInversion(fold, scope, r, inverted);
    const elements = runElements(fold, scope, run, pieces, inverted);
    for (const visit of elements.runVisits) {
      visits.push(visit);
    }
    followAnchors(fold, scope, run, elements);
    reportRunDetours(fold, scope, run, elements);
    if (r === walk.runs.length - 1) {
      foldWalkEnd(fold, scope, run, "tail");
    }
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/fold-walk.js
  var onNode = (visit) => visit.walked + visit.passed > 0;
  function unionBp(ranges, refBp) {
    let bp = 0;
    let reached = -1;
    for (const [from, to] of [...ranges].sort((a, b) => a[0] - b[0])) {
      const start = Math.max(from, reached);
      if (to > start) {
        bp += refBp(start, to);
        reached = to;
      }
    }
    return bp;
  }
  function creditReads({ frame, backbone }, { walk, onSegment }) {
    const { segments, segmentsIn } = backbone;
    const reads = /* @__PURE__ */ new Map();
    for (const anchor of walk.anchors) {
      for (const s of segmentsIn(anchor.from, anchor.to)) {
        const { start, end, length } = segments[s];
        if (length === 0 || onSegment.get(s)?.some(onNode) !== true) {
          const from = Math.max(anchor.from, start);
          const to = Math.min(anchor.to, end);
          eachRead(anchor, from, to, (first, past) => {
            if (frame.refBp(first, past) > 0 || length === 0) {
              const read = reads.get(s) ?? {
                along: [],
                against: [],
                isUnsure: false
              };
              (anchor.reversed ? read.against : read.along).push([first, past]);
              read.isUnsure || (read.isUnsure = skipsUnplaced(anchor));
              reads.set(s, read);
            }
          });
        }
      }
    }
    const passedNodes = [];
    const inRefOrder2 = [...reads].sort((a, b) => a[0] - b[0]);
    for (const [s, { along, against, isUnsure }] of inRefOrder2) {
      const { name: name2, length } = segments[s];
      const on2 = onSegment.get(s) ?? [];
      const isEitherWay = isUnsure && along.length > 0 && against.length > 0;
      if (isEitherWay && on2.length === 0) {
        passedNodes.push({ node: name2 });
      } else if (length === 0) {
        passedNodes.push({ node: name2, reversed: along.length === 0 });
      } else {
        const againstBp = unionBp(against, frame.refBp);
        const visit = on2[0];
        if (visit === void 0) {
          passedNodes.push({
            node: name2,
            reversed: againstBp > unionBp(along, frame.refBp)
          });
        } else {
          const passedBp = unionBp([...along, ...against], frame.refBp);
          visit.passed += passedBp;
          visit.passesTotals || (visit.passesTotals = isUnsure);
          visit.turned += visit.reversed ? passedBp - againstBp : againstBp;
        }
      }
    }
    return passedNodes;
  }
  function offReference(fold, scope) {
    const { walk, visits, absorbAround } = scope;
    const lengthOnly2 = walk.lengthOnly(0, walk.steps);
    const loadedBp = walk.bp - bpOf(lengthOnly2);
    const groups = lengthOnlyVisits(fold, scope, lengthOnlyGroups(lengthOnly2, fold.threshold, { keepShort: true }));
    const skipped = groups.flatMap((group) => group.steps);
    const loaded = loadedBp > 0 ? ownVisit(fold.nodes.branchNode(`off:${walk.index}:${loadedBp}`, loadedBp), loadedBp, false) : void 0;
    const holder = loaded ?? groups[0]?.visit;
    if (holder !== void 0) {
      absorbAround(holder, 0, walk.steps, skipped, loadedBp);
    }
    visits.push(...inWalkOrder(groups, loaded === void 0 ? void 0 : { visit: loaded, from: 0, to: walk.steps, lengthOnly: lengthOnly2 }, walk.backward));
  }
  function foldWalk(fold, walk) {
    const scope = walkScope(fold, walk);
    const { visits, totals } = scope;
    reportRepeats(fold, scope);
    reportUnwalked(fold, scope);
    reportMoved(fold, scope);
    walk.runs.forEach((run, r) => {
      foldRun(fold, scope, run, r);
    });
    if (walk.runs.length === 0) {
      offReference(fold, scope);
    }
    const passedNodes = creditReads(fold, scope);
    const total = (pick) => visits.reduce((sum, visit) => sum + pick(visit), 0);
    return {
      walk,
      sequence: visits.map((v) => stepText(v.node, v.reversed)),
      originalBp: walk.bp,
      foldedBp: total((v) => v.length),
      insertedBp: total((v) => visitBp(v).insertedBp),
      skippedBp: total((v) => visitBp(v).skippedBp),
      clippedBp: total((v) => v.clipped),
      outerBp: totals.outerBp,
      lengthOnlyBp: totals.lengthOnlyBp,
      steps: foldedSteps(visits),
      ...passedNodes.length > 0 ? { passedNodes } : {}
    };
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/haplotypes.js
  function haplotypeKey(tracks, index) {
    return tracks[index]?.haplotype ?? index;
  }
  function haplotypeCounter(tracks) {
    const numbers2 = /* @__PURE__ */ new Map();
    const numberOf = tracks.map((_, index) => {
      const key = haplotypeKey(tracks, index);
      const number = numbers2.get(key) ?? numbers2.size;
      numbers2.set(key, number);
      return number;
    });
    const countOf2 = tracks.map((track) => track.count ?? 1);
    const countedIn = new Float64Array(numbers2.size);
    const counted2 = new Float64Array(numbers2.size);
    let call = 0;
    return (indices) => {
      call += 1;
      let sum = 0;
      for (const index of indices) {
        const number = numberOf[index];
        const before = countedIn[number] === call ? counted2[number] : 0;
        const count2 = Math.max(before, countOf2[index]);
        sum += count2 - before;
        countedIn[number] = call;
        counted2[number] = count2;
      }
      return sum;
    };
  }
  function haplotypesOf2(tracks) {
    return haplotypeCounter(tracks)(tracks.keys());
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/snap.js
  function snapLeaders(walks, leaderOf, isOpen, haplotypesIn2, { refPos }, { threshold, snap }) {
    const snapOf = /* @__PURE__ */ new Map();
    if (!(snap > 0)) {
      return snapOf;
    }
    const carried = /* @__PURE__ */ new Map();
    for (const { runs, index } of walks) {
      for (const detour of runs.flatMap((run) => run.detours)) {
        const allele = leaderOf.get(alleleKey(detour));
        if (detour.isAllele && allele !== void 0 && !isOpen(allele)) {
          const key = alleleKey(allele);
          const seen = carried.get(key) ?? { allele, walks: /* @__PURE__ */ new Set() };
          carried.set(key, { allele, walks: seen.walks.add(index) });
        }
      }
    }
    const near3 = (leader, allele) => {
      const left = Math.abs(refPos(leader.left) - refPos(allele.left));
      const right = Math.abs(refPos(leader.right) - refPos(allele.right));
      return left <= snap && right <= snap && left + right < threshold && leader.inserted > 0 === allele.inserted > 0 && nearSize(leader.inserted, allele.inserted, snap) && leader.right > leader.left === allele.right > allele.left;
    };
    const mostCarriedFirst = [...carried.values()].map(({ allele, walks: held }) => ({ allele, count: haplotypesIn2(held) })).sort((a, b) => b.count - a.count || a.allele.left - b.allele.left || a.allele.right - b.allele.right || a.allele.inserted - b.allele.inserted);
    const leadersIn = /* @__PURE__ */ new Map();
    for (const { allele } of mostCarriedFirst) {
      const stretch = Math.floor(refPos(allele.left) / snap);
      const leader = [stretch - 1, stretch, stretch + 1].flatMap((at2) => leadersIn.get(at2) ?? []).find((l) => near3(l, allele));
      if (leader === void 0) {
        leadersIn.set(stretch, [...leadersIn.get(stretch) ?? [], allele]);
      } else {
        snapOf.set(alleleKey(allele), leader);
      }
    }
    return snapOf;
  }
  function coverageOf(runs) {
    const count2 = overlapCounter(runs.map((run) => run.start), runs.map((run) => run.end));
    return (run, a, b) => {
      const left = Math.min(a, b);
      const right = Math.max(a, b);
      const own = run.start < right && left < run.end ? 1 : 0;
      return count2(left, right) > own;
    };
  }
  function drawnAlleles(run, detours, isCovered, leaderOf, snapOf) {
    const drawn = /* @__PURE__ */ new Map();
    const along = inRefOrder(run, detours);
    let reached = run.start;
    along.forEach((detour, k) => {
      const own = detour.isAllele ? leaderOf.get(alleleKey(detour)) ?? detour : detour;
      const near3 = detour.isAllele && detour.lengthOnly.length === 0 ? snapOf.get(alleleKey(own)) : void 0;
      const next = along[k + 1]?.left ?? run.end;
      const allele = near3 !== void 0 && near3.left > reached && near3.right < next && !isCovered(run, own.left, near3.left) && !isCovered(run, own.right, near3.right) ? near3 : own;
      drawn.set(detour, allele);
      reached = allele.right;
    });
    return drawn;
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/sites.js
  function siteKeyOf({ leaves, rejoins }) {
    return `${leaves}:${rejoins}`;
  }
  function openSiteTest(openSites, siteOf) {
    const opened = new Set(openSites === "all" ? [] : openSites.map(siteKeyOf));
    return (allele) => openSites === "all" || allele.join === void 0 && opened.has(siteKeyOf(siteOf(allele)));
  }
  function siteLeaders(walks, frame, haplotypesIn2, { threshold, cluster, clusterJunctions }, isOpen) {
    if (!cluster) {
      return {
        leaderOf: /* @__PURE__ */ new Map(),
        openLeaderOf: /* @__PURE__ */ new Map()
      };
    }
    const siteWalks = /* @__PURE__ */ new Map();
    const tallySite = (site, index) => {
      const seen = siteWalks.get(alleleKey(site)) ?? { site, walks: /* @__PURE__ */ new Set() };
      siteWalks.set(alleleKey(site), { site, walks: seen.walks.add(index) });
    };
    for (const walk of walks) {
      const { runs, index, lead, tail: tail2 } = walk;
      runs.slice(1).forEach((run, r) => {
        const { allele } = junctionBetween(frame, walk, runs[r], run, threshold);
        if (clusterJunctions && allele !== void 0) {
          tallySite(allele, index);
        }
      });
      for (const { detours } of runs) {
        for (const { left, right, inserted, isAllele } of detours) {
          if (isAllele) {
            tallySite({ left, right, inserted }, index);
          }
        }
      }
      for (const { open } of [lead, tail2]) {
        if (open?.emitted === true) {
          tallySite(open.site, index);
        }
      }
    }
    const tallyOf = (junction) => new Map([...siteWalks].flatMap(([key, { site, walks: carried }]) => site.join !== void 0 === junction ? [
      [
        key,
        { allele: site, haplotypes: haplotypesIn2(carried) }
      ]
    ] : []));
    const sites = tallyOf(false);
    const junctions = junctionLeaders(tallyOf(true), threshold);
    return {
      leaderOf: new Map([
        ...clusterLeaders(sites, threshold, isOpen),
        ...[...junctions.leaderOf].map(([key, leader]) => {
          const open = junctions.openLeaderOf.get(key);
          return [
            key,
            open !== void 0 && isOpen(leader) ? open : leader
          ];
        })
      ]),
      openLeaderOf: new Map([
        ...clusterLeaders(sites, threshold, () => true),
        ...junctions.openLeaderOf
      ])
    };
  }
  function drawnWalks(walks, leaderOf, snapOf) {
    return walks.map((walk) => {
      const isCovered = coverageOf(walk.runs);
      return {
        ...walk,
        runs: walk.runs.map(({ detours, ...run }) => {
          const alleles = drawnAlleles(run, detours, isCovered, leaderOf, snapOf);
          return {
            ...run,
            drawn: detours.map((detour) => {
              const { left, right, inserted } = alleles.get(detour);
              return {
                ...detour,
                left,
                right,
                inserted,
                original: detour
              };
            })
          };
        })
      };
    });
  }
  function foldedSites(walks, { refBp, endBp, siteOf }, haplotypesIn2, haplotypeOf) {
    const sites = [];
    const numbers2 = /* @__PURE__ */ new Map();
    const drawn = /* @__PURE__ */ new Map();
    const draw = (key, walk) => {
      drawn.set(key, (drawn.get(key) ?? /* @__PURE__ */ new Set()).add(haplotypeOf(walk)));
    };
    const siteNumber = (left, right) => {
      const site = siteOf({ left, right, inserted: 0 });
      const key = siteKeyOf(site);
      const number = numbers2.get(key) ?? sites.length;
      if (number === sites.length) {
        numbers2.set(key, number);
        sites.push({ key, site, walks: [] });
      }
      return number;
    };
    const merge = (number, index) => {
      const { walks: carried } = sites[number];
      if (carried[carried.length - 1] !== index) {
        carried.push(index);
      }
    };
    let siteOfChange;
    const mergeFolded = ({ folded }, index) => {
      if (folded === void 0) {
        return;
      }
      const { left, right, own, list: list2 } = folded.table;
      siteOfChange ?? (siteOfChange = Array.from({ length: left.length }, (_, c) => own[c] > 0 || refBp(left[c], right[c]) > 0 ? siteNumber(left[c], right[c]) : -1));
      for (let k = folded.lo; k < folded.hi; k++) {
        const number = siteOfChange[list2[k]];
        if (number >= 0) {
          merge(number, index);
        }
      }
    };
    for (const { runs, index } of walks) {
      for (const { anchors, drawn: detours } of runs) {
        for (const { isAllele, left, right } of detours) {
          if (isAllele) {
            draw(siteKeyOf(siteOf({ left, right, inserted: 0 })), index);
          }
        }
        const detourAt = new Map(detours.map((detour) => [detour.pair, detour]));
        anchors.forEach((anchor, pair) => {
          mergeFolded(anchor, index);
          const before = anchors[pair - 1];
          if (before !== void 0) {
            const { left, right } = gapBetween(before, anchor);
            const detour = detourAt.get(pair);
            if (detour?.moved !== true && (anchor.bp > endBp(before) || refBp(left, right) > 0)) {
              if (detour !== void 0) {
                draw(siteKeyOf(siteOf({ left, right, inserted: 0 })), index);
              } else {
                merge(siteNumber(left, right), index);
              }
            }
          }
        });
      }
    }
    const listed2 = sites.map(({ key, site, walks: carried }) => {
      const drawing = drawn.get(key);
      const folding = drawing === void 0 ? carried : carried.filter((walk) => !drawing.has(haplotypeOf(walk)));
      return {
        partly: drawing !== void 0,
        folding,
        site: { ...site, haplotypes: haplotypesIn2(folding) }
      };
    });
    const inOrder2 = (partly) => listed2.filter((entry2) => entry2.partly === partly && entry2.folding.length > 0).map((entry2) => entry2.site).sort((a, b) => a.leaves - b.leaves || a.rejoins - b.rejoins);
    return { mergedSites: inOrder2(false), partlyMergedSites: inOrder2(true) };
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/node-registry.js
  function nodeRegistry({ refNames, refPos, siteOf }, { segments, names: backbone, unusedName }, taken) {
    const folded = /* @__PURE__ */ new Map();
    const members = /* @__PURE__ */ new Map();
    for (const { name: name2, start, end, length } of segments) {
      folded.set(name2, {
        name: name2,
        sequenceLength: length,
        kind: "reference",
        refStart: refPos(start),
        refEnd: refPos(end)
      });
      members.set(name2, new Set(refNames.slice(start, end)));
    }
    const replacedBy = /* @__PURE__ */ new Map();
    const unlike = /* @__PURE__ */ new Set();
    const replaces = (name2, refStart, refEnd) => {
      const seen = replacedBy.get(name2);
      if (seen === void 0) {
        replacedBy.set(name2, { refStart, refEnd });
      } else if (seen.refStart !== refStart || seen.refEnd !== refEnd) {
        unlike.add(name2);
      }
    };
    const placedAt = /* @__PURE__ */ new Map();
    const unplaced = /* @__PURE__ */ new Set();
    const placeNode = (name2, length, at2, lengthOnly2) => {
      const place2 = at2 === void 0 ? "" : siteKeyOf(siteOf(at2));
      if ((placedAt.get(name2) ?? place2) !== place2) {
        unplaced.add(name2);
        unlike.add(name2);
      }
      placedAt.set(name2, place2);
      if (!folded.has(name2)) {
        folded.set(name2, {
          name: name2,
          sequenceLength: length,
          kind: "branch",
          ...at2 === void 0 ? {} : {
            refStart: refPos(at2.left),
            refEnd: refPos(at2.right),
            site: siteOf(at2)
          },
          ...lengthOnly2 ? { lengthOnly: lengthOnly2 } : {}
        });
        members.set(name2, /* @__PURE__ */ new Set());
      }
      return name2;
    };
    const branchNode = (name2, length, at2) => placeNode(unusedName(name2), length, at2, false);
    const joinedNames = /* @__PURE__ */ new Map();
    const joinedTaken = /* @__PURE__ */ new Set();
    const unusedJoinedName = unusedNamer((name2) => taken(name2) || backbone.has(name2) || joinedTaken.has(name2));
    const joinedName = (steps2) => {
      const key = steps2.map((step2) => step2.name).join("\0");
      const name2 = joinedNames.get(key) ?? unusedJoinedName(`${steps2[0].name}~${steps2.at(-1).name}`);
      joinedNames.set(key, name2);
      joinedTaken.add(name2);
      return name2;
    };
    const invertedCopy = (name2) => {
      const original = folded.get(name2);
      const copy = unusedName(`inv:${name2}`);
      if (!folded.has(copy)) {
        folded.set(copy, {
          ...original,
          name: copy,
          kind: "branch",
          invertedOf: name2
        });
        members.set(copy, new Set(members.get(name2)));
      }
      return copy;
    };
    return {
      replaces,
      branchNode,
      lengthOnlyNode: (name2, length, at2) => placeNode(name2, length, at2, true),
      joinedName,
      invertedCopy,
      insideInversion: (name2, length, at2) => branchNode(`inv:${name2}`, length, at2),
      lengthOf: (name2) => folded.get(name2).sequenceLength,
      hold: (name2, held) => {
        const holding = members.get(name2);
        for (const member of held) {
          holding.add(member);
        }
      },
      placeSite: (name2, site) => {
        const node = folded.get(name2);
        if (node !== void 0) {
          node.site = site;
        }
      },
      setCluster: (name2, cluster) => {
        const node = folded.get(name2);
        if (node !== void 0) {
          node.cluster = cluster;
        }
      },
      nodeList: () => [...folded.values()].map((node) => {
        const replaced = replacedBy.get(node.name);
        const { refStart: _, refEnd: __, site: ___, ...unsited } = node;
        const placed2 = unplaced.has(node.name) ? unsited : node;
        return replaced === void 0 || unlike.has(node.name) ? placed2 : { ...placed2, replaces: replaced };
      }),
      memberLists: () => Object.fromEntries([...members].map(([name2, held]) => [name2, [...held]]))
    };
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/reference.js
  function referenceFrame(refNames, refLengths, refBase) {
    const offsets = offsetsOf(refLengths);
    const refPos = (boundary) => refBase + offsets[boundary];
    const refBp = (from, to) => offsets[to] - offsets[from];
    const siteOf = ({ left, right, beyond }) => beyond === void 0 ? { leaves: refPos(left), rejoins: refPos(right) } : beyond < refPos(left) ? { leaves: beyond, rejoins: refPos(left) } : { leaves: refPos(left), rejoins: beyond };
    return {
      refNames,
      offsets,
      refPos,
      refBp,
      siteOf,
      refNameAt: (ref) => refNames[ref],
      endBp: (anchor) => bpPast(anchor, offsets),
      unwalkedPast: (boundary, leftward) => leftward ? refBp(0, boundary) : refBp(boundary, refNames.length)
    };
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/crossing.js
  var REFERENCE_TRACK = 0;
  var SITED = /* @__PURE__ */ new Set([
    "detour",
    "length-only",
    "inversion",
    "repeat",
    "out-of-order"
  ]);
  function crossingHaplotypes(fold, tracks) {
    if (!fold.folded) {
      return [];
    }
    const besideReference2 = besideReferenceCounter(fold, tracks);
    return crossingWalks(fold, tracks).map((walks) => walks === void 0 ? void 0 : besideReference2(walks));
  }
  function crossingWalks(fold, tracks) {
    const { nodes, tracks: folded, walks, branches } = fold;
    if (tracks.length !== walks.length) {
      throw new Error(`crossingHaplotypes takes a track per walk of the result, ${walks.length}, and was given ${tracks.length}`);
    }
    const byName = new Map(nodes.map((node) => [node.name, node]));
    const reference = folded[0]?.sequence ?? [];
    const backbone = new Map(reference.map((step2, i) => [nodeName2(step2), i]));
    const lastJunction = reference.length - 2;
    const place2 = (step2) => {
      const node = byName.get(nodeName2(step2));
      const index = backbone.get(node?.invertedOf ?? nodeName2(step2));
      return index === void 0 ? void 0 : {
        index,
        reversed: isReversedStep(step2) !== (node?.invertedOf !== void 0)
      };
    };
    const walkedJunctions = folded.map(({ sequence }) => {
      const places = sequence.map(place2);
      const walked = /* @__PURE__ */ new Set();
      places.slice(1).forEach((b, k) => {
        const a = places[k];
        if (a !== void 0 && b !== void 0 && a.reversed === b.reversed && Math.abs(a.index - b.index) === 1 && b.index > a.index !== a.reversed) {
          walked.add(Math.min(a.index, b.index));
        }
      });
      return walked;
    });
    const readSpans = walks.map(({ track, steps: steps2 }) => {
      const differs = new Map(steps2.map((step2) => [step2.step, step2]));
      let first = Infinity;
      let last = -Infinity;
      folded[track]?.sequence.forEach((step2, k) => {
        const at2 = place2(step2);
        const length = byName.get(nodeName2(step2))?.sequenceLength ?? 0;
        const differ = differs.get(k);
        const readBp2 = length - (differ?.skippedBp ?? 0) - (differ?.clippedBp ?? 0);
        if (at2 !== void 0 && readBp2 > 0) {
          first = Math.min(first, at2.index);
          last = Math.max(last, at2.index);
        }
      });
      return { first, last };
    });
    const siteOf = (branch) => {
      if (branch.open === true || !SITED.has(branch.form)) {
        return void 0;
      } else if (branch.form === "detour" || branch.form === "length-only") {
        const from = branch.from === void 0 ? void 0 : backbone.get(branch.from);
        const to = branch.to === void 0 ? void 0 : backbone.get(branch.to);
        return from !== void 0 && to !== void 0 && to > from ? [from, to - 1] : void 0;
      } else {
        let start = Infinity;
        let end = -Infinity;
        for (const name2 of branch.nodes) {
          const index = place2(name2)?.index;
          if (index !== void 0) {
            start = Math.min(start, index - 1);
            end = Math.max(end, index);
          }
        }
        return start >= 0 && end <= lastJunction ? [start, end] : void 0;
      }
    };
    return branches.map((branch) => {
      const site = siteOf(branch);
      if (site === void 0) {
        return void 0;
      }
      const [start, end] = site;
      const carried = new Set(branch.tracks);
      return walks.flatMap(({ track }, i) => {
        if (track === REFERENCE_TRACK) {
          return [];
        }
        const junctions = walkedJunctions[track];
        const read = readSpans[i];
        return carried.has(track) || junctions?.has(start) === true && junctions.has(end) || read.first <= start && read.last > end ? [i] : [];
      });
    });
  }
  function besideReferenceCounter({ walks }, tracks) {
    const haplotypesIn2 = haplotypeCounter([...tracks]);
    const reference = walks.flatMap(({ track }, i) => track === REFERENCE_TRACK ? [i] : []);
    return (indices) => Math.max(0, haplotypesIn2([...reference, ...indices]) - 1);
  }
  function haplotypesBesideReference(fold, tracks) {
    return fold.folded ? besideReferenceCounter(fold, tracks)([...fold.walks.keys()]) : void 0;
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/labels.js
  function scaled(value) {
    return value.toFixed(value >= 100 ? 0 : 1).replace(/\.0$/, "");
  }
  function bpLabel(bp) {
    return bp >= 999500 ? `${scaled(bp / 1e6)} Mb` : bp >= 1e3 ? `${scaled(bp / 1e3)} kb` : `${bp} bp`;
  }
  function plural2(count2, noun) {
    return `${count2.toLocaleString("en-US")} ${noun}${count2 === 1 ? "" : "s"}`;
  }
  function trackLabel(haplotypes, names) {
    return haplotypes === 1 && names[0] !== void 0 ? names[0] : plural2(haplotypes, "haplotype");
  }
  function referenceLabel(name2, haplotypes) {
    return haplotypes > 1 ? `${name2} and ${plural2(haplotypes - 1, "identical haplotype")}` : name2;
  }
  function variationLabel({ haplotypes, variation }) {
    const { foldedAwayBp } = variation;
    const least2 = bpLabel(foldedAwayBp.min);
    const most2 = bpLabel(foldedAwayBp.max);
    const hidden = foldedAwayBp.max === 0 ? "nothing folded away" : foldedAwayBp.min === foldedAwayBp.max ? `${most2} folded away in each` : least2 === most2 ? `about ${most2} folded away in each` : `${least2} to ${most2} folded away in each`;
    return `${plural2(haplotypes, "haplotype")}, ${hidden}`;
  }
  var FORM_NAMES = {
    detour: "",
    departure: "",
    "walk-end": "walk end",
    "strand-switch": "strand switch",
    repeat: "repeat",
    "out-of-order": "out-of-order",
    inversion: "inversion",
    overhang: "overhang",
    junction: "junction",
    "length-only": "length only"
  };
  function kindName({ kind, form }) {
    return kind === "other" ? FORM_NAMES[form] : kind;
  }
  function rangeLabel(least2, most2) {
    const shortest = bpLabel(least2);
    const longest = bpLabel(most2);
    return least2 === most2 ? longest : shortest === longest ? `about ${longest}` : `${shortest} to ${longest}`;
  }
  function clusterRange({ minLength, maxLength }) {
    return minLength === maxLength ? `about ${bpLabel(maxLength)}` : rangeLabel(minLength, maxLength);
  }
  function carriersLabel(haplotypes, crossing) {
    return crossing === void 0 ? plural2(haplotypes, "haplotype") : `${haplotypes.toLocaleString("en-US")} of ${plural2(crossing, "spanning haplotype")}`;
  }
  var pastWindow = (open) => open === true ? ", continues past the window" : "";
  function sizeLabel({ cluster, insertedBp, deletedBp, refStart, refEnd }) {
    const replaced = insertedBp > 0 && deletedBp > 0 ? ` in place of ${bpLabel(deletedBp)}` : "";
    const own = Math.max(insertedBp, deletedBp);
    return cluster ? `${clusterRange(cluster)}${replaced} (cluster of ${plural2(cluster.members, "allele")})` : replaced ? `${bpLabel(insertedBp)}${replaced}` : own > 0 ? bpLabel(own) : refEnd > refStart ? bpLabel(refEnd - refStart) : `at ${(refStart + 1).toLocaleString("en-US")}`;
  }
  function branchLabel(branch, crossing) {
    return `${[kindName(branch), sizeLabel(branch)].filter(Boolean).join(" ")}${pastWindow(branch.open)}, ${carriersLabel(branch.haplotypes, crossing)}`;
  }
  function branchLabels(fold, tracks, crossing = crossingHaplotypes(fold, tracks)) {
    const beside2 = haplotypesBesideReference(fold, tracks) ?? 0;
    return fold.branches.map((branch, i) => {
      const across = crossing[i];
      return branchLabel(branch, across !== void 0 && across < beside2 ? across : void 0);
    });
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/variation.js
  function spread(amounts) {
    const sorted = [...amounts].sort((a, b) => a.bp - b.bp);
    const half = sorted.reduce((sum, a) => sum + a.count, 0) / 2;
    let passed = 0;
    let median = 0;
    let found = false;
    for (const { bp, count: count2 } of sorted) {
      passed += count2;
      if (!found && passed >= half) {
        median = bp;
        found = true;
      }
    }
    const result = {
      min: sorted[0]?.bp ?? 0,
      median,
      max: sorted.at(-1)?.bp ?? 0
    };
    return result;
  }
  function variationOf(walks) {
    const result = {
      foldedAwayBp: spread(walks.map((w) => ({ bp: w.insertedBp + w.skippedBp, count: w.count }))),
      insertedBp: spread(walks.map((w) => ({ bp: w.insertedBp, count: w.count }))),
      skippedBp: spread(walks.map((w) => ({ bp: w.skippedBp, count: w.count }))),
      lengthOnlyBp: spread(walks.map((w) => ({ bp: w.lengthOnlyBp, count: w.count })))
    };
    return result;
  }
  var noVariation = variationOf([
    { insertedBp: 0, skippedBp: 0, lengthOnlyBp: 0, count: 1 }
  ]);

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/tracks.js
  function trackName(track, index) {
    return track.name ?? `track ${index}`;
  }
  function refuseFreq(tracks) {
    tracks.forEach((track, index) => {
      if ("freq" in track) {
        throw new Error(`Track ${trackName(track, index)} states freq, which is count since 4.0: the haplotypes a track stands for`);
      }
    });
  }
  function whyCountsUnreadable(tracks) {
    const t = tracks.findIndex(({ count: count2 }) => !(Number.isFinite(count2 ?? 1) && (count2 ?? 1) >= 0));
    return t < 0 ? void 0 : `${trackName(tracks[t], t)} states a count of ${tracks[t].count}, which is no number of haplotypes`;
  }
  function groupWalks(foldedWalks2, carried) {
    const groups = /* @__PURE__ */ new Map();
    foldedWalks2.forEach(({ walk, sequence, lengthOnlyBp }, w) => {
      const key = [
        sequence.join("\0"),
        lengthOnlyBp > 0 ? "hides length only" : "",
        ...carried.get(walk.index) ?? []
      ].join("\n");
      const group = groups.get(key);
      if (group === void 0) {
        groups.set(key, [w]);
      } else {
        group.push(w);
      }
    });
    return [...groups.values()];
  }
  function haplotypeVariation(tracks, held) {
    const byHaplotype = /* @__PURE__ */ new Map();
    for (const { walk, insertedBp, skippedBp, lengthOnlyBp } of held) {
      const key = haplotypeKey(tracks, walk.index);
      const seen = byHaplotype.get(key);
      byHaplotype.set(key, seen === void 0 ? {
        name: tracks[walk.index].haplotype ?? walk.name,
        insertedBp,
        skippedBp,
        lengthOnlyBp,
        count: walk.count
      } : {
        ...seen,
        insertedBp: seen.insertedBp + insertedBp,
        skippedBp: seen.skippedBp + skippedBp,
        lengthOnlyBp: seen.lengthOnlyBp + lengthOnlyBp,
        count: Math.max(seen.count, walk.count)
      });
    }
    return [...byHaplotype.values()];
  }
  function foldedTracks(foldedWalks2, { tracks, reference, referenceSequence, carried, haplotypesIn: haplotypesIn2 }) {
    const groups = groupWalks(foldedWalks2, carried);
    const trackOfWalk = /* @__PURE__ */ new Map();
    const refTrack = tracks[reference];
    const refName = trackName(refTrack, reference);
    const refHaplotypes = haplotypesIn2([reference]);
    const referenceTrack = {
      ...refTrack,
      id: 0,
      name: refName,
      label: referenceLabel(refName, refHaplotypes),
      sequence: referenceSequence,
      count: refTrack.count ?? 1,
      haplotypes: refHaplotypes,
      sourceTrackID: refTrack.sourceTrackID ?? 0,
      names: [refName],
      variation: noVariation
    };
    const haplotypeTracks = groups.map((group, g) => {
      const held = group.map((w) => foldedWalks2[w]);
      const first = held[0];
      const id = g + 1;
      for (const { walk } of held) {
        trackOfWalk.set(walk.index, id);
      }
      const count2 = held.reduce((sum, { walk }) => sum + walk.count, 0);
      const haplotypes = haplotypesIn2(held.map(({ walk }) => walk.index));
      const names = held.map(({ walk }) => walk.name);
      const byHaplotype = haplotypeVariation(tracks, held);
      const track = {
        ...tracks[first.walk.index],
        id,
        name: first.walk.name,
        label: trackLabel(haplotypes, held.length === 1 ? names : byHaplotype.map((h) => h.name)),
        sequence: first.sequence,
        count: count2,
        haplotypes,
        sourceTrackID: tracks[first.walk.index].sourceTrackID ?? id,
        names,
        variation: variationOf(byHaplotype)
      };
      return track;
    });
    return { referenceTrack, haplotypeTracks, trackOfWalk };
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/fold-window.js
  function foldWindow({ tracks, reference, refNames, refLengths, refBase, walks: input, taken, hasTotals = false }, { threshold, cluster, boxed, ends, openSites = [], snap, joinPieces: joinPieces2, clusterJunctions }) {
    const haplotypesIn2 = haplotypeCounter(tracks);
    const frame = referenceFrame(refNames, refLengths, refBase);
    const isOpen = openSiteTest(openSites, frame.siteOf);
    const walks = prepareWalks(input, frame, threshold, ends, joinPieces2);
    const { leaderOf, openLeaderOf } = siteLeaders(walks, frame, haplotypesIn2, { threshold, cluster, clusterJunctions }, isOpen);
    const snapOf = snapLeaders(walks, leaderOf, isOpen, haplotypesIn2, frame, {
      threshold,
      snap
    });
    const drawn = drawnWalks(walks, leaderOf, snapOf);
    const backbone = buildBackbone(drawn, frame, threshold, taken);
    const fold = {
      frame,
      threshold,
      boxed,
      clusterJunctions,
      isOpen,
      leaderOf,
      backbone,
      nodes: nodeRegistry(frame, backbone, taken),
      branches: branchRegistry()
    };
    const foldedWalks2 = drawn.map((walk) => foldWalk(fold, walk));
    const { referenceTrack, haplotypeTracks, trackOfWalk } = foldedTracks(foldedWalks2, {
      tracks,
      reference,
      referenceSequence: backbone.segments.map((segment) => segment.name),
      carried: carriedBranches(fold.branches),
      haplotypesIn: haplotypesIn2
    });
    const refLength = frame.offsets.at(-1);
    const refWalk = {
      name: referenceTrack.name,
      count: referenceTrack.count,
      track: 0,
      originalBp: refLength,
      foldedBp: refLength,
      insertedBp: 0,
      skippedBp: 0,
      clippedBp: 0,
      outerBp: 0,
      lengthOnlyBp: 0,
      steps: []
    };
    const walkOfInput = new Map(foldedWalks2.map(({ walk, sequence: _, ...amounts }) => [
      walk.index,
      {
        name: walk.name,
        count: walk.count,
        track: trackOfWalk.get(walk.index) ?? 0,
        ...amounts
      }
    ]));
    const branches = listBranches(fold.branches, fold.nodes, {
      haplotypesIn: haplotypesIn2,
      openLeaderOf,
      trackOfWalk
    });
    const result = {
      folded: true,
      threshold,
      ...cluster && snap > 0 ? { snap } : {},
      haplotypes: haplotypesOf2(tracks),
      nodes: fold.nodes.nodeList(),
      tracks: [referenceTrack, ...haplotypeTracks],
      members: fold.nodes.memberLists(),
      branches,
      ...hasTotals ? {} : foldedSites(drawn, frame, haplotypesIn2, (walk) => haplotypeKey(tracks, walk)),
      walks: tracks.map((_, index) => walkOfInput.get(index) ?? refWalk)
    };
    return result;
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/unfolded.js
  function unfolded(nodes, tracks, threshold, reason) {
    const result = {
      folded: false,
      reason,
      threshold,
      haplotypes: haplotypesOf2(tracks),
      nodes,
      tracks,
      members: {},
      branches: [],
      walks: []
    };
    return result;
  }
  function whyRefused(threshold, referenceRevisits, repeats) {
    return !(threshold >= 1) ? `the threshold is ${threshold} bp, and a fold needs 1 bp or more` : referenceRevisits !== void 0 && referenceRevisits > 0 ? `the reference passes ${referenceRevisits} nodes of the graph more than once, so a run off it may be a copy of reference sequence and not a variant` : repeats > 0 ? `the reference passes ${repeats} nodes of this window more than once, so a run off it may be a copy of reference sequence and not a variant` : void 0;
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/fold-graph.js
  function lengthOfNode({ sequenceLength, seq }) {
    return sequenceLength ?? seq?.length ?? 0;
  }
  function stepsWindow(nodes, tracks, reference) {
    const refSequence = tracks[reference]?.sequence ?? [];
    const refNames = refSequence.map(nodeName2);
    const known = new Map(nodes.map((n) => {
      const length = lengthOfNode(n);
      return [
        n.name,
        {
          length,
          measured: isBp(length),
          ref: -1,
          reversed: false,
          lengthOnly: n.lengthOnly === true
        }
      ];
    }));
    refSequence.forEach((step2, ref) => {
      const node = known.get(refNames[ref]);
      if (node !== void 0) {
        node.ref = ref;
        node.reversed = isReversedStep(step2);
      }
    });
    const unreadable = [];
    const walks = tracks.flatMap((track, index) => {
      const anchors = [];
      const lengthOnly2 = [];
      let bp = 0;
      track.sequence.forEach((step2, at2) => {
        const name2 = nodeName2(step2);
        const node = known.get(name2);
        if (node === void 0) {
          if (unreadable.length === 0) {
            unreadable.push(`${trackName(track, index)} steps node ${name2}, which is not among the nodes`);
          }
        } else if (!node.measured) {
          if (unreadable.length === 0) {
            unreadable.push(`${trackName(track, index)} steps node ${name2}, which is ${node.length} bp long`);
          }
        } else {
          if (node.ref >= 0 && index !== reference) {
            const ref = node.ref;
            const reversed = isReversedStep(step2) !== node.reversed;
            const last = anchors.at(-1);
            const continues = last?.reversed === reversed && endStep(last) === at2 && (reversed ? ref === last.from - 1 : ref === last.to);
            if (continues && reversed) {
              last.from = ref;
            } else if (continues) {
              last.to = ref + 1;
            } else {
              anchors.push({ from: ref, to: ref + 1, reversed, at: at2, bp });
            }
          } else if (node.lengthOnly && node.ref < 0) {
            lengthOnly2.push({
              at: at2,
              name: name2,
              reversed: isReversedStep(step2),
              length: node.length
            });
          }
          bp += node.length;
        }
      });
      const walk = {
        index,
        row: index,
        name: trackName(track, index),
        count: track.count ?? 1,
        anchors,
        steps: track.sequence.length,
        bp,
        hold: (from, to) => track.sequence.slice(from, to).map(nodeName2),
        lengthOnly: (from, to) => stepsBetween(lengthOnly2, from, to)
      };
      return index === reference ? [] : [walk];
    });
    const window = {
      tracks,
      reference,
      refNames,
      refLengths: refNames.map((name2) => known.get(name2)?.length ?? 0),
      refBase: tracks[reference]?.indexOfFirstBase ?? 0,
      walks,
      taken: (name2) => known.has(name2)
    };
    return { window, unreadable: unreadable[0] };
  }
  function foldGraph(nodes, tracks, options = {}) {
    const { threshold = 50, cluster = false, reference = 0, referenceRevisits, inversions = "walk", ends, openSites, snap = 0, joinPieces: joinPieces2 = true, clusterJunctions = true } = options;
    refuseFreq(tracks);
    const { window, unreadable } = stepsWindow(nodes, tracks, reference);
    const reason = window.refNames.length === 0 ? `there is no reference walk at track ${reference}` : unreadable ?? whyCountsUnreadable(tracks) ?? whyEndsUnreadable(ends, tracks.length, (row) => trackName(tracks[row], row), reference) ?? whyRefused(threshold, referenceRevisits, window.refNames.length - new Set(window.refNames).size);
    return reason === void 0 ? foldWindow(window, {
      threshold,
      cluster,
      boxed: inversions === "box",
      ends,
      openSites,
      snap,
      joinPieces: joinPieces2,
      clusterJunctions
    }) : unfolded(nodes, tracks, threshold, reason);
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/fold-runs.js
  function referenceIndex({ reference }) {
    const { nodes, starts } = reference;
    const offsets = offsetsOf(nodes.map((node) => node.sequenceLength));
    const atStart = /* @__PURE__ */ new Map();
    const atEnd = /* @__PURE__ */ new Map();
    nodes.forEach((node, i) => {
      atStart.set(starts[i], i);
      atEnd.set(starts[i] + node.sequenceLength, i + 1);
    });
    const span = (start, bp) => {
      const from = atStart.get(start);
      const to = atEnd.get(start + bp);
      return from !== void 0 && to !== void 0 && to > from && bp === offsets[to] - offsets[from] ? { from, to } : void 0;
    };
    const skip = (start, bp) => {
      const left = atStart.get(start);
      const right = bp === 0 ? left : atEnd.get(start + bp);
      return left !== void 0 && right !== void 0 && right >= left ? { left, right } : void 0;
    };
    return { offsets, span, skip };
  }
  function changeTable({ foldedAway }, { skip }) {
    if (foldedAway?.kind !== "changes") {
      return {};
    }
    const { starts, skippedBp, addedBp, order } = foldedAway;
    const n = starts.length;
    const left = new Int32Array(n);
    const right = new Int32Array(n);
    if (skippedBp.length !== n || addedBp.length !== n) {
      return {
        reason: `foldedAway has ${n} starts, ${skippedBp.length} skippedBp and ${addedBp.length} addedBp`
      };
    }
    for (let c = 0; c < n; c++) {
      const at2 = skip(starts[c], skippedBp[c]);
      if (at2 === void 0 || !isBp(addedBp[c])) {
        return {
          reason: `foldedAway lists a change at ${starts[c]} that skips ${skippedBp[c]} bp and adds ${addedBp[c]} bp, where a change starts and ends on the reference's nodes`
        };
      }
      if (Math.max(skippedBp[c], addedBp[c]) >= foldedAway.threshold) {
        return {
          reason: `foldedAway lists a change at ${starts[c]} that skips ${skippedBp[c]} bp and adds ${addedBp[c]} bp, where each is under its threshold of ${foldedAway.threshold}`
        };
      }
      left[c] = at2.left;
      right[c] = at2.right;
    }
    return { table: { left, right, own: addedBp, list: order } };
  }
  function foldedIn({ stretches, foldedAway }, table, k, { from, to }) {
    if (foldedAway?.kind === "totals") {
      const addedBp2 = foldedAway.addedBp[k];
      const skippedBp2 = foldedAway.skippedBp[k];
      return !isBp(addedBp2) || !isBp(skippedBp2) || skippedBp2 >= stretches.bp[k] ? `${addedBp2} bp added and ${skippedBp2} bp skipped in its ${stretches.bp[k]}` : addedBp2 > 0 || skippedBp2 > 0 ? { totals: { addedBp: addedBp2, skippedBp: skippedBp2 } } : {};
    }
    if (foldedAway === void 0 || table === void 0) {
      return {};
    }
    const lo = foldedAway.from[k];
    const hi = foldedAway.to[k];
    if (hi === lo) {
      return {};
    }
    const { left, right, own, list: list2 } = table;
    if (!(lo >= 0 && hi > lo && hi <= list2.length)) {
      return `the changes ${lo} to ${hi} of ${list2.length} folded away`;
    }
    const descending = stretches.against[k] !== 0;
    let addedBp = 0;
    let skippedBp = 0;
    let reached = from;
    for (let i = lo; i < hi; i++) {
      const c = list2[descending ? hi - 1 - (i - lo) : i];
      if (!(left[c] > reached && right[c] < to)) {
        return `a change folded away at ${foldedAway.starts[c]} that does not lie inside it, past the one before`;
      }
      reached = right[c];
      addedBp += own[c];
      skippedBp += foldedAway.skippedBp[c];
    }
    return { folded: { table, lo, hi, descending, addedBp, skippedBp } };
  }
  function lengthOnlyNodes(named, offBefore) {
    return named === void 0 ? [] : typeof named === "string" ? [{ name: named, bp: offBefore }] : named;
  }
  function whyFoldedApart({ foldedAway }, { threshold, snap }) {
    const by = foldedAway;
    return by === void 0 ? void 0 : by.threshold === void 0 || !(by.threshold <= threshold) ? `the runs were folded away at ${by.threshold} bp, and this fold at ${threshold} draws changes they left out` : by.apart !== APART_BP2 ? `the runs were folded away with changes joined under ${by.apart} bp apart, where the fold joins them under ${APART_BP2}` : foldedAway?.kind === "totals" && snap > APART_BP2 ? `the runs were folded away to totals, and a snap of ${snap} bp, over ${APART_BP2}, can jump changes whose places they don't give` : void 0;
  }
  function whyRunsUnreadable(input, { span }, { table, reason }, { threshold, snap }, referenceRevisits) {
    const { reference, tracks, offsets, stretches, leadBp, tailBp } = input;
    const { nodes, starts, track } = reference;
    const gap = nodes.findIndex((node, i) => i + 1 < nodes.length && starts[i] + node.sequenceLength !== starts[i + 1]);
    const base = track.indexOfFirstBase;
    const names = reference.nodes.map((node) => node.name);
    const repeats = names.length - new Set(names).size;
    const trackName2 = (t) => tracks[t]?.name ?? `track ${t + 1}`;
    const shapes = [
      [offsets.length, tracks.length + 1, "offsets"],
      [leadBp.length, tracks.length, "leadBp"],
      [tailBp.length, tracks.length, "tailBp"],
      [reference.starts.length, reference.nodes.length, "reference starts"]
    ];
    const misshapen = shapes.find(([found, wanted]) => found !== wanted);
    const uncounted = input.foldedAway?.kind === "changes" ? Math.min(input.foldedAway.from.length, input.foldedAway.to.length) : input.foldedAway?.kind === "totals" ? Math.min(input.foldedAway.addedBp.length, input.foldedAway.skippedBp.length) : Infinity;
    const backwards = tracks.findIndex((_, t) => !(offsets[t] >= 0 && offsets[t + 1] >= offsets[t]));
    const held = offsets[tracks.length];
    const short = ["starts", "bp", "against", "offBefore"].find((column) => stretches[column].length < held);
    const unmeasured = ["leadBp", "tailBp"].flatMap((side) => {
      const t = tracks.findIndex((_, row) => !isBp(input[side][row]));
      return t < 0 ? [] : [`${trackName2(t)} has ${side} of ${input[side][t]}`];
    })[0];
    const stretchProblem = () => {
      for (let t = 0; t < tracks.length; t++) {
        for (let k = offsets[t]; k < offsets[t + 1]; k++) {
          const start = stretches.starts[k];
          const bp = stretches.bp[k];
          const place2 = span(start, bp);
          if (place2 === void 0) {
            return `${trackName2(t)} has a stretch of ${bp} bp at ${start} that does not start and end on the reference's nodes`;
          }
          if (!isBp(stretches.offBefore[k])) {
            return `${trackName2(t)} has ${stretches.offBefore[k]} bp before its stretch at ${start}`;
          }
          if (k === offsets[t] && stretches.offBefore[k] !== 0) {
            return `${trackName2(t)} has ${stretches.offBefore[k]} bp before its first stretch outside leadBp`;
          }
          const folded = foldedIn(input, table, k, place2);
          if (typeof folded === "string") {
            return `${trackName2(t)} has a stretch at ${start} with ${folded}`;
          }
          const lengthOnly2 = lengthOnlyAt(stretches, k);
          if (!isLengthOnlyEntry(lengthOnly2)) {
            return `${trackName2(t)} has a stretch at ${start} whose lengthOnlyBefore is neither a name nor a list of { name, bp }`;
          }
          const named = lengthOnlyNodes(lengthOnly2, stretches.offBefore[k]);
          if (named.length > 0 && (k === offsets[t] || !(stretches.offBefore[k] > 0))) {
            return `${trackName2(t)} has length-only node ${named[0].name} before a stretch with no own bp before it`;
          }
          const unreadBp = named.reduce((sum, node) => sum + node.bp, 0);
          const empty = named.find((node) => !(node.bp > 0));
          if (empty !== void 0) {
            return `${trackName2(t)} has length-only node ${empty.name} of ${empty.bp} bp, where each is 1 bp or more`;
          }
          if (typeof lengthOnly2 === "object" && unreadBp !== stretches.offBefore[k]) {
            return `${trackName2(t)} has length-only nodes of ${unreadBp} bp before a stretch with ${stretches.offBefore[k]} bp of its own before it`;
          }
        }
      }
      return void 0;
    };
    const unplaced = reference.nodes.find(({ sequenceLength: bp }) => !(isBp(bp) && bp > 0));
    return reference.nodes.length === 0 ? "there is no reference walk" : unplaced !== void 0 ? unplaced.sequenceLength === 0 ? `reference node ${unplaced.name} has no bp, so no stretch can say whether it holds it` : `reference node ${unplaced.name} is ${unplaced.sequenceLength} bp long` : misshapen !== void 0 ? `the input has ${misshapen[0]} ${misshapen[2]} for ${misshapen[1]}` : gap >= 0 ? `reference node ${nodes[gap].name} ends at ${starts[gap] + nodes[gap].sequenceLength} and the next starts at ${starts[gap + 1]}` : base !== void 0 && base !== starts[0] ? `the reference track starts at ${base} and its first node at ${starts[0]}` : backwards >= 0 ? `${trackName2(backwards)} has stretches from ${offsets[backwards]} to ${offsets[backwards + 1]}` : short !== void 0 ? `the input has ${stretches[short].length} stretches.${short} for ${held} stretches` : uncounted < held ? `the input has foldedAway of ${uncounted} stretches for ${held}` : whyFoldedApart(input, { threshold, snap }) ?? unmeasured ?? whyCountsUnreadable([track, ...tracks]) ?? reason ?? stretchProblem() ?? whyEndsUnreadable(input.ends, tracks.length, trackName2) ?? whyRefused(threshold, referenceRevisits, repeats);
  }
  function namesBetween(names, spans) {
    return function* (from, to) {
      let lo = 0;
      let hi = spans.length;
      while (lo < hi) {
        const mid = lo + hi >> 1;
        const { step: step2, from: first, to: last } = spans[mid];
        if (step2 + last - first > from) {
          hi = mid;
        } else {
          lo = mid + 1;
        }
      }
      for (let k = lo; k < spans.length && spans[k].step < to; k++) {
        const span = spans[k];
        const end = Math.min(to, span.step + span.to - span.from);
        const start = Math.max(from, span.step);
        if (span.folded === void 0) {
          for (let s = start; s < end; s++) {
            const i = s - span.step;
            yield names[span.reversed ? span.to - 1 - i : span.from + i];
          }
        } else {
          const [low, high] = span.reversed ? [span.to - (end - span.step), span.to - (start - span.step)] : [span.from + start - span.step, span.from + end - span.step];
          const read = [];
          eachRead(span, low, high, (first, last) => {
            for (let i = first; i < last; i++) {
              read.push(names[i]);
            }
          });
          yield* span.reversed ? read.reverse() : read;
        }
      }
    };
  }
  function runsWindow(input, { offsets: refOffsets, span }, table) {
    const { reference, tracks, offsets, stretches, leadBp, tailBp } = input;
    const names = reference.nodes.map((node) => node.name);
    const named = new Set(names);
    const walks = tracks.map((track, t) => {
      const anchors = [];
      const lengthOnly2 = [];
      const spans = [];
      const first = offsets[t];
      const last = offsets[t + 1];
      let step2 = 0;
      let bp = 0;
      const own = (more) => {
        if (more > 0) {
          step2 += 1;
          bp += more;
        }
      };
      own(first === last ? leadBp[t] + tailBp[t] : leadBp[t]);
      for (let k = first; k < last; k++) {
        const before = k > first ? stretches.offBefore[k] : 0;
        const unread = k > first && before > 0 ? lengthOnlyNodes(lengthOnlyAt(stretches, k), before) : [];
        for (const node of unread) {
          named.add(node.name);
          lengthOnly2.push({
            at: step2,
            name: node.name,
            reversed: false,
            length: node.bp
          });
          own(node.bp);
        }
        if (unread.length === 0) {
          own(before);
        }
        const { from, to } = span(stretches.starts[k], stretches.bp[k]);
        const reversed = stretches.against[k] !== 0;
        const folded = foldedIn(input, table, k, { from, to });
        const holds2 = typeof folded === "string" ? {} : folded;
        const anchor = { from, to, reversed, at: step2, bp, ...holds2 };
        anchors.push(anchor);
        spans.push({
          step: step2,
          from,
          to,
          reversed,
          ...holds2.folded === void 0 ? {} : { folded: holds2.folded }
        });
        step2 += to - from;
        bp = bpPast(anchor, refOffsets);
      }
      own(first === last ? 0 : tailBp[t]);
      return {
        index: t + 1,
        row: t,
        name: track.name ?? `track ${t + 1}`,
        count: track.count ?? 1,
        anchors,
        steps: step2,
        bp,
        hold: namesBetween(names, spans),
        lengthOnly: (from, to) => stepsBetween(lengthOnly2, from, to)
      };
    });
    return {
      tracks: [reference.track, ...tracks],
      reference: 0,
      refNames: names,
      refLengths: reference.nodes.map((node) => node.sequenceLength),
      refBase: reference.starts[0] ?? 0,
      walks,
      taken: (name2) => named.has(name2),
      hasTotals: input.foldedAway?.kind === "totals"
    };
  }
  function foldRuns(input, options = {}) {
    const { threshold = 50, cluster = false, referenceRevisits, inversions = "walk", openSites, snap = 0, joinPieces: joinPieces2 = true, clusterJunctions = true } = options;
    refuseFreq([input.reference.track, ...input.tracks]);
    const index = referenceIndex(input);
    const changes = changeTable(input, index);
    const reason = whyRunsUnreadable(input, index, changes, { threshold, snap }, referenceRevisits);
    const result = reason === void 0 ? foldWindow(runsWindow(input, index, changes.table), {
      threshold,
      cluster,
      boxed: inversions === "box",
      ends: input.ends,
      openSites,
      snap,
      joinPieces: joinPieces2,
      clusterJunctions
    }) : unfolded(input.reference.nodes, [input.reference.track, ...input.tracks], threshold, reason);
    return result;
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/branch-groups.js
  var defaultWithin = 50;
  var least = (values) => values.reduce((a, b) => Math.min(a, b), Infinity);
  var most = (values) => values.reduce((a, b) => Math.max(a, b), -Infinity);
  function near2(leader, branch, within3) {
    const nearPlace = (a, b) => Math.abs(a - b) <= within3;
    return leader.form === branch.form && leader.kind === branch.kind && leader.open === branch.open && nearPlace(leader.refStart, branch.refStart) && nearPlace(leader.refEnd, branch.refEnd) && (leader.beyond === branch.beyond || leader.beyond !== void 0 && branch.beyond !== void 0 && nearPlace(leader.beyond, branch.beyond)) && // one that replaces nothing has no `in place of` to give a range of
    leader.insertedBp > 0 === branch.insertedBp > 0 && leader.deletedBp > 0 === branch.deletedBp > 0 && nearSize(leader.insertedBp, branch.insertedBp, within3) && nearSize(leader.deletedBp, branch.deletedBp, within3);
  }
  function sizeRange(branches) {
    const sizes = branches.flatMap(({ cluster, insertedBp, deletedBp, refStart, refEnd }) => cluster ? [cluster.minLength, cluster.maxLength] : [insertedBp || deletedBp || refEnd - refStart]);
    return { min: least(sizes), max: most(sizes) };
  }
  function placeRange(branches) {
    const first = least(branches.map((b) => b.refStart)) + 1;
    const last = most(branches.map((b) => b.refStart)) + 1;
    return first === last ? `at ${first.toLocaleString("en-US")}` : `at ${first.toLocaleString("en-US")} to ${last.toLocaleString("en-US")}`;
  }
  function groupLabel(leader, { branches, alleles, haplotypes }, crossing) {
    const { min, max } = sizeRange(branches);
    const replaced = branches.map((b) => b.deletedBp);
    const size = max === 0 ? placeRange(branches) : leader.insertedBp > 0 && leader.deletedBp > 0 ? `${rangeLabel(min, max)} in place of ${rangeLabel(least(replaced), most(replaced))}` : rangeLabel(min, max);
    const noun = leader.form === "walk-end" || leader.form === "strand-switch" ? "places" : "alleles";
    return `${[kindName(leader), size].filter(Boolean).join(" ")} (${alleles.toLocaleString("en-US")} nearby ${noun})${pastWindow(leader.open)}, ${carriersLabel(haplotypes, crossing)}`;
  }
  function branchGroups(fold, tracks, { within: within3 = defaultWithin } = {}) {
    if (!(within3 >= 0)) {
      throw new Error(`within must be 0 or more, and is ${within3}`);
    }
    if (!fold.folded) {
      return [];
    }
    const crossing = crossingWalks(fold, tracks);
    const besideReference2 = besideReferenceCounter(fold, tracks);
    const beside2 = haplotypesBesideReference(fold, tracks) ?? 0;
    const haplotypesIn2 = haplotypeCounter([...tracks]);
    const places = fold.branches.map((branch, i) => ({ branch, i }));
    const groups = [];
    for (const place2 of [...places].sort((a, b) => b.branch.haplotypes - a.branch.haplotypes || a.i - b.i)) {
      const group = groups.find(([leader]) => near2(leader.branch, place2.branch, within3));
      if (group === void 0) {
        groups.push([place2]);
      } else {
        group.push(place2);
      }
    }
    return groups.sort(([a], [b]) => a.i - b.i).map((members) => {
      const branches = members.map((m) => m.branch);
      const leader = branches[0];
      const carriers = new Set(branches.flatMap((b) => b.tracks));
      const across = members.map((m) => crossing[m.i]);
      const crossed = across.includes(void 0) ? void 0 : besideReference2([...new Set(across.flatMap((walks) => walks ?? []))]);
      const shown2 = crossed !== void 0 && crossed < beside2 ? crossed : void 0;
      const group = {
        branches,
        alleles: branches.reduce((n, b) => n + (b.cluster?.members ?? 1), 0),
        haplotypes: haplotypesIn2(fold.walks.flatMap(({ track }, i) => carriers.has(track) ? [i] : [])),
        tracks: [...carriers].sort((a, b) => a - b)
      };
      return {
        ...group,
        label: branches.length === 1 ? branchLabel(leader, shown2) : groupLabel(leader, group, shown2)
      };
    });
  }

  // node_modules/.pnpm/@jbrowse+graph-fold@6.4.0/node_modules/@jbrowse/graph-fold/esm/most-common.js
  var defaultMost = 16;
  function mostCommonTracks(fold, tracks, most2 = defaultMost) {
    if (!Number.isInteger(most2) || most2 < 0) {
      throw new Error(`most must be a whole number, 0 or more, and is ${most2}`);
    }
    if (tracks.length !== fold.walks.length) {
      throw new Error(`mostCommonTracks takes a track per walk of the result, ${fold.walks.length}, and was given ${tracks.length}`);
    }
    const others2 = fold.tracks.slice(1);
    const common = [...others2].sort((a, b) => b.haplotypes - a.haplotypes || a.id - b.id).slice(0, most2);
    const shown2 = [...fold.tracks.slice(0, 1), ...common];
    const ids = new Set(shown2.map((t) => t.id));
    const stepped = new Set(shown2.flatMap((t) => t.sequence.map(nodeName2)));
    const branches = fold.branches.filter((b) => b.tracks.some((id) => ids.has(id)));
    const listed2 = new Set(branches.flatMap((b) => b.nodes));
    const besideReference2 = besideReferenceCounter(fold, tracks);
    const haplotypes = besideReference2([...fold.walks.keys()]);
    const hiddenWalks = fold.walks.flatMap(({ track }, i) => track === REFERENCE_TRACK || ids.has(track) ? [] : [i]);
    const hidden = {
      tracks: others2.length - common.length,
      haplotypes: besideReference2(hiddenWalks) - besideReference2([]),
      branches: fold.branches.length - branches.length
    };
    const count2 = (n) => n.toLocaleString("en-US");
    const drawn = common.length === 0 ? "the reference alone" : hidden.tracks === 0 ? `the reference and ${common.length === 1 ? "the 1 other walk" : `all ${count2(common.length)} other walks`}` : `the reference and the ${count2(common.length)} most common of ${count2(others2.length)} other walks`;
    return {
      nodes: fold.nodes.filter((node) => stepped.has(node.name) || listed2.has(node.name)),
      tracks: shown2,
      branches,
      hidden,
      label: hidden.tracks === 0 ? `${drawn}: ${plural2(haplotypes, "haplotype")}` : `${drawn}: ${count2(haplotypes - hidden.haplotypes)} of ${plural2(haplotypes, "haplotype")}; ${count2(hidden.branches)} of ${plural2(fold.branches.length, "change")} not shown`
    };
  }

  // tools/foldedWalks.js
  var nodeName3 = (step2) => step2.startsWith("-") ? step2.slice(1) : step2;
  var isReversed = (step2) => step2.startsWith("-");
  var MERGED = 1e-3;
  function referencePlaces(reference, backbone, lengthOf, foldedLength) {
    const places = /* @__PURE__ */ new Map();
    let at2 = 0;
    let start = 0;
    let bp = 0;
    for (const step2 of reference.sequence) {
      while (at2 < backbone.length - 1 && bp >= start + foldedLength.get(backbone[at2])) {
        start += foldedLength.get(backbone[at2]);
        at2 += 1;
      }
      const name2 = nodeName3(step2);
      places.set(name2, { node: backbone[at2], offset: bp - start, reversed: isReversed(step2) });
      bp += lengthOf.get(name2);
    }
    return places;
  }
  function groupSteps(steps2, branchesHere) {
    const groups = [];
    for (const step2 of steps2) {
      const { place: place2, isBackward, length } = step2;
      const branches = step2.branches?.filter((name2) => branchesHere.has(name2)).join(" ") ?? "";
      const isMerged = place2 === void 0 && branches === "";
      const last = groups.at(-1);
      const isSame = last?.node === place2?.node && last?.isBackward === isBackward;
      const at2 = place2 && (isBackward ? -place2.offset : place2.offset);
      const goesBack = isSame && place2 !== void 0 && at2 <= last.at;
      const joins = last?.branches === branches && (isMerged || isSame && !goesBack);
      const group = joins ? last : {
        steps: [],
        node: place2?.node,
        isBackward,
        branches,
        holds: new Set(branches === "" ? [] : step2.branches),
        goesBack,
        refBp: 0,
        ownBp: 0
      };
      if (!joins) {
        groups.push(group);
      }
      group.steps.push(step2);
      group.at = at2 ?? group.at;
      group[place2 === void 0 ? "ownBp" : "refBp"] += Math.max(length, 1);
    }
    return groups;
  }
  var isOn = (node, isBackward, visit) => node === visit.node && isBackward === visit.reversed;
  function costOf({ node, isBackward, holds: holds2, refBp, ownBp }, visit) {
    return visit.isReference ? ownBp * MERGED + (isOn(node, isBackward, visit) ? 0 : refBp) : holds2.has(visit.node) ? refBp * MERGED : refBp + ownBp;
  }
  function alignSteps(groups, visits) {
    const m = visits.length;
    const cameFrom = new Int32Array(groups.length * m);
    let best = new Float64Array(m);
    let next = new Float64Array(m);
    groups.forEach((group, i) => {
      const toStay = group.goesBack ? group.refBp * MERGED : 0;
      let least2 = 0;
      for (let j = 0; j < m; j++) {
        const stays = best[j] + toStay;
        const moves = j === 0 ? Infinity : best[least2];
        next[j] = Math.min(stays, moves) + costOf(group, visits[j]);
        cameFrom[i * m + j] = stays < moves ? j : least2;
        if (best[j] < best[least2]) {
          least2 = j;
        }
      }
      ;
      [best, next] = [next, best];
    });
    const held = visits.map(() => []);
    let at2 = best.reduce((least2, cost, j) => cost < best[least2] ? j : least2, 0);
    for (let i = groups.length - 1; i >= 0; i--) {
      held[at2].push(groups[i].steps);
      at2 = cameFrom[i * m + at2];
    }
    return held.map((parts) => parts.reverse().flat());
  }
  function cutSteps(steps2, visits, counted2) {
    const ends = visits.map((visit) => visit.length);
    for (const { step: step2, insertedBp, skippedBp, clippedBp } of counted2) {
      ends[step2] += insertedBp - skippedBp - clippedBp;
    }
    const held = visits.map(() => []);
    let j = 0;
    let left = ends[0];
    for (const step2 of steps2) {
      while (left === 0 && j < visits.length - 1) {
        j += 1;
        left = ends[j];
      }
      if (step2.length > left) {
        return void 0;
      }
      held[j].push(step2);
      left -= step2.length;
    }
    return held;
  }
  function branchStretch(steps2, { reversed, length }) {
    const bp = steps2.reduce((sum, step2) => sum + step2.length, 0);
    return bp === 0 ? [] : [{ length: bp, from: reversed ? length : 0, to: reversed ? 0 : length }];
  }
  function referenceStretches(steps2, { node, reversed, length }) {
    const ahead = reversed ? -1 : 1;
    const out = [];
    let at2;
    let merged2 = 0;
    const add = (stretch) => {
      const last = out.at(-1);
      const isWhole = (s) => (s.to - s.from) * ahead === s.length;
      if (last?.to === stretch.from && isWhole(last) && isWhole(stretch)) {
        last.length += stretch.length;
        last.to = stretch.to;
      } else if (stretch.length > 0) {
        out.push(stretch);
      }
    };
    const mergeUpTo = (end) => {
      add({ length: merged2, from: at2 ?? end, to: end });
      merged2 = 0;
    };
    for (const { place: place2, isBackward, length: bp } of steps2) {
      const from = isOn(place2?.node, isBackward, { node, reversed }) ? place2.offset + (reversed ? bp : 0) : void 0;
      if (from === void 0 || at2 !== void 0 && (from - at2) * ahead < 0) {
        merged2 += bp;
      } else {
        mergeUpTo(from);
        at2 = from + ahead * bp;
        add({ length: bp, from, to: at2 });
      }
    }
    mergeUpTo(at2 ?? (reversed ? length : 0));
    return out;
  }
  function walkStretches(steps2, { sequence, counted: counted2 }, fold) {
    const { onBackbone, foldedLength, canAlign } = fold;
    if (sequence.length === 0) {
      return [];
    }
    const visits = sequence.map((step2) => {
      const node = nodeName3(step2);
      return {
        node,
        reversed: isReversed(step2),
        length: foldedLength.get(node),
        isReference: onBackbone.has(node)
      };
    });
    const cut = cutSteps(steps2, visits, counted2);
    if (cut === void 0 && !canAlign) {
      return void 0;
    }
    const branchesHere = new Set(visits.filter((v) => !v.isReference).map((v) => v.node));
    const held = cut ?? alignSteps(groupSteps(steps2, branchesHere), visits);
    return visits.flatMap(
      (visit, j) => (visit.isReference ? referenceStretches : branchStretch)(held[j], visit).map((stretch) => ({
        ...stretch,
        node: visit.node,
        reverse: visit.reversed
      }))
    );
  }
  function drawnSteps(steps2, sequence, outerBp, onBackbone) {
    if (!(outerBp > 0) || sequence.length === 0) {
      return { drawn: steps2, before: 0 };
    }
    const isReference = (step2) => onBackbone.has(nodeName3(step2));
    const first = steps2.findIndex((step2) => step2.place !== void 0);
    const last = steps2.reduce((at2, step2, i) => step2.place === void 0 ? at2 : i, -1);
    const from = first > 0 && isReference(sequence[0]) ? first : 0;
    const to = last >= 0 && isReference(sequence.at(-1)) ? last + 1 : steps2.length;
    const bpOf2 = (part) => part.reduce((sum, step2) => sum + step2.length, 0);
    return { drawn: steps2.slice(from, to), before: bpOf2(steps2.slice(0, from)) };
  }
  function stepReader(lengthOf, places, members, onBackbone) {
    const branchesOf = /* @__PURE__ */ new Map();
    for (const [branch, held] of Object.entries(members)) {
      if (!onBackbone.has(branch)) {
        for (const name2 of held) {
          branchesOf.set(name2, [...branchesOf.get(name2) ?? [], branch]);
        }
      }
    }
    const known = /* @__PURE__ */ new Map();
    return (step2) => {
      let read = known.get(step2);
      if (read === void 0) {
        const name2 = nodeName3(step2);
        const place2 = places.get(name2);
        read = {
          length: lengthOf.get(name2),
          place: place2,
          isBackward: place2 && isReversed(step2) !== place2.reversed,
          branches: branchesOf.get(name2)
        };
        known.set(step2, read);
      }
      return read;
    };
  }
  function placedWalks(walks, result, isDrawn, fold, stepsOf3) {
    const table = { walk: [], node: [], start: [], length: [], from: [], to: [], reverse: [] };
    for (const [w, walk] of walks.entries()) {
      if (w > 0 && isDrawn(w)) {
        const { track, steps: steps2, outerBp } = result.walks[w];
        const folded = { sequence: result.tracks[track].sequence, counted: steps2 };
        const { drawn, before } = drawnSteps(stepsOf3(w), folded.sequence, outerBp, fold.onBackbone);
        const stretches = walkStretches(drawn, folded, fold);
        if (stretches === void 0) {
          return void 0;
        }
        let start = (walk.indexOfFirstBase ?? 0) + before;
        for (const stretch of stretches) {
          const row = { walk: walk.name, start, ...stretch };
          for (const key in table) {
            table[key].push(row[key]);
          }
          start += stretch.length;
        }
      }
    }
    return table;
  }
  function foldedNodes(result) {
    const backbone = result.tracks[0].sequence;
    return {
      backbone,
      onBackbone: new Set(backbone),
      foldedLength: new Map(result.nodes.map((n) => [n.name, n.sequenceLength]))
    };
  }
  function foldedWalks(nodes, walks, result, isDrawn) {
    const lengthOf = new Map(nodes.name.map((name2, i) => [name2, nodes.sequence_length[i]]));
    const fold = { ...foldedNodes(result), canAlign: true };
    const places = referencePlaces(walks[0], fold.backbone, lengthOf, fold.foldedLength);
    const stepOf = stepReader(lengthOf, places, result.members, fold.onBackbone);
    return placedWalks(walks, result, isDrawn, fold, (w) => walks[w].sequence.map(stepOf));
  }
  function foldedRuns({ reference, tracks, offsets, stretches, leadBp, tailBp }, result, isDrawn) {
    const fold = { ...foldedNodes(result), canAlign: false };
    const { backbone, foldedLength } = fold;
    const starts = [];
    let end = reference.starts[0];
    for (const node of backbone) {
      starts.push(end);
      end += foldedLength.get(node);
    }
    const nodeAt = (position) => {
      let low = 0;
      let high = starts.length;
      while (high - low > 1) {
        const middle = low + high >> 1;
        if (starts[middle] <= position) {
          low = middle;
        } else {
          high = middle;
        }
      }
      return low;
    };
    const own = (length) => length > 0 ? [{ length }] : [];
    const covered = (k) => {
      const from = stretches.starts[k];
      const to = from + stretches.bp[k];
      const isBackward = stretches.against[k] !== 0;
      const steps2 = [];
      for (let i = nodeAt(from); i < starts.length && starts[i] < to; i++) {
        const start = Math.max(from, starts[i]);
        const length = Math.min(to, starts[i] + foldedLength.get(backbone[i])) - start;
        steps2.push({
          length,
          place: { node: backbone[i], offset: start - starts[i], reversed: false },
          isBackward
        });
      }
      return isBackward ? steps2.reverse() : steps2;
    };
    const stepsOf3 = (w) => {
      const t = w - 1;
      const steps2 = own(leadBp[t]);
      for (let k = offsets[t]; k < offsets[t + 1]; k++) {
        steps2.push(...own(stretches.offBefore[k]), ...covered(k));
      }
      return [...steps2, ...own(tailBp[t])];
    };
    return placedWalks([reference.track, ...tracks], result, isDrawn, fold, stepsOf3);
  }

  // tools/foldInput.js
  function readWhole({ walks, stretches }) {
    const isRead = (loaded, bp) => loaded.every((read, i) => read !== 0 || !(bp[i] > 0));
    return isRead(stretches.loaded, stretches.offBefore) && isRead(walks.leadLoaded, walks.leadBp) && isRead(walks.tailLoaded, walks.tailBp);
  }
  function foldInput(runs, anchor) {
    if (runs.walks.names[0] !== anchor || !readWhole(runs)) {
      return void 0;
    }
    const { starts } = runs.walks;
    const { reference, tracks, ...input } = foldRunsInput(runs);
    return {
      ...input,
      reference: {
        ...reference,
        track: { ...reference.track, indexOfFirstBase: reference.starts[0] ?? starts[0] }
      },
      tracks: tracks.map((track, t) => ({ ...track, indexOfFirstBase: starts[t + 1] }))
    };
  }
  function departingRuns({ walks, departing }) {
    const drawn = new Set(walks.names);
    const rows = departing.names.map((_, i) => i).filter((i) => !drawn.has(departing.names[i]));
    const { leavePos, rejoinPos, leaveReversed, rejoinReversed } = departing;
    return {
      name: rows.map((i) => departing.names[i]),
      from: rows.map((i) => Math.min(leavePos[i], rejoinPos[i])),
      to: rows.map((i) => Math.max(leavePos[i], rejoinPos[i])),
      own_bp: rows.map((i) => departing.ownBp[i]),
      missing_bp: rows.map((i) => departing.missingBp[i]),
      switch: rows.map((i) => leaveReversed[i] !== rejoinReversed[i])
    };
  }

  // tools/walks.js
  function openFile(location) {
    return rangeFile("ggtubemap:::fetch_range", "ggtubemap:::fetch_size", location);
  }
  function tracksOf2({ nodes, walks }, reference) {
    const tracks = [];
    for (let p = 0; p < walks.names.length; p++) {
      const sequence = [];
      for (let s = walks.offsets[p]; s < walks.offsets[p + 1]; s++) {
        const name2 = nodes.names[walks.steps[s]];
        sequence.push(walks.reversed[s] ? `-${name2}` : name2);
      }
      tracks.push({
        name: walks.names[p],
        sequence,
        index_of_first_base: walks.starts[p]
      });
    }
    return tracks.sort((a, b) => (b.name === reference) - (a.name === reference));
  }
  function hollowOnTracks({ nodes, walks }) {
    return new Set(walks.steps.filter((i) => nodes.placeholders?.[i] === 1));
  }
  function couldNotBeReadText({ haplotype, walks }) {
    const why = unreadErrorText(walks.find((walk) => walk.error !== void 0)?.error);
    return `${sequenceUnreadText(haplotype)}${why === "" ? "" : ` (${why})`}.`;
  }
  function refusal2(abridged, region) {
    return unmatchedText(abridged, "print", region) ?? (missedWalks(abridged).length > 0 ? missedErrorText(abridged) : void 0);
  }
  function lengthOnly(abridged, region) {
    const walks = hollowWalks(abridged).filter((walk) => walk.fragmentBp > 0).map((walk) => ({ ...walk, bp: walk.fragmentBp }));
    const drawn = { walks, haplotypes: abridged.haplotypes };
    const says = [
      ...walks.length > 0 ? [hollowMessageText(drawn, region)] : [],
      ...hollowByHaplotype(drawn).filter((held) => held.status === "failed").map(couldNotBeReadText)
    ];
    return {
      walk: walks.map((walk) => walk.name),
      haplotype: walks.map((walk) => walk.haplotype),
      bp: walks.map((walk) => walk.bp),
      status: walks.map((walk) => walk.status),
      haplotypes: abridged.haplotypes,
      message: says.length > 0 ? says.join("\n") : null
    };
  }
  globalThis.cutWalks = async function({
    file,
    region,
    refName,
    start,
    end,
    haplotypes,
    unabridged,
    limits,
    context,
    fold,
    cluster,
    minHaplotypes,
    toFold = fold !== void 0
  }) {
    const reader = new WalkFile({
      walksFilehandle: openFile(file),
      idxFilehandle: openFile(file.replace(/(?=$|[?#])/, ".idx"))
    });
    const { references: references2, revisited, holes } = await reader.getHeader();
    const sample = references2[0] ?? "";
    const anchor = await reader.getSequenceName(sample, refName);
    if (anchor === void 0) {
      const names = await reader.getReferenceSequences();
      throw new Error(
        `the walk file has no sequence ${refName} on ${sample}; it holds ${names.slice(0, 5).join(", ")}${names.length > 5 ? ", ..." : ""}`
      );
    }
    const options = {
      ...CUT_PRESETS.figure,
      // a fold takes reference outside the window for sequence the walk adds. It
      // refuses a reference that passes a node twice, and the cut is drawn as it is
      ...toFold && !(revisited > 0) ? { contained: true } : {},
      ...limits,
      ...context === void 0 ? {} : { context },
      unabridged
    };
    if (fold !== void 0) {
      const folded = await foldedFromRuns(reader, anchor, { start, end, haplotypes, region }, options, {
        threshold: fold,
        cluster,
        minHaplotypes
      });
      if (folded !== void 0) {
        return JSON.stringify(folded);
      }
    }
    const cutRange = await reader.getCutForRange(anchor, start, end, {
      ...options,
      keep: walksKept(haplotypes, anchor),
      sequences: true,
      links: "none"
    });
    const refused3 = refusal2(cutRange.abridged, region);
    if (refused3 !== void 0) {
      throw new Error(refused3);
    }
    const { graph, kept, fragments, departures } = cutRange;
    const tables = graph.tables(kept, fragments, []);
    const onTrack = hollowOnTracks(tables);
    const drawn = tables.nodes.names.map((_, i) => i).filter((i) => tables.nodes.placeholders?.[i] !== 1 || onTrack.has(i));
    const nodes = {
      name: drawn.map((i) => tables.nodes.names[i]),
      seq: drawn.map((i) => graph.sequences.get(Number(tables.nodes.names[i])) ?? null),
      sequence_length: drawn.map((i) => tables.nodes.lengths[i]),
      abridged: drawn.map((i) => tables.nodes.placeholders?.[i] === 1)
    };
    const cut = {
      nodes,
      tracks: tracksOf2(tables, anchor),
      absent: absentDepartures(fragments, departures),
      abridged: lengthOnly(cutRange.abridged, region),
      ...toFold ? foldEnds(cutRange, anchor, holes) : {}
    };
    return JSON.stringify(
      fold === void 0 ? cut : foldedCut(cut, {
        threshold: fold,
        cluster,
        minHaplotypes,
        referenceRevisits: tables.revisited
      })
    );
  };
  function foldEnds(cut, refName, holes) {
    const columns2 = (end) => Object.fromEntries(Object.entries(end).map(([key, held]) => [key, [...held]]));
    try {
      const { ends } = foldGraphInput({
        tables: cut.tables(),
        refName,
        holes: holes.filter((hole) => hole.refName === refName)
      }).options;
      return { ends: { before: columns2(ends.before), after: columns2(ends.after) } };
    } catch (error) {
      return { fold_refused: error.message };
    }
  }
  var placed = (end) => ({ ...end, pos: end.pos.map((pos) => pos ?? NaN), ownBp: end.ownBp.map((bp) => bp ?? NaN) });
  async function foldedFromRuns(reader, anchor, { start, end, haplotypes, region }, options, fold) {
    const runs = await runsOf2(reader, anchor, start, end, { ...options, haplotypes });
    if (runs === void 0) {
      return void 0;
    }
    const refused3 = refusal2(runs.abridged, region);
    if (refused3 !== void 0) {
      throw new Error(refused3);
    }
    const input = foldInput(runs, anchor);
    if (input === void 0) {
      return void 0;
    }
    const { minHaplotypes, ...foldOptions } = fold;
    const walks = [input.reference.track, ...input.tracks];
    const result = foldRuns(input, { ...foldOptions, referenceRevisits: 0 });
    if (!result.folded) {
      return void 0;
    }
    const drawn = foldedResult(
      result,
      walks,
      minHaplotypes,
      foldOptions,
      (isDrawn) => foldedRuns(input, result, isDrawn)
    );
    return drawn === void 0 ? void 0 : {
      ...drawn,
      drawn: walks.map((w) => w.name),
      absent: departingRuns(runs),
      abridged: lengthOnly(runs.abridged, region)
    };
  }
  async function runsOf2(reader, anchor, start, end, options) {
    try {
      return await reader.getRunsForRange(anchor, start, end, options);
    } catch (error) {
      if (error instanceof RunsRefusedError) {
        return void 0;
      }
      throw error;
    }
  }
  globalThis.foldCut = function(requestJson) {
    const { threshold, cluster, minHaplotypes, referenceRevisits, ...cut } = JSON.parse(requestJson);
    return JSON.stringify(
      foldedCut(cut, { threshold, cluster, minHaplotypes, referenceRevisits })
    );
  };
  var foldedByLength = (abridged) => ({
    ...abridged,
    message: abridged.message?.replace("drawn as length only", "folded by length alone") ?? null
  });
  function foldedCut({ nodes, tracks, absent, abridged, ends, fold_refused: refused3 }, options) {
    const window = foldedWindow(nodes, tracks, {
      ...options,
      refused: refused3,
      ...ends === void 0 ? {} : { ends: { before: placed(ends.before), after: placed(ends.after) } }
    });
    return {
      ...window,
      drawn: tracks.map((t) => t.name),
      absent,
      abridged: window.fold.folded && abridged ? foldedByLength(abridged) : abridged
    };
  }
  function legendNames(tracks) {
    const count2 = /* @__PURE__ */ new Map();
    for (const t of tracks) {
      count2.set(t.label, (count2.get(t.label) ?? 0) + 1);
    }
    return tracks.map((t) => count2.get(t.label) > 1 ? `${t.label}: ${t.names[0]}, ...` : t.label);
  }
  function asPath(label) {
    return label.replace(/^deletion\b/, "skips").replace(/^insertion\b/, "adds");
  }
  function branchTable(branches, labels, crossing, groups, rowOf = /* @__PURE__ */ new Map()) {
    const here = new Set(branches);
    const grouped2 = new Map(groups.flatMap((g, i) => g.branches.map((b) => [b, i])));
    return {
      kind: branches.map((b) => b.kind),
      form: branches.map((b) => b.form),
      inserted_bp: branches.map((b) => b.insertedBp),
      deleted_bp: branches.map((b) => b.deletedBp),
      ref_start: branches.map((b) => b.refStart + 1),
      ref_end: branches.map((b) => b.refEnd),
      haplotypes: branches.map((b) => b.haplotypes),
      anchored: branches.map((b) => b.anchored),
      open: branches.map((b) => b.open === true),
      beyond: branches.map((b) => b.beyond ?? null),
      from: branches.map((b) => b.from ?? null),
      to: branches.map((b) => b.to ?? null),
      nodes: branches.map((b) => b.nodes),
      tracks: branches.map((b) => b.tracks.flatMap((id) => rowOf.has(id) ? [rowOf.get(id) + 1] : [])),
      cluster_members: branches.map((b) => b.cluster?.members ?? null),
      cluster_min_length: branches.map((b) => b.cluster?.minLength ?? null),
      cluster_max_length: branches.map((b) => b.cluster?.maxLength ?? null),
      crossing,
      label: labels.map(asPath),
      group: branches.map((b) => grouped2.get(b) + 1),
      group_label: branches.map((b) => asPath(groups[grouped2.get(b)].label)),
      // those of its group on no track drawn, which its label counts too
      group_hidden: branches.map(
        (b) => groups[grouped2.get(b)].branches.filter((near3) => !here.has(near3)).length
      )
    };
  }
  function tubeTable(tracks, names) {
    const spread2 = (amount2, stat) => tracks.map((t) => t.variation[amount2][stat]);
    return {
      name: names,
      track: tracks.map((_, i) => i + 1),
      haplotypes: tracks.map((t) => t.haplotypes),
      folded_away_bp_min: spread2("foldedAwayBp", "min"),
      folded_away_bp_median: spread2("foldedAwayBp", "median"),
      folded_away_bp_max: spread2("foldedAwayBp", "max"),
      inserted_bp_min: spread2("insertedBp", "min"),
      inserted_bp_median: spread2("insertedBp", "median"),
      inserted_bp_max: spread2("insertedBp", "max"),
      skipped_bp_min: spread2("skippedBp", "min"),
      skipped_bp_median: spread2("skippedBp", "median"),
      skipped_bp_max: spread2("skippedBp", "max"),
      label: tracks.map((t) => variationLabel(t))
    };
  }
  function drawnPart2(result, walks, minHaplotypes = 1) {
    const most2 = result.tracks.slice(1).filter((t) => t.haplotypes >= minHaplotypes).length;
    const { nodes, tracks, branches, hidden } = mostCommonTracks(result, walks, most2);
    const ids = new Set(tracks.map((t) => t.id));
    const variants = (list2) => list2.filter((b) => b.form !== "length-only").length;
    const isDrawn = (i) => ids.has(result.walks[i].track);
    const drawn = new Set(walks.filter((_, i) => isDrawn(i)).map((w) => w.name));
    return hidden.tracks === 0 ? { ...result, isDrawn, hidden: null } : {
      nodes,
      tracks: result.tracks.filter((t) => ids.has(t.id)),
      branches,
      isDrawn,
      hidden: {
        tracks: hidden.tracks,
        haplotypes: hidden.haplotypes,
        branches: variants(result.branches) - variants(branches),
        of_haplotypes: haplotypesBesideReference(result, walks) ?? 0,
        of_branches: variants(result.branches),
        walks: [...new Set(walks.map((w) => w.name))].filter((name2) => !drawn.has(name2))
      }
    };
  }
  function branchesRead(result, walks, part) {
    const crossing = crossingHaplotypes(result, walks);
    const labels = branchLabels(result, walks, crossing);
    const beside2 = haplotypesBesideReference(result, walks) ?? 0;
    const here = new Set(part.branches);
    const drawn = (branch) => here.has(branch) && branch.form !== "length-only";
    const kept = result.branches.map((branch, i) => i).filter((i) => drawn(result.branches[i]));
    return branchTable(
      kept.map((i) => result.branches[i]),
      kept.map((i) => labels[i]),
      kept.map(
        (i) => crossing[i] !== void 0 && crossing[i] < beside2 ? crossing[i] : null
      ),
      branchGroups(result, walks).filter(({ branches }) => branches.some(drawn)),
      new Map(part.tracks.map((t, i) => [t.id, i]))
    );
  }
  function foldedWindow(nodes, tracks, { minHaplotypes, refused: refused3, ...options }) {
    const walks = tracks.map((t) => ({
      name: t.name,
      sequence: t.sequence,
      indexOfFirstBase: t.index_of_first_base,
      ...t.name === void 0 ? {} : { haplotype: t.name.split("#", 2).join("#") }
    }));
    const result = refused3 === void 0 ? foldGraph(
      nodes.name.map((name2, i) => ({
        name: name2,
        sequenceLength: nodes.sequence_length[i]
      })),
      walks,
      options
    ) : {
      folded: false,
      reason: refused3,
      threshold: options.threshold,
      haplotypes: new Set(walks.map((walk, i) => walk.haplotype ?? i)).size
    };
    return result.folded ? foldedResult(
      result,
      walks,
      minHaplotypes,
      options,
      (isDrawn) => foldedWalks(nodes, walks, result, isDrawn)
    ) : {
      nodes,
      tracks,
      fold: foldFields(result, options),
      branches: branchTable([], [], [], []),
      tubes: tubeTable([], [])
    };
  }
  var foldFields = (result, options) => ({
    folded: result.folded,
    reason: result.folded ? null : result.reason,
    threshold: result.threshold,
    cluster: options.cluster === true,
    haplotypes: result.haplotypes
  });
  function foldedResult(result, walks, minHaplotypes, options, placesOf) {
    const part = drawnPart2(result, walks, minHaplotypes);
    const places = placesOf(part.isDrawn);
    if (places === void 0) {
      return void 0;
    }
    const names = legendNames(part.tracks);
    return {
      nodes: {
        name: part.nodes.map((n) => n.name),
        seq: part.nodes.map(() => null),
        sequence_length: part.nodes.map((n) => n.sequenceLength),
        abridged: part.nodes.map(() => false)
      },
      tracks: part.tracks.map((t, i) => ({
        name: names[i],
        sequence: t.sequence,
        ...t.indexOfFirstBase === void 0 ? {} : { index_of_first_base: t.indexOfFirstBase },
        count: t.haplotypes,
        haplotypes: t.names
      })),
      fold: {
        ...foldFields(result, options),
        min_haplotypes: minHaplotypes ?? null,
        hidden: part.hidden
      },
      branches: branchesRead(result, walks, part),
      tubes: tubeTable(part.tracks, names),
      // as text, which R reads into vectors at once
      walks: JSON.stringify(places)
    };
  }
  function absentDepartures(fragments, departures) {
    const drawn = new Set(fragments.map((f) => f.name));
    const absent = departures.filter((d) => !drawn.has(d.name));
    return {
      name: absent.map((d) => d.name),
      from: absent.map((d) => Math.min(d.leavePos, d.rejoinPos)),
      to: absent.map((d) => Math.max(d.leavePos, d.rejoinPos)),
      own_bp: absent.map((d) => d.ownBp),
      missing_bp: absent.map((d) => d.missingBp),
      switch: absent.map((d) => departureKind(d) === "switch")
    };
  }

  // node_modules/.pnpm/@gmod+tabix@3.13.4/node_modules/@gmod/tabix/esm/chunk.js
  var Chunk = class {
    constructor(minv, maxv, bin, endPosition = maxv.blockPosition + (1 << 16)) {
      __publicField(this, "minv");
      __publicField(this, "maxv");
      __publicField(this, "bin");
      // Absolute byte offset where the fetch for this chunk ends. The compressed
      // size of the final BGZF block (the one at maxv.blockPosition) is unknown
      // from the index, so this defaults to a full max-size block past maxv. It can
      // be tightened to the next known block boundary via clampChunkEnds.
      __publicField(this, "endPosition");
      this.minv = minv;
      this.maxv = maxv;
      this.bin = bin;
      this.endPosition = endPosition;
    }
    toString() {
      return `${this.minv.toString()}..${this.maxv.toString()} (bin ${this.bin}, fetchedSize ${this.fetchedSize()})`;
    }
    fetchedSize() {
      return this.endPosition - this.minv.blockPosition;
    }
  };

  // node_modules/.pnpm/@jbrowse+quick-lru@8.0.0/node_modules/@jbrowse/quick-lru/esm/index.js
  function assertPositive(name2, value) {
    if (!(value > 0)) {
      throw new TypeError(`\`${name2}\` must be a number greater than 0`);
    }
  }
  var _cache, _oldCache, _maxSize, _maxAge, _onEviction, _QuickLRU_instances, emitEvictions_fn, deleteIfExpired_fn, valueIfFresh_fn, moveToRecent_fn, replaceWith_fn, liveItemsAscending_fn;
  var QuickLRU = class {
    constructor(options) {
      __privateAdd(this, _QuickLRU_instances);
      __privateAdd(this, _cache, /* @__PURE__ */ new Map());
      __privateAdd(this, _oldCache, /* @__PURE__ */ new Map());
      __privateAdd(this, _maxSize);
      __privateAdd(this, _maxAge);
      __privateAdd(this, _onEviction);
      const maxAge = options.maxAge ?? Number.POSITIVE_INFINITY;
      assertPositive("maxSize", options.maxSize);
      assertPositive("maxAge", maxAge);
      __privateSet(this, _maxSize, options.maxSize);
      __privateSet(this, _maxAge, maxAge);
      __privateSet(this, _onEviction, options.onEviction);
    }
    /**
     * Get an item, marking it as recently used.
     *
     * @returns The stored item or `undefined`.
     */
    get(key) {
      const item = __privateGet(this, _cache).get(key);
      if (item) {
        return __privateMethod(this, _QuickLRU_instances, valueIfFresh_fn).call(this, key, item);
      }
      const oldItem = __privateGet(this, _oldCache).get(key);
      if (oldItem && !__privateMethod(this, _QuickLRU_instances, deleteIfExpired_fn).call(this, key, oldItem)) {
        __privateMethod(this, _QuickLRU_instances, moveToRecent_fn).call(this, key, oldItem);
        return oldItem.value;
      }
      return void 0;
    }
    /**
     * Set an item, marking it as recently used.
     *
     * The `maxAge` option overrides the cache-wide `maxAge` for this item.
     *
     * @returns The cache instance.
     */
    set(key, value, { maxAge = __privateGet(this, _maxAge) } = {}) {
      const item = {
        value,
        expiry: maxAge === Number.POSITIVE_INFINITY ? void 0 : Date.now() + maxAge
      };
      if (__privateGet(this, _cache).has(key)) {
        __privateGet(this, _cache).set(key, item);
      } else {
        __privateMethod(this, _QuickLRU_instances, moveToRecent_fn).call(this, key, item);
      }
      return this;
    }
    /** Check if an item exists, without marking it as recently used. */
    has(key) {
      const item = __privateGet(this, _cache).get(key) ?? __privateGet(this, _oldCache).get(key);
      return item !== void 0 && !__privateMethod(this, _QuickLRU_instances, deleteIfExpired_fn).call(this, key, item);
    }
    /**
     * Get an item without marking it as recently used.
     *
     * @returns The stored item or `undefined`.
     */
    peek(key) {
      const item = __privateGet(this, _cache).get(key) ?? __privateGet(this, _oldCache).get(key);
      return item ? __privateMethod(this, _QuickLRU_instances, valueIfFresh_fn).call(this, key, item) : void 0;
    }
    /**
     * Get the remaining time to live of an item, in milliseconds. Neither marks the item as recently used nor removes it if expired, so the result may be negative.
     *
     * @returns The remaining milliseconds, `Infinity` if the item never expires, or `undefined` if it is not in the cache.
     */
    expiresIn(key) {
      const item = __privateGet(this, _cache).get(key) ?? __privateGet(this, _oldCache).get(key);
      if (item) {
        return item.expiry === void 0 ? Number.POSITIVE_INFINITY : item.expiry - Date.now();
      }
      return void 0;
    }
    /**
     * Delete an item.
     *
     * @returns `true` if the item was removed, `false` if it did not exist.
     */
    delete(key) {
      return __privateGet(this, _cache).delete(key) || __privateGet(this, _oldCache).delete(key);
    }
    /** Delete all items. */
    clear() {
      __privateGet(this, _cache).clear();
      __privateGet(this, _oldCache).clear();
    }
    /** Update `maxSize` in place, evicting the least recently used items if the cache no longer fits. */
    resize(maxSize) {
      assertPositive("maxSize", maxSize);
      const items = [...__privateMethod(this, _QuickLRU_instances, liveItemsAscending_fn).call(this)];
      const removeCount = items.length - maxSize;
      if (removeCount < 0) {
        __privateSet(this, _cache, new Map(items));
        __privateSet(this, _oldCache, /* @__PURE__ */ new Map());
      } else {
        __privateMethod(this, _QuickLRU_instances, emitEvictions_fn).call(this, items.slice(0, removeCount));
        __privateMethod(this, _QuickLRU_instances, replaceWith_fn).call(this, items.slice(removeCount));
      }
      __privateSet(this, _maxSize, maxSize);
    }
    /**
     * Evict the least recently used items. Always keeps at least one item.
     *
     * @param count - The number of items to evict.
     */
    evict(count2 = 1) {
      if (!(count2 > 0)) {
        return;
      }
      const items = [...__privateMethod(this, _QuickLRU_instances, liveItemsAscending_fn).call(this)];
      const evictCount = Math.trunc(Math.min(count2, items.length - 1));
      if (evictCount > 0) {
        __privateMethod(this, _QuickLRU_instances, emitEvictions_fn).call(this, items.slice(0, evictCount));
        __privateMethod(this, _QuickLRU_instances, replaceWith_fn).call(this, items.slice(evictCount));
      }
    }
    /** The stored item count, capped at `maxSize`. */
    get size() {
      return Math.min(__privateGet(this, _cache).size + __privateGet(this, _oldCache).size, __privateGet(this, _maxSize));
    }
    get maxSize() {
      return __privateGet(this, _maxSize);
    }
    get maxAge() {
      return __privateGet(this, _maxAge);
    }
    /** Iterate over all entries, oldest first. */
    *entriesAscending() {
      for (const [key, item] of __privateMethod(this, _QuickLRU_instances, liveItemsAscending_fn).call(this)) {
        yield [key, item.value];
      }
    }
    /** Iterate over all entries, newest first. */
    *entriesDescending() {
      for (const cache of [__privateGet(this, _cache), __privateGet(this, _oldCache)]) {
        for (const [key, item] of [...cache].reverse()) {
          if (!__privateMethod(this, _QuickLRU_instances, deleteIfExpired_fn).call(this, key, item)) {
            yield [key, item.value];
          }
        }
      }
    }
    /** Iterate over all entries, oldest first. Alias for `entriesAscending()`. */
    entries() {
      return this.entriesAscending();
    }
    [Symbol.iterator]() {
      return this.entriesAscending();
    }
    *keys() {
      for (const [key] of this) {
        yield key;
      }
    }
    *values() {
      for (const [, value] of this) {
        yield value;
      }
    }
    forEach(callbackFunction, thisArgument = this) {
      for (const [key, value] of this) {
        callbackFunction.call(thisArgument, value, key, this);
      }
    }
    // eslint-disable-next-line @typescript-eslint/class-literal-property-style
    get [Symbol.toStringTag]() {
      return "QuickLRU";
    }
    toString() {
      return `QuickLRU(${this.size}/${this.maxSize})`;
    }
    [/* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom")]() {
      return this.toString();
    }
  };
  _cache = new WeakMap();
  _oldCache = new WeakMap();
  _maxSize = new WeakMap();
  _maxAge = new WeakMap();
  _onEviction = new WeakMap();
  _QuickLRU_instances = new WeakSet();
  emitEvictions_fn = function(items) {
    const onEviction = __privateGet(this, _onEviction);
    if (onEviction) {
      for (const [key, item] of items) {
        onEviction(key, item.value);
      }
    }
  };
  deleteIfExpired_fn = function(key, item) {
    var _a;
    if (item.expiry !== void 0 && item.expiry <= Date.now()) {
      (_a = __privateGet(this, _onEviction)) == null ? void 0 : _a.call(this, key, item.value);
      this.delete(key);
      return true;
    }
    return false;
  };
  valueIfFresh_fn = function(key, item) {
    return __privateMethod(this, _QuickLRU_instances, deleteIfExpired_fn).call(this, key, item) ? void 0 : item.value;
  };
  moveToRecent_fn = function(key, item) {
    __privateGet(this, _oldCache).delete(key);
    __privateGet(this, _cache).set(key, item);
    if (__privateGet(this, _cache).size >= __privateGet(this, _maxSize)) {
      const evicted = __privateGet(this, _oldCache);
      __privateSet(this, _oldCache, __privateGet(this, _cache));
      __privateSet(this, _cache, /* @__PURE__ */ new Map());
      __privateMethod(this, _QuickLRU_instances, emitEvictions_fn).call(this, evicted);
    }
  };
  replaceWith_fn = function(items) {
    __privateSet(this, _oldCache, new Map(items));
    __privateSet(this, _cache, /* @__PURE__ */ new Map());
  };
  liveItemsAscending_fn = function* () {
    for (const cache of [__privateGet(this, _oldCache), __privateGet(this, _cache)]) {
      for (const entry2 of cache) {
        if (!__privateMethod(this, _QuickLRU_instances, deleteIfExpired_fn).call(this, ...entry2)) {
          yield entry2;
        }
      }
    }
  };

  // node_modules/.pnpm/@gmod+tabix@3.13.4/node_modules/@gmod/tabix/esm/long.js
  var TWO_PWR_32_DBL = 2 ** 32;
  function longFromBytesToUnsigned(source, i = 0) {
    const low = source[i] | source[i + 1] << 8 | source[i + 2] << 16 | source[i + 3] << 24;
    const high = source[i + 4] | source[i + 5] << 8 | source[i + 6] << 16 | source[i + 7] << 24;
    return (high >>> 0) * TWO_PWR_32_DBL + (low >>> 0);
  }

  // node_modules/.pnpm/@gmod+tabix@3.13.4/node_modules/@gmod/tabix/esm/virtualOffset.js
  var VirtualOffset = class {
    constructor(blockPosition, dataPosition) {
      __publicField(this, "blockPosition");
      __publicField(this, "dataPosition");
      this.blockPosition = blockPosition;
      this.dataPosition = dataPosition;
    }
    toString() {
      return `${this.blockPosition}:${this.dataPosition}`;
    }
    compareTo(b) {
      return this.blockPosition - b.blockPosition || this.dataPosition - b.dataPosition;
    }
  };
  function fromBytes(bytes, offset = 0) {
    return new VirtualOffset(bytes[offset + 7] * 1099511627776 + bytes[offset + 6] * 4294967296 + bytes[offset + 5] * 16777216 + bytes[offset + 4] * 65536 + bytes[offset + 3] * 256 + bytes[offset + 2], bytes[offset + 1] << 8 | bytes[offset]);
  }

  // node_modules/.pnpm/@gmod+tabix@3.13.4/node_modules/@gmod/tabix/esm/util.js
  function optimizeChunks(chunks, lowest) {
    const n = chunks.length;
    if (n === 0) {
      return chunks;
    }
    let filtered;
    if (lowest) {
      const lowestBlock = lowest.blockPosition;
      const lowestData = lowest.dataPosition;
      filtered = [];
      for (let i = 0; i < n; i++) {
        const chunk = chunks[i];
        const cmp = chunk.maxv.blockPosition - lowestBlock || chunk.maxv.dataPosition - lowestData;
        if (cmp > 0) {
          filtered.push(chunk);
        }
      }
      if (filtered.length === 0) {
        return filtered;
      }
    } else {
      filtered = chunks;
    }
    filtered.sort((c0, c1) => {
      const dif = c0.minv.blockPosition - c1.minv.blockPosition;
      return dif === 0 ? c0.minv.dataPosition - c1.minv.dataPosition : dif;
    });
    const mergedChunks = [filtered[0]];
    let lastMinBlock = filtered[0].minv.blockPosition;
    let lastMaxBlock = filtered[0].maxv.blockPosition;
    for (let i = 1; i < filtered.length; i++) {
      const chunk = filtered[i];
      const chunkMinBlock = chunk.minv.blockPosition;
      const chunkMaxBlock = chunk.maxv.blockPosition;
      if (chunkMinBlock - lastMaxBlock < 65e3 && chunkMaxBlock - lastMinBlock < 5e6) {
        const lastChunk = mergedChunks.at(-1);
        const cmp = chunkMaxBlock - lastMaxBlock || chunk.maxv.dataPosition - lastChunk.maxv.dataPosition;
        if (cmp > 0) {
          mergedChunks[mergedChunks.length - 1] = new Chunk(lastChunk.minv, chunk.maxv, lastChunk.bin, chunk.endPosition);
          lastMaxBlock = chunkMaxBlock;
        }
      } else {
        mergedChunks.push(chunk);
        lastMinBlock = chunkMinBlock;
        lastMaxBlock = chunkMaxBlock;
      }
    }
    return makeDisjoint(mergedChunks);
  }
  function makeDisjoint(chunks) {
    const out = [chunks[0]];
    for (let i = 1; i < chunks.length; i++) {
      const chunk = chunks[i];
      const prevMax = out.at(-1).maxv;
      const cmp = chunk.minv.blockPosition - prevMax.blockPosition || chunk.minv.dataPosition - prevMax.dataPosition;
      if (cmp >= 0) {
        out.push(chunk);
        continue;
      }
      const stillHasData = chunk.maxv.blockPosition - prevMax.blockPosition || chunk.maxv.dataPosition - prevMax.dataPosition;
      if (stillHasData > 0) {
        out.push(new Chunk(prevMax, chunk.maxv, chunk.bin, chunk.endPosition));
      }
    }
    return out;
  }
  function clampChunkEnds(chunks, extraBoundaries = []) {
    const boundaries = [...extraBoundaries];
    for (const c of chunks) {
      boundaries.push(c.minv.blockPosition, c.maxv.blockPosition);
    }
    boundaries.sort((a, b) => a - b);
    for (const c of chunks) {
      const max = c.maxv.blockPosition;
      let lo = 0;
      let hi = boundaries.length;
      while (lo < hi) {
        const mid = lo + hi >>> 1;
        if (boundaries[mid] > max) {
          hi = mid;
        } else {
          lo = mid + 1;
        }
      }
      if (lo < boundaries.length) {
        c.endPosition = Math.min(c.endPosition, boundaries[lo]);
      }
    }
  }
  function minVirtualOffset(bytes, offset, count2, current, stride = 8) {
    let minBlock = current ? current.blockPosition : Infinity;
    let minData = current ? current.dataPosition : 0;
    let found = false;
    for (let i = 0; i < count2; i++) {
      const p = offset + i * stride;
      const block = bytes[p + 7] * 1099511627776 + bytes[p + 6] * 4294967296 + bytes[p + 5] * 16777216 + bytes[p + 4] * 65536 + bytes[p + 3] * 256 + bytes[p + 2];
      const data = bytes[p + 1] << 8 | bytes[p];
      if (block < minBlock || block === minBlock && data < minData) {
        minBlock = block;
        minData = data;
        found = true;
      }
    }
    return found ? new VirtualOffset(minBlock, minData) : current;
  }
  function parseNameBytes(namesBytes) {
    const decoder3 = new TextDecoder("utf-8");
    const refIdToName = [];
    const refNameToId = {};
    let currRefId = 0;
    let pos = 0;
    while (pos < namesBytes.length) {
      const end = namesBytes.indexOf(0, pos);
      if (end === -1) {
        break;
      }
      if (end > pos) {
        const refName = decoder3.decode(namesBytes.subarray(pos, end));
        refIdToName[currRefId] = refName;
        refNameToId[refName] = currRefId;
      }
      pos = end + 1;
      currRefId++;
    }
    return { refNameToId, refIdToName };
  }
  var tabixFormats = {
    0: "generic",
    1: "SAM",
    2: "VCF",
    3: "GAF"
  };
  function parseAuxData(bytes, offset) {
    const dataView = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const formatFlags = dataView.getInt32(offset, true);
    const coordinateType = formatFlags & 65536 ? "zero-based-half-open" : "1-based-closed";
    const format = tabixFormats[formatFlags & 15];
    if (!format) {
      throw new Error(`invalid Tabix preset format flags ${formatFlags}`);
    }
    const columnNumbers = {
      ref: dataView.getInt32(offset + 4, true),
      start: dataView.getInt32(offset + 8, true),
      end: dataView.getInt32(offset + 12, true)
    };
    const metaValue = dataView.getInt32(offset + 16, true);
    const metaChar = metaValue ? String.fromCharCode(metaValue) : void 0;
    const skipLines = dataView.getInt32(offset + 20, true);
    const nameSectionLength = dataView.getInt32(offset + 24, true);
    const { refIdToName, refNameToId } = parseNameBytes(bytes.subarray(offset + 28, offset + 28 + nameSectionLength));
    return {
      refIdToName,
      refNameToId,
      skipLines,
      metaChar,
      columnNumbers,
      format,
      coordinateType
    };
  }
  function parseChunks(bytes, offset, count2, bin) {
    const chunks = Array.from({ length: count2 });
    for (let k = 0; k < count2; k++) {
      const p = offset + k * 16;
      chunks[k] = new Chunk(fromBytes(bytes, p), fromBytes(bytes, p + 8), bin);
    }
    return chunks;
  }
  function sortedBins(binIndex) {
    return Object.keys(binIndex).map(Number).sort((a, b) => a - b);
  }
  function firstAtLeast2(sorted, value) {
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if (sorted[mid] < value) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return lo;
  }
  function parsePseudoBin(bytes, offset) {
    return { lineCount: longFromBytesToUnsigned(bytes, offset) };
  }
  function memoizeByRefId(getIndices, maxSize = 5) {
    const lru = new QuickLRU({ maxSize });
    return (refId) => {
      const cached = lru.get(refId);
      if (cached !== void 0) {
        return cached;
      }
      const result = getIndices(refId);
      if (result !== void 0) {
        lru.set(refId, result);
      }
      return result;
    };
  }
  function totalLength(args) {
    let total = 0;
    for (const entry2 of args) {
      total += entry2.length;
    }
    return total;
  }
  function concatUint8Array2(args) {
    const merged2 = new Uint8Array(totalLength(args));
    let offset = 0;
    for (const entry2 of args) {
      merged2.set(entry2, offset);
      offset += entry2.length;
    }
    return merged2;
  }
  var NEWLINE = 10;
  function forEachLinePiece(segments, base, endsFile, visit) {
    let carry;
    let carryAt = 0;
    for (const segment of segments) {
      let from = 0;
      if (carry) {
        const nl = segment.indexOf(NEWLINE);
        if (nl === -1) {
          carry = concatUint8Array2([carry, segment]);
          base += segment.length;
          continue;
        }
        if (visit(concatUint8Array2([carry, segment.subarray(0, nl + 1)]), carryAt)) {
          return true;
        }
        from = nl + 1;
        carry = void 0;
      }
      const last = segment.lastIndexOf(NEWLINE);
      if (last >= from && visit(segment.subarray(from, last + 1), base + from)) {
        return true;
      }
      const tail2 = Math.max(from, last + 1);
      if (tail2 < segment.length) {
        carry = segment.slice(tail2);
        carryAt = base + tail2;
      }
      base += segment.length;
    }
    return carry !== void 0 && endsFile ? visit(concatUint8Array2([carry, Uint8Array.of(NEWLINE)]), carryAt) : false;
  }
  function sliceSegments(segments, from, to) {
    const out = [];
    let at2 = 0;
    for (const segment of segments) {
      const lo = Math.max(from - at2, 0);
      const hi = Math.min(to - at2, segment.length);
      if (lo < hi) {
        out.push(segment.subarray(lo, hi));
      }
      at2 += segment.length;
    }
    return out;
  }
  function chunkBufferOffset(cpositions, dpositions, v) {
    let lo = 0;
    let hi = cpositions.length - 1;
    while (lo < hi) {
      const mid = lo + hi + 1 >>> 1;
      if (cpositions[mid] <= v.blockPosition) {
        lo = mid;
      } else {
        hi = mid - 1;
      }
    }
    const blockStart = lo === 0 ? 0 : dpositions[lo];
    return blockStart - dpositions[0] + v.dataPosition;
  }
  function dataEndsAt(read, maxv) {
    const { segments, cpositions, dpositions } = read;
    return cpositions.includes(maxv.blockPosition) && chunkBufferOffset(cpositions, dpositions, maxv) === totalLength(segments);
  }

  // node_modules/.pnpm/@gmod+tabix@3.13.4/node_modules/@gmod/tabix/esm/indexFile.js
  function maxOffset(binIndex, end, minShift, depth) {
    if (end > 2 ** (minShift + depth * 3)) {
      return void 0;
    }
    const binCount = (8 ** (depth + 1) - 1) / 7;
    let bin = (8 ** depth - 1) / 7 + Math.floor((end - 1) / 2 ** minShift) + 1;
    if (bin >= binCount) {
      bin = 0;
    }
    for (; ; ) {
      while (bin % 8 === 1) {
        bin = (bin - 1) / 8;
      }
      if (bin === 0) {
        return void 0;
      }
      const chunks = binIndex[bin];
      if (chunks?.length) {
        let lowest = chunks[0].minv;
        for (let i = 1; i < chunks.length; i++) {
          const minv = chunks[i].minv;
          if (minv.compareTo(lowest) < 0) {
            lowest = minv;
          }
        }
        return lowest;
      }
      bin++;
    }
  }
  function refIdFor(indexData, refName) {
    return indexData.format === "GAF" ? 0 : indexData.refNameToId[refName];
  }
  var IndexFile = class {
    constructor({ filehandle }) {
      __publicField(this, "filehandle");
      /**
       * The parsed index, as a shared read — see {@link parse}. One entry, never
       * evicted, which is what a memo is.
       */
      __publicField(this, "parseCache", new SharedReadCache({}));
      this.filehandle = filehandle;
    }
    /**
     * The whole index file, decompressed, with a DataView over it. Both .tbi and
     * .csi are bgzf-compressed and read whole, so both parsers start here.
     */
    async readIndexBytes(opts) {
      const buf = await this.filehandle.readFile({
        signal: opts.signal,
        onProgress: opts.onProgress
      });
      const bytes = await unzip(buf);
      return {
        bytes,
        dataView: new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
      };
    }
    /** @internal */
    async lineCount(refName, opts = {}) {
      const indexData = await this.parse(opts);
      const refId = refIdFor(indexData, refName);
      if (refId === void 0) {
        return -1;
      }
      return indexData.indices(refId)?.stats?.lineCount ?? -1;
    }
    /** @internal */
    async getMetadata(opts = {}) {
      const { indices: _indices, ...rest } = await this.parse(opts);
      return rest;
    }
    /**
     * The chunks of the data file that may hold records overlapping the region.
     * The two index formats differ only in their binning scheme and in where
     * they keep the pruning floor, which is what the two hooks above supply.
     * The ceiling, `maxOffset`, needs only the bins, so it serves both.
     *
     * @internal
     */
    async blocksForRange(refName, min, max, opts = {}) {
      const indexData = await this.parse(opts);
      const refId = refIdFor(indexData, refName);
      if (refId === void 0) {
        return [];
      }
      const ba = indexData.indices(refId);
      if (!ba) {
        return [];
      }
      if (indexData.format === "GAF") {
        min = Math.max(min - 1, 0);
      }
      const chunks = [];
      for (const [start, end] of this.reg2bins(min, max, indexData)) {
        for (let i = firstAtLeast2(ba.bins, start); i < ba.bins.length && ba.bins[i] <= end; i++) {
          for (const c of ba.binIndex[ba.bins[i]]) {
            chunks.push(c);
          }
        }
      }
      const lowest = this.lowestOffset(ba, min, indexData);
      const merged2 = optimizeChunks(chunks, lowest);
      const past = maxOffset(ba.binIndex, max, indexData.minShift, indexData.depth);
      if (past) {
        let n = merged2.length;
        while (n > 0 && merged2[n - 1].minv.compareTo(past) >= 0) {
          n--;
        }
        merged2.length = n;
      }
      const first = merged2[0];
      if (first && lowest) {
        const span = 2 ** (indexData.minShift + 3);
        const window = this.lowestOffset(ba, Math.floor(min / span) * span, indexData);
        const floor = window && window.compareTo(lowest) < 0 ? window : lowest;
        if (first.minv.compareTo(floor) < 0) {
          merged2[0] = new Chunk(floor, first.maxv, first.bin, first.endPosition);
        }
      }
      return merged2;
    }
    // SYNC: ~/src/gmod/bam-js/src/indexFile.ts parse — same shape and the same
    // reasoning below.
    /**
     * Parse the index, or join the parse already running.
     *
     * The index is downloaded and parsed once for the life of this object, so it
     * is the one read here that is shared between queries — and therefore the one
     * place a cancellation can leak from the query that asked for it to a query
     * that did not. `_parse` hands `opts` straight to `readIndexBytes`, so a bare
     * memoized promise makes the first query to arrive the owner of a read every
     * other query depends on: when it pans away, every concurrent query fails
     * with its abort.
     *
     * The same cache `ChunkCache` uses, for the same reason and with the same
     * rule: the parse runs under a signal of its own and is cancelled only once
     * every caller waiting on it has given up, so one query's abort is reported
     * to that query alone and a bystander gets the parse already in flight rather
     * than having to re-read the index. A rejection is dropped rather than
     * cached, so a transient failure does not poison the index for the life of
     * the file.
     *
     * The fill is per call rather than on the cache so that the caller who starts
     * the parse has its `onProgress` reach `readIndexBytes` — the index is a
     * whole-file read, and a determinate "downloading index" bar is what that
     * callback exists for.
     *
     * @internal
     */
    parse(opts = {}) {
      return this.parseCache.get("index", opts.signal, (signal) => this._parse({ ...opts, signal }));
    }
    /** @internal */
    async hasRefSeq(seqId, opts = {}) {
      const idx = await this.parse(opts);
      return !!idx.indices(seqId)?.binIndex;
    }
  };

  // node_modules/.pnpm/@gmod+tabix@3.13.4/node_modules/@gmod/tabix/esm/csi.js
  var CSI1_MAGIC = 21582659;
  var CSI2_MAGIC = 38359875;
  function lshift(num, bits) {
    return num * 2 ** bits;
  }
  function rshift(num, bits) {
    return Math.floor(num / 2 ** bits);
  }
  var CSI = class extends IndexFile {
    /** @internal */
    async _parse(opts = {}) {
      const { bytes, dataView } = await this.readIndexBytes(opts);
      const magic = dataView.getUint32(0, true);
      let csiVersion;
      if (magic === CSI1_MAGIC) {
        csiVersion = 1;
      } else if (magic === CSI2_MAGIC) {
        csiVersion = 2;
      } else {
        throw new Error(`Not a CSI file (magic=${magic})`);
      }
      const minShift = dataView.getInt32(4, true);
      const depth = dataView.getInt32(8, true);
      const maxBinNumber = (8 ** (depth + 1) - 1) / 7;
      const maxRefLength = 2 ** (minShift + depth * 3);
      const auxLength = dataView.getInt32(12, true);
      const isGaf = auxLength >= 28 && (dataView.getInt32(16, true) & 15) === 3;
      if (auxLength < 30 && !isGaf) {
        throw new Error("CSI index has no tabix header, so it names no references; it may be a BAM or BCF index");
      }
      const aux = parseAuxData(bytes, 16);
      const refCount = dataView.getInt32(16 + auxLength, true);
      let curr = 16 + auxLength + 4;
      let firstDataLine;
      const offsets = [];
      for (let i = 0; i < refCount; i++) {
        offsets.push(curr);
        const binCount = dataView.getInt32(curr, true);
        curr += 4;
        for (let j = 0; j < binCount; j++) {
          const bin = dataView.getUint32(curr, true);
          curr += 4;
          if (bin > maxBinNumber) {
            curr += 28 + 16;
          } else {
            firstDataLine = minVirtualOffset(bytes, curr, 1, firstDataLine);
            curr += 8;
            const chunkCount = dataView.getInt32(curr, true);
            curr += 4 + 16 * chunkCount;
          }
        }
      }
      function getIndices(refId) {
        const start = offsets[refId];
        if (start === void 0) {
          return void 0;
        }
        let pos = start;
        const binCount = dataView.getInt32(pos, true);
        pos += 4;
        const binIndex = {};
        const loffsets = {};
        let stats;
        for (let j = 0; j < binCount; j++) {
          const bin = dataView.getUint32(pos, true);
          pos += 4;
          if (bin > maxBinNumber) {
            stats = parsePseudoBin(bytes, pos + 28);
            pos += 28 + 16;
          } else {
            loffsets[bin] = fromBytes(bytes, pos);
            pos += 8;
            const chunkCount = dataView.getInt32(pos, true);
            pos += 4;
            binIndex[bin] = parseChunks(bytes, pos, chunkCount, bin);
            pos += 16 * chunkCount;
          }
        }
        clampChunkEnds(Object.values(binIndex).flat());
        return { binIndex, bins: sortedBins(binIndex), loffsets, stats };
      }
      return {
        ...aux,
        csi: true,
        refCount,
        maxBlockSize: 1 << 16,
        firstDataLine,
        csiVersion,
        indices: memoizeByRefId(getIndices),
        minShift,
        depth,
        maxBinNumber,
        maxRefLength
      };
    }
    /**
     * CSI's equivalent of the BAI/TBI linear index: the loffset of the deepest
     * indexed bin covering `beg` is the earliest virtual offset any record
     * overlapping `beg` can have, so chunks ending at or before it are dead.
     * Walks leaf -> previous sibling -> parent until an indexed bin is found.
     * SYNC: htslib hts_itr_query min_off computation
     */
    lowestOffset(ref, beg, { minShift, depth }) {
      const { loffsets } = ref;
      let found;
      if (loffsets) {
        let bin = (lshift(1, 3 * depth) - 1) / 7 + rshift(Math.max(beg, 0), minShift);
        while (found === void 0 && bin > 0) {
          found = loffsets[bin];
          if (found === void 0) {
            const parent = Math.floor((bin - 1) / 8);
            const firstChild = parent * 8 + 1;
            bin = bin > firstChild ? bin - 1 : parent;
          }
        }
        found ?? (found = loffsets[0]);
      }
      return found;
    }
    reg2bins(beg, end, { minShift, depth, maxBinNumber }) {
      beg = Math.max(beg, 0);
      const maxPos = 2 ** (minShift + depth * 3);
      if (end > maxPos) {
        end = maxPos;
      }
      end -= 1;
      let l = 0;
      let t = 0;
      let s = minShift + depth * 3;
      const bins = [];
      for (; l <= depth; s -= 3, t += lshift(1, l * 3), l += 1) {
        const b = t + rshift(beg, s);
        const e = t + rshift(end, s);
        if (e - b + bins.length > maxBinNumber) {
          throw new Error(`query ${beg}-${end} is too large for current binning scheme (shift ${minShift}, depth ${depth}), try a smaller query or a coarser index binning scheme`);
        }
        bins.push([b, e]);
      }
      return bins;
    }
  };

  // node_modules/.pnpm/@gmod+tabix@3.13.4/node_modules/@gmod/tabix/esm/tbi.js
  var TBI_MAGIC = 21578324;
  var TBI_DEPTH = 5;
  var TBI_MIN_SHIFT = 14;
  var TBI_MAX_REF_LENGTH = 2 ** (TBI_MIN_SHIFT + TBI_DEPTH * 3);
  function clampToRefLength(pos) {
    return Math.min(Math.max(pos, 0), TBI_MAX_REF_LENGTH);
  }
  var TabixIndex = class extends IndexFile {
    /**
     * The bins that may overlap [beg, end) (zero-based half-open). TBI's scheme
     * is CSI's with minShift/depth fixed, so this is CSI's reg2bins with the
     * levels unrolled and its float shifts replaced by int32 ones.
     */
    reg2bins(beg, end) {
      if (beg > TBI_MAX_REF_LENGTH) {
        console.warn("querying outside of possible tabix range");
      }
      const b = clampToRefLength(beg);
      const e = Math.min(end, TBI_MAX_REF_LENGTH) - 1;
      const bins = [];
      if (b <= e) {
        bins.push([0, 0], [1 + (b >> 26), 1 + (e >> 26)], [9 + (b >> 23), 9 + (e >> 23)], [73 + (b >> 20), 73 + (e >> 20)], [585 + (b >> 17), 585 + (e >> 17)], [4681 + (b >> 14), 4681 + (e >> 14)]);
      }
      return bins;
    }
    /**
     * The linear index is monotonically non-decreasing, so the minimum virtual
     * offset for chunks that could overlap [beg, ...) is its entry for beg.
     * SYNC: ~/src/gmod/bam-js/src/bai.ts getLowestChunk
     */
    lowestOffset(ref, beg) {
      const linearIndex = ref.linearIndex;
      return linearIndex?.[Math.min(clampToRefLength(beg) >> TBI_MIN_SHIFT, linearIndex.length - 1)];
    }
    /** @internal */
    async _parse(opts = {}) {
      const { bytes, dataView } = await this.readIndexBytes(opts);
      if (dataView.getUint32(0, true) !== TBI_MAGIC) {
        throw new Error("Not a TBI file");
      }
      const refCount = dataView.getUint32(4, true);
      const maxBinNumber = ((1 << (TBI_DEPTH + 1) * 3) - 1) / 7;
      const { refNameToId, refIdToName, coordinateType, format, columnNumbers, metaChar, skipLines } = parseAuxData(bytes, 8);
      const nameSectionLength = dataView.getInt32(32, true);
      let curr = 36 + nameSectionLength;
      let firstDataLine;
      const offsets = [];
      for (let i = 0; i < refCount; i++) {
        offsets.push(curr);
        const binCount = dataView.getInt32(curr, true);
        curr += 4;
        for (let j = 0; j < binCount; j++) {
          const bin = dataView.getUint32(curr, true);
          curr += 4;
          const chunkCount = dataView.getInt32(curr, true);
          curr += 4;
          if (bin > maxBinNumber + 1) {
            throw new Error("tabix index contains too many bins, please use a CSI index");
          }
          if (bin <= maxBinNumber) {
            firstDataLine = minVirtualOffset(bytes, curr, chunkCount, firstDataLine, 16);
          }
          curr += 16 * chunkCount;
        }
        const linearCount = dataView.getInt32(curr, true);
        curr += 4 + 8 * linearCount;
      }
      function getIndices(refId) {
        const start = offsets[refId];
        if (start === void 0) {
          return void 0;
        }
        let pos = start;
        const binCount = dataView.getInt32(pos, true);
        pos += 4;
        const binIndex = {};
        let stats;
        for (let j = 0; j < binCount; j++) {
          const bin = dataView.getUint32(pos, true);
          const chunkCount = dataView.getInt32(pos + 4, true);
          pos += 8;
          if (bin <= maxBinNumber) {
            binIndex[bin] = parseChunks(bytes, pos, chunkCount, bin);
          } else if (chunkCount === 2) {
            stats = parsePseudoBin(bytes, pos + 16);
          }
          pos += 16 * chunkCount;
        }
        const linearCount = dataView.getInt32(pos, true);
        pos += 4;
        const linearIndex = Array.from({ length: linearCount });
        for (let k = 0; k < linearCount; k++) {
          linearIndex[k] = fromBytes(bytes, pos);
          pos += 8;
        }
        clampChunkEnds(Object.values(binIndex).flat(), linearIndex.map((v) => v.blockPosition));
        return { binIndex, bins: sortedBins(binIndex), linearIndex, stats };
      }
      return {
        indices: memoizeByRefId(getIndices),
        metaChar,
        minShift: TBI_MIN_SHIFT,
        depth: TBI_DEPTH,
        maxBinNumber,
        maxRefLength: TBI_MAX_REF_LENGTH,
        skipLines,
        firstDataLine,
        columnNumbers,
        coordinateType,
        format,
        refIdToName,
        refNameToId,
        maxBlockSize: 1 << 16
      };
    }
  };

  // node_modules/.pnpm/@gmod+tabix@3.13.4/node_modules/@gmod/tabix/esm/tabixIndexedFile.js
  var TAB = 9;
  var NEWLINE2 = 10;
  var CARRIAGE_RETURN = 13;
  var SEMICOLON = 59;
  var LESS_THAN = 60;
  var GREATER_THAN = 62;
  var MAX_READ_AHEAD_CHUNKS = 6;
  var DEFAULT_CHUNK_CACHE_BYTES = 1024 * 2 ** 20;
  var DEFAULT_CHUNK_CACHE_IDLE_TIMEOUT_MS = 3 * 60 * 1e3;
  function resolveFilehandle(filehandle, path, url) {
    if (filehandle) {
      return filehandle;
    }
    if (path) {
      return new LocalFile(path);
    }
    if (url) {
      return new RemoteFile(url);
    }
    throw new TypeError("must provide either filehandle, path, or url");
  }
  function resolveIndex({ tbiFilehandle, csiFilehandle, tbiPath, csiPath, tbiUrl, csiUrl, path, url }) {
    if (tbiFilehandle) {
      return new TabixIndex({ filehandle: tbiFilehandle });
    }
    if (csiFilehandle) {
      return new CSI({ filehandle: csiFilehandle });
    }
    if (tbiPath) {
      return new TabixIndex({ filehandle: new LocalFile(tbiPath) });
    }
    if (csiPath) {
      return new CSI({ filehandle: new LocalFile(csiPath) });
    }
    if (csiUrl) {
      return new CSI({ filehandle: new RemoteFile(csiUrl) });
    }
    if (tbiUrl) {
      return new TabixIndex({ filehandle: new RemoteFile(tbiUrl) });
    }
    if (path) {
      return new TabixIndex({ filehandle: new LocalFile(`${path}.tbi`) });
    }
    if (url) {
      return new TabixIndex({ filehandle: new RemoteFile(`${url}.tbi`) });
    }
    throw new TypeError("must provide one of tbiFilehandle, tbiPath, csiFilehandle, csiPath, tbiUrl, csiUrl");
  }
  function calculateFileOffset(cpositions, dpositions, pos, blockStart, minvDataPosition) {
    return cpositions[pos] * (1 << 8) + (blockStart - dpositions[pos]) + minvDataPosition + 1;
  }
  function getVcfEnd(buffer, startCoordinate, refStart, refEnd, infoStart, infoEnd, altEnd) {
    const refLen = refEnd - refStart;
    let endCoordinate = startCoordinate + refLen;
    let svlen = 0;
    if (buffer[infoStart] === 46) {
      return endCoordinate;
    }
    let fieldStart = infoStart;
    for (let i = infoStart; i <= infoEnd; i++) {
      if (i === infoEnd || buffer[i] === SEMICOLON) {
        const fieldLen = i - fieldStart;
        if (fieldLen >= 10 && buffer[fieldStart] === 83 && // S
        buffer[fieldStart + 1] === 86 && // V
        buffer[fieldStart + 2] === 84 && // T
        buffer[fieldStart + 3] === 89 && // Y
        buffer[fieldStart + 4] === 80 && // P
        buffer[fieldStart + 5] === 69 && // E
        buffer[fieldStart + 6] === 61 && // =
        buffer[fieldStart + 7] === 84 && // T
        buffer[fieldStart + 8] === 82 && // R
        buffer[fieldStart + 9] === 65) {
          return startCoordinate + 1;
        }
        if (fieldLen >= 4 && buffer[fieldStart] === 69 && // E
        buffer[fieldStart + 1] === 78 && // N
        buffer[fieldStart + 2] === 68 && // D
        buffer[fieldStart + 3] === 61) {
          const end = parseIntFromBytes(buffer, fieldStart + 4, i);
          if (end > startCoordinate) {
            endCoordinate = end;
          }
        } else if (fieldLen >= 6 && buffer[fieldStart] === 83 && // S
        buffer[fieldStart + 1] === 86 && // V
        buffer[fieldStart + 2] === 76 && // L
        buffer[fieldStart + 3] === 69 && // E
        buffer[fieldStart + 4] === 78 && // N
        buffer[fieldStart + 5] === 61) {
          svlen = maxSvlenOnRef(buffer, fieldStart + 6, i, refEnd + 1, altEnd);
        }
        fieldStart = i + 1;
      }
    }
    return Math.max(endCoordinate, startCoordinate + svlen);
  }
  function cigarSpan(buffer, start, end) {
    let span = 0;
    let length = 0;
    for (let i = start; i < end; i++) {
      const c = buffer[i];
      if (c >= 48 && c <= 57) {
        length = length * 10 + (c - 48);
      } else {
        if (c === 77 || c === 68 || c === 78) {
          span += length;
        }
        length = 0;
      }
    }
    return Math.max(span, 1);
  }
  var COMMA2 = 44;
  function svlenSpansRef(buffer, start, end) {
    if (end - start < 5 || buffer[start] !== 60 || buffer[end - 1] !== 62) {
      return false;
    }
    const after = buffer[start + 4];
    if (after !== 62 && after !== 58) {
      return false;
    }
    const a = buffer[start + 1];
    const b = buffer[start + 2];
    const c = buffer[start + 3];
    return a === 67 && b === 78 && c === 86 || // CNV
    a === 68 && b === 69 && c === 76 || // DEL
    a === 68 && b === 85 && c === 80 || // DUP
    a === 73 && b === 78 && c === 86;
  }
  function maxSvlenOnRef(buffer, valuesStart, valuesEnd, altStart, altEnd) {
    let max = 0;
    let value = valuesStart;
    let alt = altStart;
    while (value < valuesEnd && alt < altEnd) {
      let valueEnd = buffer.indexOf(COMMA2, value);
      if (valueEnd === -1 || valueEnd > valuesEnd) {
        valueEnd = valuesEnd;
      }
      let alleleEnd = buffer.indexOf(COMMA2, alt);
      if (alleleEnd === -1 || alleleEnd > altEnd) {
        alleleEnd = altEnd;
      }
      if (svlenSpansRef(buffer, alt, alleleEnd)) {
        const len = parseIntFromBytes(buffer, buffer[value] === 45 ? value + 1 : value, valueEnd);
        if (len > max) {
          max = len;
        }
      }
      value = valueEnd + 1;
      alt = alleleEnd + 1;
    }
    return max;
  }
  var textDecoder = new TextDecoder();
  function trimToMetaLines(bytes, metaChar) {
    let lastNewline = -1;
    const metaByte = metaChar.charCodeAt(0);
    for (let i = 0, l = bytes.length; i < l; i++) {
      const byte = bytes[i];
      if (i === lastNewline + 1 && byte !== metaByte) {
        break;
      }
      if (byte === NEWLINE2) {
        lastNewline = i;
      }
    }
    return bytes.subarray(0, lastNewline + 1);
  }
  function firstLines(bytes, count2) {
    let end = 0;
    for (let i = 0; i < count2; i++) {
      const n = bytes.indexOf(NEWLINE2, end);
      if (n === -1) {
        end = bytes.length;
        break;
      }
      end = n + 1;
    }
    return textDecoder.decode(bytes.subarray(0, end)).split(/\r?\n/).slice(0, count2);
  }
  function parseIntFromBytes(buffer, start, end) {
    let val = 0;
    for (let i = start; i < end; i++) {
      const c = buffer[i];
      if (c >= 48 && c <= 57) {
        val = val * 10 + (c - 48);
      } else {
        break;
      }
    }
    return val;
  }
  function scanGafChunk(buffer, base, cpositions, dpositions, minvDataPosition, { start, end, pathCol, metaCharCode, decoder: decoder3, callback }) {
    let blockStart = 0;
    let pos = 0;
    while (blockStart < buffer.length) {
      const n = buffer.indexOf(NEWLINE2, blockStart);
      if (n === -1) {
        break;
      }
      const lineStart = blockStart;
      blockStart = n + 1;
      const target = lineStart + base + minvDataPosition;
      while (pos < dpositions.length && target >= dpositions[pos]) {
        pos++;
      }
      if (buffer[lineStart] === metaCharCode) {
        continue;
      }
      let pathStart = lineStart;
      for (let i2 = 1; i2 < pathCol; i2++) {
        const t = buffer.indexOf(TAB, pathStart);
        if (t === -1 || t >= n) {
          pathStart = n;
          break;
        }
        pathStart = t + 1;
      }
      const first = buffer[pathStart];
      if (first !== GREATER_THAN && first !== LESS_THAN) {
        continue;
      }
      let pathEnd = buffer.indexOf(TAB, pathStart);
      if (pathEnd === -1 || pathEnd > n) {
        pathEnd = n;
      }
      let min = Infinity;
      let max = -1;
      let i = pathStart;
      while (i < pathEnd) {
        let id = 0;
        let j = i + 1;
        for (; j < pathEnd; j++) {
          const digit = buffer[j] - 48;
          if (digit < 0 || digit > 9) {
            break;
          }
          id = id * 10 + digit;
        }
        if (id < min) {
          min = id;
        }
        if (id > max) {
          max = id;
        }
        i = j;
      }
      if (min >= end) {
        return true;
      }
      if (max >= start) {
        const lineEnd = buffer[n - 1] === CARRIAGE_RETURN ? n - 1 : n;
        callback(decoder3.decode(buffer.subarray(lineStart, lineEnd)), calculateFileOffset(cpositions, dpositions, pos, lineStart + base, minvDataPosition), min, max + 1);
      }
    }
    return false;
  }
  var TabixIndexedFile = class {
    constructor({ path, filehandle, url, tbiPath, tbiUrl, tbiFilehandle, csiPath, csiUrl, csiFilehandle, chunkCacheSize = DEFAULT_CHUNK_CACHE_BYTES, chunkCacheIdleTimeoutMs = DEFAULT_CHUNK_CACHE_IDLE_TIMEOUT_MS, chunkCacheBudget, bgzfWorkerPool }) {
      __publicField(this, "filehandle");
      __publicField(this, "index");
      __publicField(this, "chunkCache");
      // Every chunk handed to the cache, by key, so a later chunk lying inside one
      // can read it instead of fetching its own span. withCachedContainers prunes
      // the entries the cache has dropped.
      __publicField(this, "requested", /* @__PURE__ */ new Map());
      /**
       * The parsed header, as a shared read — see {@link getParsedHeader}. One
       * entry, never evicted, which is what a memo is.
       */
      __publicField(this, "headerCache", new SharedReadCache({}));
      /** see the constructor option of the same name */
      __publicField(this, "bgzfWorkerPool");
      this.bgzfWorkerPool = bgzfWorkerPool;
      this.filehandle = resolveFilehandle(filehandle, path, url);
      this.index = resolveIndex({
        tbiFilehandle,
        csiFilehandle,
        tbiPath,
        csiPath,
        tbiUrl,
        csiUrl,
        path,
        url
      });
      this.chunkCache = new SharedReadCache({
        maxSize: chunkCacheSize,
        // decompressed bytes, not entry count: we fetch compressed and cache
        // decompressed, and an entry is a whole chunk
        sizeOf: (read) => totalLength(read.segments),
        cacheKey: (chunk) => chunk.toString(),
        idleTimeoutMs: chunkCacheIdleTimeoutMs,
        budget: chunkCacheBudget,
        fill: (chunk, signal) => this.readChunk(chunk, { signal })
      });
    }
    /**
     * Drops every decompressed chunk held by the cache, and stops the idle sweep
     * until something is cached again.
     *
     * `chunkCacheIdleTimeoutMs` reclaims a view the user has wandered away from;
     * this is for a consumer that knows it is finished — a closed track, a
     * changed assembly — and should not have to wait it out.
     */
    clearChunkCache() {
      this.chunkCache.clear();
      this.requested.clear();
    }
    /**
     * Swaps each chunk for the smallest cached or in-flight chunk that contains
     * it, so a pan whose chunk starts later in an entry already read reuses it.
     * The scan reads only the wanted chunk's span of the container, so a query
     * returns the same lines whatever the cache holds. A container that would
     * overlap a neighbouring chunk stays unused, since the overlap would yield
     * its lines twice. See docs/optimizations.md.
     *
     * `has` builds a string key, so the loop calls it only on a chunk that
     * already contains this one, and a sweep prunes dropped entries once they
     * outnumber the cache.
     */
    withCachedContainers(chunks) {
      if (this.requested.size > 2 * this.chunkCache.size) {
        for (const [key, held] of this.requested) {
          if (!this.chunkCache.has(held)) {
            this.requested.delete(key);
          }
        }
      }
      const out = [];
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const prev = out[out.length - 1];
        const next = chunks[i + 1];
        let best;
        if (!this.chunkCache.has(chunk)) {
          for (const held of this.requested.values()) {
            if (held.minv.compareTo(chunk.minv) <= 0 && held.maxv.compareTo(chunk.maxv) >= 0 && (!prev || held.minv.compareTo(prev.maxv) >= 0) && (!next || held.maxv.compareTo(next.minv) <= 0) && (!best || held.fetchedSize() < best.fetchedSize()) && this.chunkCache.has(held)) {
              best = held;
            }
          }
        }
        out.push(best ?? chunk);
      }
      return out;
    }
    /**
     * Estimates the compressed byte size of the index chunks covering the given
     * regions. Useful for byte budgeting before issuing a `getLines` call to
     * decide whether a region is too large to fetch.
     */
    async bytesForRegions(regions, opts = {}) {
      const all = [];
      for (const { refName, start, end } of regions) {
        const chunks = await this.index.blocksForRange(refName, start, end, opts);
        for (const chunk of chunks) {
          all.push(chunk);
        }
      }
      let bytes = 0;
      for (const chunk of optimizeChunks(all)) {
        bytes += chunk.fetchedSize();
      }
      return bytes;
    }
    /**
     * @param refName name of the reference sequence
     * @param s start of the region (0-based half-open)
     * @param e end of the region (0-based half-open)
     * @param opts callback invoked for each line, or an options object with `lineCallback` and optional `signal`
     */
    async getLines(refName, s, e, opts) {
      const options = typeof opts === "function" ? { lineCallback: opts } : opts;
      const { lineCallback: callback, signal, onProgress } = options;
      const metadata = await this.index.getMetadata(options);
      const start = s ?? 0;
      const end = e ?? metadata.maxRefLength;
      if (start > end) {
        throw new TypeError("invalid start and end coordinates. start must be less than or equal to end");
      }
      if (start === end) {
        return;
      }
      const wanted = await this.index.blocksForRange(refName, start, end, options);
      const chunks = this.withCachedContainers(wanted);
      const isVCF = metadata.format === "VCF";
      const refCol = metadata.columnNumbers.ref || 0;
      const startCol = metadata.columnNumbers.start || 0;
      const isSAM = metadata.format === "SAM";
      const endCol = isVCF ? 8 : isSAM ? 6 : metadata.columnNumbers.end || 0;
      const maxColumn = Math.max(refCol, startCol, endCol);
      const metaCharCode = metadata.metaChar?.charCodeAt(0);
      const coordinateOffset = metadata.coordinateType === "1-based-closed" ? -1 : 0;
      const encoder2 = new TextEncoder();
      const decoder3 = new TextDecoder();
      const regionRefNameBytes = encoder2.encode(refName);
      const tabs = new Int32Array(maxColumn + 1);
      const gaf = metadata.format === "GAF" ? { start, end, pathCol: startCol, metaCharCode, decoder: decoder3, callback } : void 0;
      let totalBytes = 0;
      for (const c of chunks) {
        totalBytes += c.fetchedSize();
      }
      let downloadedBytes = 0;
      onProgress?.(0, totalBytes);
      let readAhead = 1;
      const reads = [];
      const ensureReadsStarted = (count2) => {
        while (reads.length < Math.min(count2, chunks.length)) {
          const c = chunks[reads.length];
          this.requested.set(c.toString(), c);
          const read = this.chunkCache.get(c, signal);
          void read.catch(() => {
          });
          reads.push(read);
        }
      };
      ensureReadsStarted(1);
      for (let ci = 0, cl = chunks.length; ci < cl; ci++) {
        const c = chunks[ci];
        const read = await reads[ci];
        const { cpositions, dpositions } = read;
        downloadedBytes += c.fetchedSize();
        onProgress?.(downloadedBytes, totalBytes);
        const minvDataPosition = c.minv.dataPosition;
        const want = wanted[ci];
        let segments = read.segments;
        let from = 0;
        if (want !== c) {
          from = chunkBufferOffset(cpositions, dpositions, want.minv);
          const to = chunkBufferOffset(cpositions, dpositions, want.maxv) + 1;
          segments = sliceSegments(segments, from, to);
        }
        const endsFile = dataEndsAt(read, want.maxv);
        if (gaf) {
          if (forEachLinePiece(segments, from, endsFile, (buffer, base) => scanGafChunk(buffer, base, cpositions, dpositions, minvDataPosition, gaf))) {
            return;
          }
        } else if (forEachLinePiece(segments, from, endsFile, (buffer, base) => {
          let blockStart = 0;
          let pos = 0;
          while (blockStart < buffer.length) {
            const n = buffer.indexOf(NEWLINE2, blockStart);
            if (n === -1) {
              break;
            }
            const target = blockStart + base + minvDataPosition;
            while (pos < dpositions.length && target >= dpositions[pos]) {
              pos++;
            }
            if (metaCharCode !== void 0 && buffer[blockStart] === metaCharCode) {
              blockStart = n + 1;
              continue;
            }
            tabs[0] = blockStart - 1;
            for (let i = 0; i < maxColumn; i++) {
              const prev = tabs[i];
              const tabPos = prev < n ? buffer.indexOf(TAB, prev + 1) : -1;
              tabs[i + 1] = tabPos === -1 || tabPos >= n ? n : tabPos;
            }
            const refStart = tabs[refCol - 1] + 1;
            const refEnd = tabs[refCol];
            const refLen = refEnd - refStart;
            if (refLen !== regionRefNameBytes.length) {
              blockStart = n + 1;
              continue;
            }
            let isRefMatch = true;
            for (let i = 0; i < refLen; i++) {
              if (buffer[refStart + i] !== regionRefNameBytes[i]) {
                isRefMatch = false;
                break;
              }
            }
            if (!isRefMatch) {
              blockStart = n + 1;
              continue;
            }
            const startCoordinate = Math.max(parseIntFromBytes(buffer, tabs[startCol - 1] + 1, tabs[startCol]) + coordinateOffset, 0);
            if (startCoordinate >= end) {
              return true;
            }
            let endCoordinate;
            if (endCol === 0 || endCol === startCol) {
              endCoordinate = startCoordinate + 1;
            } else if (isVCF) {
              endCoordinate = getVcfEnd(buffer, startCoordinate, tabs[3] + 1, tabs[4], tabs[endCol - 1] + 1, tabs[endCol], tabs[5]);
            } else if (isSAM) {
              endCoordinate = startCoordinate + cigarSpan(buffer, tabs[endCol - 1] + 1, tabs[endCol]);
            } else {
              endCoordinate = parseIntFromBytes(buffer, tabs[endCol - 1] + 1, tabs[endCol]);
            }
            if (endCoordinate > start) {
              const lineEnd = buffer[n - 1] === CARRIAGE_RETURN ? n - 1 : n;
              const line = decoder3.decode(buffer.subarray(blockStart, lineEnd));
              callback(line, calculateFileOffset(cpositions, dpositions, pos, blockStart + base, minvDataPosition), startCoordinate, endCoordinate);
            }
            blockStart = n + 1;
          }
          return false;
        })) {
          return;
        }
        readAhead = Math.min(readAhead * 2, MAX_READ_AHEAD_CHUNKS);
        ensureReadsStarted(ci + 1 + readAhead);
      }
    }
    async getMetadata(opts = {}) {
      return this.index.getMetadata(opts);
    }
    /**
     * The file's leading blocks, decompressed: everything from the start through
     * the end of the block holding the first data line.
     */
    async readHeaderBytes(opts) {
      const { firstDataLine, maxBlockSize } = await this.getMetadata(opts);
      if (!firstDataLine) {
        return unzip(await this.filehandle.readFile(opts));
      } else if (firstDataLine.blockPosition === 0 && firstDataLine.dataPosition === 0) {
        return new Uint8Array(0);
      } else {
        return unzip(await this.filehandle.read(firstDataLine.blockPosition + maxBlockSize, 0, opts));
      }
    }
    /**
     * Both header forms, from one read of the same bytes: the commented block
     * `tabix -H` prints, and the rows `tabix -S N` counted.
     *
     * Memoized, because asking for one and then the other is the normal way to
     * find a header whichever way the file keeps it (see `getHeaderLines`), and
     * that used to fetch and decompress the file's leading blocks twice. Only
     * the parsed results are retained — the decompressed bytes are dropped,
     * which matters for a VCF header that can run to megabytes.
     */
    async parseHeader(opts) {
      const { metaChar, skipLines = 0 } = await this.getMetadata(opts);
      const bytes = await this.readHeaderBytes(opts);
      return {
        header: textDecoder.decode(metaChar ? trimToMetaLines(bytes, metaChar) : bytes),
        skippedLines: skipLines > 0 ? firstLines(bytes, skipLines) : []
      };
    }
    /**
     * Parse the header, or join the parse already running.
     *
     * `parseHeader` threads `opts` into both `getMetadata` and the header read,
     * so memoizing it on the first caller's opts put that caller's signal in
     * charge of a read every later caller joins: when it aborted, they failed
     * with its cancellation, their own signals untouched.
     *
     * The same cache the chunk reads use, and the same rule: the parse runs under
     * a signal of its own and is cancelled only once every caller waiting on it
     * has given up, so one caller's abort is reported to that caller alone and a
     * bystander gets the parse already in flight. There is no retry here because
     * there is nothing to retry — the parse a bystander joined is not cancelled by
     * someone else's abort. A rejection is dropped rather than cached, so a
     * transient failure does not poison the header for the life of the file.
     *
     * The fill is per call rather than on the cache, so the caller that starts the
     * parse has its `onProgress` reach the index download inside `getMetadata`.
     *
     * SYNC: ~/src/gmod/bam-js/src/bamFile.ts getHeader — same shape for the same
     * reason, on the header rather than the index.
     */
    getParsedHeader(opts = {}) {
      return this.headerCache.get("header", opts.signal, (signal) => this.parseHeader({ ...opts, signal }));
    }
    /**
     * The bytes of the commented header. Deliberately not memoized, unlike the
     * string form: this hands back the buffer, and holding one for the lifetime
     * of the file is the caller's decision to make.
     */
    async getHeaderBuffer(opts = {}) {
      const { metaChar } = await this.getMetadata(opts);
      const bytes = await this.readHeaderBytes(opts);
      return metaChar ? trimToMetaLines(bytes, metaChar) : bytes;
    }
    /**
     * The leading lines the index says to skip — `tabix -S N` — which is where a
     * file whose header row is not commented keeps it. Empty when the index
     * records no skipped lines.
     *
     * Deliberately not part of `getHeader`. htslib draws the same distinction:
     * its indexer treats a line as non-data when `lineno <= line_skip` OR it
     * begins with the meta character (tbx.c), while `tabix -H` prints only the
     * leading meta-character lines and never consults line_skip (tabix.c).
     * `getHeader` mirrors `-H`, so a bare header row is absent from it, and
     * callers that need one were left re-reading the file themselves — guessing
     * at a read size, and unable to tell a headerless file from an uncommented
     * one. PLINK `.ld`, bedGraph and BED deflines are all routinely written this
     * way.
     */
    async getSkippedLines(opts = {}) {
      const { skipLines = 0 } = await this.getMetadata(opts);
      if (skipLines <= 0) {
        return [];
      }
      return (await this.getParsedHeader(opts)).skippedLines;
    }
    async getHeader(opts = {}) {
      return (await this.getParsedHeader(opts)).header;
    }
    /**
     * The file's header lines, however that file keeps them: the meta-character
     * block when there is one, and otherwise the rows the index counted. Empty
     * lines are dropped.
     *
     * The two halves answer different questions (see `getSkippedLines`), but
     * "what are this file's header lines" is nearly always the question a caller
     * actually has, and answering it from `getHeader` alone is wrong in a way
     * that doesn't announce itself: a bare header row comes back as the empty
     * string, indistinguishable from a file that has no header, so callers fall
     * back to an assumed column layout and quietly mis-name columns. Deciding it
     * here also means one read of the leading blocks instead of two.
     */
    async getHeaderLines(opts = {}) {
      const { header, skippedLines } = await this.getParsedHeader(opts);
      return (header ? header.split(/\r?\n/) : skippedLines).filter(Boolean);
    }
    async getReferenceSequenceNames(opts = {}) {
      const metadata = await this.getMetadata(opts);
      return metadata.refIdToName;
    }
    /** @param refName reference sequence name */
    async lineCount(refName, opts = {}) {
      return this.index.lineCount(refName, opts);
    }
    /** @internal */
    async readChunk(c, opts = {}) {
      const ret = await this.filehandle.read(c.fetchedSize(), c.minv.blockPosition, opts);
      throwIfAborted(opts.signal);
      const pool = await this.bgzfWorkerPool;
      return unzipChunkSegments(ret, c, pool);
    }
  };

  // tools/geneFiles.ts
  var GENE_TYPE = /(gene|gene_segment|RNA|transcript)$/i;
  function mergedIntervals(intervals) {
    const out = [];
    for (const iv of intervals.toSorted((a, b) => a.start - b.start)) {
      const last = out.at(-1);
      if (last && iv.start <= last.end) {
        last.end = Math.max(last.end, iv.end);
      } else {
        out.push({ ...iv });
      }
    }
    return out;
  }
  function strandOf(s) {
    return s === "+" ? 1 : s === "-" ? -1 : 0;
  }
  function unescape(value) {
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
  var GTF_PAIR = /^\s*([^\s=]+)\s+"([^"]*)"\s*$/;
  function attributes(column) {
    const out = /* @__PURE__ */ new Map();
    for (const pair of column.split(";")) {
      const quoted = GTF_PAIR.exec(pair);
      const eq = pair.indexOf("=");
      if (quoted) {
        out.set(quoted[1], quoted[2]);
      } else if (eq > 0) {
        out.set(pair.slice(0, eq).trim(), unescape(pair.slice(eq + 1).trim()));
      }
    }
    return out;
  }
  function gff3Row(line) {
    const cols = line.split("	");
    const start = Number(cols[3]);
    const end = Number(cols[4]);
    if (cols.length < 9 || !Number.isInteger(start) || !Number.isInteger(end)) {
      return void 0;
    }
    return {
      refName: cols[0],
      type: cols[2],
      start: start - 1,
      end,
      strand: strandOf(cols[6]),
      attrs: attributes(cols[8])
    };
  }
  var headsGene = ({ type, attrs }) => !attrs.has("Parent") && (attrs.has("ID") || !attrs.has("gene_id") ? type !== "exon" && type !== "CDS" : /gene$/i.test(type));
  function genesFromGff3Lines(lines) {
    const rows = [];
    for (const line of lines) {
      if (line.startsWith("##FASTA")) {
        break;
      }
      const row = line.startsWith("#") ? void 0 : gff3Row(line);
      if (row) {
        rows.push(row);
      }
    }
    const parentOf = /* @__PURE__ */ new Map();
    for (const { attrs } of rows) {
      const id = attrs.get("ID");
      const parent = attrs.get("Parent")?.split(",")[0];
      if (id && parent) {
        parentOf.set(id, parent);
      }
    }
    const rootOf = (row) => {
      let id = row.attrs.get("Parent")?.split(",")[0] ?? row.attrs.get("ID");
      if (!id) {
        return row.attrs.get("gene_id");
      }
      const seen = /* @__PURE__ */ new Set();
      while (id && parentOf.has(id) && !seen.has(id)) {
        seen.add(id);
        id = parentOf.get(id);
      }
      return id;
    };
    const groups = /* @__PURE__ */ new Map();
    rows.forEach((row, i) => {
      const root = rootOf(row) ?? `#${i}`;
      const key = `${row.refName}	${root}`;
      const group = groups.get(key) ?? groups.set(key, { rows: [] }).get(key);
      group.rows.push(row);
      if (!group.top && headsGene(row)) {
        group.top = row;
      }
    });
    const genes = [];
    for (const [key, { top, rows: members }] of groups) {
      if (top && !GENE_TYPE.test(top.type)) {
        continue;
      }
      const first = top ?? members[0];
      const start = top?.start ?? members.reduce((least2, r) => Math.min(least2, r.start), Infinity);
      const end = top?.end ?? members.reduce((most2, r) => Math.max(most2, r.end), -Infinity);
      const a = first.attrs;
      const spans = (type) => members.filter((r) => r.type === type).map((r) => ({ start: r.start, end: r.end }));
      const exons = spans("exon");
      const coding = spans("CDS");
      const transcribed = members.some(
        (r) => r !== top && r.type !== "exon" && r.type !== "CDS"
      );
      genes.push({
        name: a.get("Name") ?? a.get("gene_name") ?? a.get("gene") ?? a.get("gene_id") ?? key.split("	")[1],
        refName: first.refName,
        start,
        end,
        strand: first.strand,
        // A range read holds only the rows over its window, so a gene with
        // transcripts but no exon or CDS there is intronic in it. Only a gene
        // with no transcripts, as a bacterium's gene and CDS, is one exon.
        exons: exons.length ? mergedIntervals(exons) : transcribed ? mergedIntervals(coding) : [{ start, end }]
      });
    }
    return genes;
  }
  function mergeOverlappingByName(genes) {
    const out = [];
    const open = /* @__PURE__ */ new Map();
    for (const g of genes.toSorted((a, b) => a.start - b.start)) {
      const key = `${g.refName}	${g.strand}	${g.name}`;
      const last = open.get(key);
      if (last && g.start < last.end) {
        last.end = Math.max(last.end, g.end);
        last.exons = mergedIntervals([...last.exons, ...g.exons]);
      } else {
        const gene = { ...g, exons: mergedIntervals(g.exons) };
        out.push(gene);
        open.set(key, gene);
      }
    }
    return out;
  }
  var BED_HEADER = /^(#|track\s|browser\s)/;
  function genesFromBed(text2) {
    const rows = [];
    for (const line of text2.split("\n")) {
      const cols = line.replace(/\r$/, "").split("	");
      const start = Number(cols[1]);
      const end = Number(cols[2]);
      if (BED_HEADER.test(line) || cols.length < 3 || !Number.isInteger(start) || !(end > start)) {
        continue;
      }
      const refName = cols[0];
      const name2 = cols[3] && cols[3] !== "." ? cols[3] : `${refName}:${start + 1}-${end}`;
      const sizes = cols[10]?.split(",").filter((s) => s !== "").map(Number);
      const starts = cols[11]?.split(",").filter((s) => s !== "").map(Number);
      const blocks = sizes?.length && sizes.length === starts?.length ? sizes.map((size, i) => ({
        start: start + starts[i],
        end: start + starts[i] + size
      })) : [{ start, end }];
      rows.push({
        name: name2,
        refName,
        start,
        end,
        strand: strandOf(cols[5]),
        exons: blocks
      });
    }
    return mergeOverlappingByName(rows);
  }
  function sniffedFormat(text2) {
    const first = text2.split(/\r?\n/, 1e3).find((l) => l.trim() !== "" && !BED_HEADER.test(l));
    const cols = first?.split("	") ?? [];
    return /^\d+$/.test(cols[1] ?? "") && /^\d+$/.test(cols[2] ?? "") ? "bed" : "gff3";
  }
  function genesFromText(text2, format = sniffedFormat(text2)) {
    return format === "bed" ? genesFromBed(text2) : genesFromGff3Lines(text2.split(/\r?\n/));
  }

  // tools/genes.js
  var STRANDS = /* @__PURE__ */ new Map([
    [1, "+"],
    [-1, "-"]
  ]);
  function geneColumns(genes) {
    return {
      name: genes.map((g) => g.name),
      contig: genes.map((g) => g.refName),
      start: genes.map((g) => g.start),
      end: genes.map((g) => g.end),
      strand: genes.map((g) => STRANDS.get(g.strand) ?? "."),
      exon_gene: genes.flatMap((g, i) => g.exons.map(() => i + 1)),
      exon_start: genes.flatMap((g) => g.exons.map((e) => e.start)),
      exon_end: genes.flatMap((g) => g.exons.map((e) => e.end))
    };
  }
  function formatOf(text2) {
    const isBed = text2.split("\n", 1e3).some((line) => /^[^\t]*\t\d+\t\d+(\t|\r?$)/.test(line));
    return isBed ? "bed" : "gff3";
  }
  function genesOf(text2) {
    return geneColumns(genesFromText(text2, formatOf(text2)));
  }
  globalThis.genesFromText = function(text2) {
    return JSON.stringify(genesOf(text2));
  };
  function openFile2(location) {
    return rangeFile("ggtubemap:::fetch_range", "ggtubemap:::fetch_size", location);
  }
  globalThis.genesInRange = async function({ file, index, contigs, start, end }) {
    const tabix = new TabixIndexedFile({
      filehandle: openFile2(file),
      [/\.csi$/i.test(index.replace(/[?#].*$/, "")) ? "csiFilehandle" : "tbiFilehandle"]: openFile2(index)
    });
    const indexed = await tabix.getReferenceSequenceNames();
    const contig = contigs.find((name2) => indexed.includes(name2));
    const lines = [];
    if (contig !== void 0) {
      await tabix.getLines(contig, start, end, {
        lineCallback: (line) => {
          lines.push(line);
        }
      });
    }
    return JSON.stringify({
      found: contig !== void 0,
      indexed: indexed.slice(0, 5),
      genes: genesOf(lines.join("\n"))
    });
  };

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/groupBy.js
  function groupBy(items, key) {
    const groups = /* @__PURE__ */ new Map();
    for (const item of items) {
      const k = key(item);
      const group = groups.get(k);
      if (group === void 0) {
        groups.set(k, [item]);
      } else {
        group.push(item);
      }
    }
    return groups;
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/panSN.js
  var NOT_SAMPLES = /* @__PURE__ */ new Set(["_gbwt_ref", "unknown"]);
  function parsePanSN(name2) {
    const [sample, haplotype, contig] = name2?.split("#") ?? [];
    if (sample === void 0 || sample === "" || NOT_SAMPLES.has(sample) || haplotype === void 0 || !/^\d+$/.test(haplotype) || contig === void 0 || contig === "") {
      return void 0;
    }
    return { sample, haplotype: Number(haplotype), contig };
  }
  var VG_FRAGMENT = /^([^#]*#[^#]*#[^#[]*)#\d+(?:\[\d+-\d+\])?$/;
  var RANGE_SUFFIX = /(?::\d+-\d+|\[\d+-\d+\])$/;
  function walkOrigin(name2) {
    const fragment = VG_FRAGMENT.exec(name2)?.[1];
    return fragment ?? name2.replace(RANGE_SUFFIX, "");
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/haplotypes.js
  var haplotypeKey2 = (track) => {
    const name2 = parsePanSN(track.name);
    return name2 === void 0 ? track : `${name2.sample}#${name2.haplotype}`;
  };
  var haplotypesOf3 = ({ count: count2 }) => Math.max(count2 ?? 1, 1);
  var haplotypesOfSample = (track) => parsePanSN(track.name) === void 0 ? haplotypesOf3(track) : 1;
  var haplotypesIn = (tracks) => sumByHaplotype(tracks, haplotypesOf3);
  function sumByHaplotype(tracks, standsFor) {
    const largest = /* @__PURE__ */ new Map();
    for (const track of tracks) {
      const key = haplotypeKey2(track);
      largest.set(key, Math.max(largest.get(key) ?? 0, standsFor(track)));
    }
    return [...largest.values()].reduce((sum, count2) => sum + count2, 0);
  }
  function laneReference({ tracks, trackForRuler }) {
    const ruler = trackForRuler === void 0 ? void 0 : tracks.find((track) => track.name === trackForRuler);
    return ruler ?? tracks[0];
  }
  function besideReference(tracks, reference) {
    const identical = haplotypesOf3(reference) - 1;
    return [
      ...tracks.filter((track) => track !== reference),
      ...identical > 0 ? [{ ...reference, count: identical }] : []
    ];
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/values.js
  var isNumber = (value) => typeof value === "number" && Number.isFinite(value);
  var shown = (value) => typeof value === "number" || typeof value === "bigint" || value === void 0 ? String(value) : typeof value === "function" || typeof value === "symbol" ? `a ${typeof value}` : JSON.stringify(value);

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/readInputs.js
  var sizesOfNode = ({ name: name2, sequenceLength, boxWidth }) => [
    { owner: `Node ${name2}`, field: "sequenceLength", value: sequenceLength },
    { owner: `Node ${name2}`, field: "boxWidth", value: boxWidth }
  ];
  function sizesOfTrack(track) {
    const owner = `Track ${track.name ?? track.id}`;
    return [
      { owner, field: "count", value: track.count },
      { owner, field: "firstNodeOffset", value: track.firstNodeOffset },
      { owner, field: "finalNodeCoverLength", value: track.finalNodeCoverLength },
      ...(track.sequenceNew ?? []).flatMap(({ nodeName: nodeName4, mismatches }) => mismatches.flatMap(({ pos, length }) => [
        {
          owner,
          field: `a mismatch on node ${nodeName4} at pos`,
          value: pos,
          required: true
        },
        {
          owner,
          field: `a mismatch on node ${nodeName4} of length`,
          value: length
        }
      ]))
    ];
  }
  var BAND_ID_BASE = 1e9;
  var isUnsized = ({ value, required = false }) => value === void 0 ? required : !(isNumber(value) && value >= 0);
  var isFlag = (value) => value === void 0 || typeof value === "boolean";
  function sharing(items, keyOf2) {
    const seen = /* @__PURE__ */ new Map();
    for (const item of items) {
      const key = keyOf2(item);
      const first = seen.get(key);
      if (first !== void 0) {
        return [first, item];
      }
      seen.set(key, item);
    }
    return void 0;
  }
  var namesOf = (tracks) => {
    const names = tracks.flatMap(({ name: name2 }) => name2 === void 0 ? [] : [name2]);
    return names.length === 0 ? "" : `, ${names.join(" and ")}`;
  };
  function unreadInput(nodes, tracks) {
    const unmigrated = tracks.find((track) => "freq" in track);
    const unsized = [
      ...nodes.flatMap(sizesOfNode),
      ...tracks.flatMap(sizesOfTrack)
    ].find(isUnsized);
    const banded = tracks.find((track) => track.id >= BAND_ID_BASE);
    const given = nodes.flatMap((node) => [node]);
    const unsaid = given.find((node) => !isFlag(node.merge));
    const [twice] = sharing(given, (node) => node.name) ?? [];
    const alike = sharing(tracks, (track) => track.id);
    return unmigrated ? `Track ${unmigrated.name ?? unmigrated.id} states freq, which is count since 6.0: the haplotypes a track stands for` : unsized ? `${unsized.owner} states ${unsized.field} ${shown(unsized.value)}, where it takes a number of 0 or more` : banded ? `Track ${banded.name ?? banded.id} states id ${banded.id}, where ids from ${BAND_ID_BASE.toLocaleString("en-US")} up name bands` : unsaid ? `Node ${unsaid.name} states merge ${shown(unsaid.merge)}, where it takes true or false` : twice ? `Two nodes are named ${twice.name}, where every node takes a name of its own` : alike ? `Two tracks or reads state id ${alike[0].id}${namesOf(alike)}, where each takes an id of its own` : void 0;
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/minMax.js
  function minOf(values) {
    let min = Infinity;
    for (const value of values) {
      min = Math.min(min, value);
    }
    return min;
  }
  function maxOf(values) {
    let max = -Infinity;
    for (const value of values) {
      max = Math.max(max, value);
    }
    return max;
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/laneOrder.js
  var ROUNDS = 4;
  var ROUNDING = 1e-9;
  var stepTo = (side) => side === "left" ? -1 : 1;
  function beside(path, at2, side) {
    return path[at2 + (path[at2].isForward ? 1 : -1) * stepTo(side)];
  }
  function joinedLeft(tube) {
    const near3 = beside(tube.track.path, tube.at, "left");
    return near3?.order === tube.segment.order - 1 ? near3 : void 0;
  }
  function joinedRight(tube) {
    const near3 = beside(tube.track.path, tube.at, "right");
    return near3?.order === tube.segment.order + 1 ? near3 : void 0;
  }
  function besideTubes(tracks, columns2, side) {
    const tubes = columns2.flat();
    const step2 = stepTo(side);
    const next = new Int32Array(tubes.length).fill(-1);
    const turns2 = new Int32Array(tubes.length);
    const partner = new Int32Array(tubes.length).fill(-1);
    for (const { path } of tracks) {
      const visits = /* @__PURE__ */ new Map();
      let turned2 = 0;
      const start = side === "left" ? 0 : path.length - 1;
      for (let at2 = start; path[at2] !== void 0; at2 -= step2) {
        const { order, lane } = path[at2];
        const tube = lane;
        turned2 += path[at2 + step2]?.order === order ? 1 : 0;
        const near3 = beside(path, at2, side);
        const visit = visits.get(order + step2);
        if (near3?.order === order + step2) {
          next[tube] = near3.lane;
        } else {
          next[tube] = visit?.tube ?? -1;
          turns2[tube] = visit === void 0 ? 0 : turned2 - visit.turned;
          partner[tube] = near3?.lane ?? -1;
        }
        visits.set(order, { tube, turned: turned2 });
      }
    }
    const turning = columns2.map((column) => column.flatMap(({ segment: { lane } }) => partner[lane] === -1 ? [] : [lane]));
    return { next, turns: turns2, partner, turning };
  }
  var _sums;
  var RunningSums = class {
    constructor(size) {
      __privateAdd(this, _sums);
      __privateSet(this, _sums, new Float64Array(size + 1));
    }
    clear() {
      __privateGet(this, _sums).fill(0);
    }
    add(place2, amount2) {
      for (let i = place2 + 1; i < __privateGet(this, _sums).length; i += i & -i) {
        __privateGet(this, _sums)[i] += amount2;
      }
    }
    // of the places before this one
    before(place2) {
      let sum = 0;
      for (let i = place2; i > 0; i -= i & -i) {
        sum += __privateGet(this, _sums)[i];
      }
      return sum;
    }
  };
  _sums = new WeakMap();
  function orderLanes(state) {
    const blocks = state.columns.flat();
    const inColumn = state.columns.map((column) => column.flatMap((b) => b.tubes));
    const tubes = inColumn.flat();
    tubes.forEach(({ segment }, tube) => {
      segment.lane = tube;
    });
    const sides = {
      left: besideTubes(state.tracks, inColumn, "left"),
      right: besideTubes(state.tracks, inColumn, "right")
    };
    const width = Float64Array.from(tubes, ({ track }) => track.width);
    const blockOf = Int32Array.from(blocks.flatMap((block, i) => block.tubes.map(() => i)));
    const starts = [0];
    for (const column of inColumn) {
      starts.push(starts.at(-1) + column.length);
    }
    const mostLanes = maxOf(inColumn.map((column) => column.length));
    const order = Int32Array.from(tubes, (_, tube) => tube);
    const lane = new Int32Array(tubes.length);
    const stackOf = (column) => order.subarray(starts[column], starts[column + 1]);
    const key = new Int32Array(tubes.length);
    const mean = new Float64Array(blocks.length);
    const nudge = new Int32Array(blocks.length);
    const sum = new Float64Array(blocks.length);
    const weight = new Float64Array(blocks.length);
    const straight = new Uint8Array(blocks.length);
    const meanBlocks = (stack, { turns: turns3, partner }, nest) => {
      const stacked = [];
      for (const tube of stack) {
        const block = blockOf[tube];
        const first = block !== stacked.at(-1);
        const goesOn = !nest || partner[tube] === -1 || turns3[tube] === 0;
        if (first) {
          stacked.push(block);
        }
        if (first || goesOn && straight[block] === 0) {
          sum[block] = 0;
          weight[block] = 0;
          straight[block] = goesOn ? 1 : 0;
        }
        if (goesOn || straight[block] === 0) {
          const by = width[tube] || 1;
          sum[block] += key[tube] * by;
          weight[block] += by;
        }
      }
      for (const block of stacked) {
        mean[block] = Math.round(sum[block] / weight[block] / ROUNDING);
        nudge[block] = 0;
      }
      return stacked;
    };
    const nestTurns = ({ turns: turns3, partner }, turning, mostKey) => {
      turning.filter((tube) => turns3[tube] > 0).map((tube) => {
        const taken = turns3[tube];
        const block = blockOf[tube];
        const inGap = blocks[block].node === null;
        const node = inGap ? blockOf[partner[tube]] : block;
        const edge = key[tube] / ROUNDING >= mean[node] ? 1 : -1;
        return {
          tube,
          node,
          inGap,
          edge,
          outward: edge * (inGap ? -taken : taken),
          nested: taken % 2 === 1 ? -key[tube] : key[tube]
        };
      }).sort((a, b) => a.edge - b.edge || a.outward - b.outward || a.nested - b.nested).forEach(({ tube, node, inGap, edge }, i, { length }) => {
        const place3 = edge === -1 ? i - length : i + 1;
        if (inGap) {
          mean[blockOf[tube]] = mean[node];
          nudge[blockOf[tube]] = place3;
        } else {
          key[tube] = edge === -1 ? place3 : mostKey + place3;
        }
      });
    };
    const counts = new Int32Array(2 * mostLanes + Math.max(mostLanes, state.tracks.length) + 1);
    const sorted = new Int32Array(mostLanes);
    const place2 = new Int32Array(blocks.length);
    const orderColumn = (column, side, nest, lone) => {
      const { next } = sides[side];
      const stack = stackOf(column);
      const turning = nest ? sides[side].turning[column] : [];
      let mostKey = 0;
      for (const tube of stack) {
        const follows = next[tube];
        key[tube] = follows === -1 ? lone[tube] : lane[follows];
        mostKey = Math.max(mostKey, key[tube]);
      }
      const stacked = meanBlocks(stack, sides[side], nest);
      if (turning.length > 0) {
        nestTurns(sides[side], turning, mostKey);
      }
      const size = mostKey + 2 * turning.length + 2;
      counts.fill(0, 0, size);
      for (const tube of stack) {
        counts[key[tube] + turning.length + 1] += 1;
      }
      for (let i = 1; i < size; i += 1) {
        counts[i] += counts[i - 1];
      }
      for (const tube of stack) {
        sorted[counts[key[tube] + turning.length]++] = tube;
      }
      let top = 0;
      for (const block of stacked.sort((a, b) => mean[a] - mean[b] || nudge[a] - nudge[b])) {
        place2[block] = top;
        top += blocks[block].tubes.length;
      }
      for (let i = 0; i < stack.length; i += 1) {
        const tube = sorted[i];
        const at2 = place2[blockOf[tube]]++;
        lane[tube] = at2;
        stack[at2] = tube;
      }
    };
    const widths = new RunningSums(mostLanes);
    const crossedBetween = (column) => {
      const { next, turns: turns3, partner } = sides.left;
      let area = 0;
      let met = 0;
      widths.clear();
      for (const tube of stackOf(column)) {
        const from = next[tube];
        if (from !== -1 && partner[tube] === -1 && turns3[tube] === 0) {
          area += width[tube] * (met - widths.before(lane[from] + 1));
          widths.add(lane[from], width[tube]);
          met += width[tube];
        }
      }
      return area;
    };
    const over = new Float64Array(mostLanes);
    const crossedByTurns = (column, side) => {
      const { next, turns: turns3, partner, turning } = sides[side];
      let area = 0;
      if (turning[column].length > 0) {
        let past = 0;
        let open = 0;
        widths.clear();
        for (const tube of stackOf(column)) {
          const end = partner[tube];
          if (end === -1) {
            past += next[tube] !== -1 && turns3[tube] === 0 ? width[tube] : 0;
          } else if (lane[end] > lane[tube]) {
            over[lane[tube]] = past;
            widths.add(lane[tube], width[tube]);
            open += width[tube];
          } else {
            const top = lane[end];
            widths.add(top, -width[tube]);
            open -= width[tube];
            area += width[tube] * (past - over[top] + open - widths.before(top + 1));
          }
        }
      }
      return area;
    };
    const crossedArea = () => state.columns.reduce((area, _, column) => area + crossedBetween(column) + (crossedByTurns(column, "left") + crossedByTurns(column, "right")) / 2, 0);
    const given = new Map(state.tracks.map((track, i) => [track, i]));
    const input = Int32Array.from(tubes, ({ track }) => given.get(track));
    let best = { order: order.slice(), area: Infinity };
    const sweep = (side, nest, lone = lane) => {
      for (let i = 0; i < inColumn.length; i += 1) {
        const column = side === "left" ? i : inColumn.length - 1 - i;
        orderColumn(column, side, nest, lone);
      }
      const area = crossedArea();
      const better = area < best.area - ROUNDING * (Math.min(best.area, area) + 1);
      if (better) {
        best = { order: order.slice(), area };
      }
      return better;
    };
    const turns2 = [...sides.left.turning, ...sides.right.turning].some((turning) => turning.length > 0);
    for (const nest of turns2 ? [true, false] : [false]) {
      order.set(Int32Array.from(tubes, (_, tube) => tube));
      sweep("left", nest, input);
      for (let round = 0; round < ROUNDS; round += 1) {
        if (best.area <= ROUNDING) {
          break;
        }
        const fromRight = sweep("right", nest);
        const fromLeft = sweep("left", nest);
        if (!fromRight && !fromLeft) {
          break;
        }
      }
    }
    state.columns = state.columns.map((_, column) => {
      const stacked = [];
      best.order.subarray(starts[column], starts[column + 1]).forEach((tube, i) => {
        const { node } = blocks[blockOf[tube]];
        tubes[tube].segment.lane = i;
        if (i > 0 && node !== null && stacked.at(-1).node === node) {
          stacked.at(-1).tubes.push(tubes[tube]);
        } else {
          stacked.push({ node, tubes: [tubes[tube]] });
        }
      });
      return stacked;
    });
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/strand.js
  function isReverse(nodeName4) {
    return nodeName4.startsWith("-");
  }
  function forward(nodeName4) {
    return isReverse(nodeName4) ? nodeName4.substring(1) : nodeName4;
  }
  function reverse(nodeName4) {
    return isReverse(nodeName4) ? nodeName4 : `-${nodeName4}`;
  }
  function flip(nodeName4) {
    return isReverse(nodeName4) ? forward(nodeName4) : reverse(nodeName4);
  }
  function isForwardIndex(n) {
    return n > 0;
  }
  function turnNode(node) {
    node.seq = getReverseComplement(node.seq);
    node.members = node.members.toReversed().map(flip);
    node.switched = node.switched !== true;
  }
  function mirroredMismatch(mm, sequenceLength) {
    const span = mm.type === "insertion" ? 0 : mm.type === "deletion" ? mm.length ?? 0 : mm.seq?.length ?? 0;
    return {
      ...mm,
      pos: sequenceLength - mm.pos - span,
      ...mm.seq !== void 0 && { seq: getReverseComplement(mm.seq) }
    };
  }
  var IUPAC_BASES = "ACGTRYSWKMBDHVNacgtryswkmbdhvn";
  var IUPAC_COMPLEMENTS = "TGCAYRSWMKVHDBNtgcayrswmkvhdbn";
  function getReverseComplement(s) {
    let result = "";
    for (let i = s.length - 1; i >= 0; i -= 1) {
      const at2 = IUPAC_BASES.indexOf(s.charAt(i));
      result += at2 === -1 ? "N" : IUPAC_COMPLEMENTS.charAt(at2);
    }
    return result;
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/lanes.js
  function basicPath(state, track) {
    const path = [];
    const pass = (order, isForward) => {
      path.push({ order, isForward, node: null });
    };
    const visit = (order, isForward, node) => {
      path.push({ order, isForward, node });
    };
    let currentNodeIndex = Math.abs(track.indexSequence[0]);
    let currentNodeIsForward = isForwardIndex(track.indexSequence[0]);
    let currentNode = state.nodes[currentNodeIndex];
    visit(currentNode.order, currentNodeIsForward, currentNodeIndex);
    for (let i = 1; i < track.sequence.length; i += 1) {
      const previousNode = currentNode;
      const previousNodeIsForward = currentNodeIsForward;
      currentNodeIndex = Math.abs(track.indexSequence[i]);
      currentNodeIsForward = isForwardIndex(track.indexSequence[i]);
      currentNode = state.nodes[currentNodeIndex];
      const { order } = currentNode;
      if (order > previousNode.order) {
        if (!previousNodeIsForward) {
          pass(previousNode.order, true);
        }
        for (let j = previousNode.order + 1; j < order; j += 1) {
          pass(j, true);
        }
        if (!currentNodeIsForward) {
          pass(order, true);
        }
      } else if (order < previousNode.order) {
        if (previousNodeIsForward) {
          pass(previousNode.order, false);
        }
        for (let j = previousNode.order - 1; j > order; j -= 1) {
          pass(j, false);
        }
        if (currentNodeIsForward) {
          pass(order, false);
        }
      } else if (currentNodeIsForward === previousNodeIsForward) {
        pass(order, !currentNodeIsForward);
      }
      visit(order, currentNodeIsForward, currentNodeIndex);
    }
    return path;
  }
  function spaceBetween({ nodeGap, tubeGap }, above, below) {
    if (below.node !== null) {
      return above.node === null ? tubeGap : nodeGap;
    }
    const turns2 = above.tubes.at(-1).track === below.tubes[0].track;
    return (above.node === null ? 0 : tubeGap) + (turns2 ? 10 : 0);
  }
  var PASSING = 2;
  function cheapestShift(pulls, reference = Infinity) {
    const total = pulls.reduce((sum, { weight }) => sum + weight, 0);
    const rounding = total * 1e-9;
    let below = 0;
    let least2;
    let most2 = pulls.at(-1)?.by;
    for (const { by, weight } of pulls) {
      below += weight;
      if (least2 === void 0 && 2 * below >= total - rounding) {
        least2 = by;
      }
      if (2 * below > total + rounding) {
        most2 = by;
        break;
      }
    }
    return least2 === void 0 || most2 === void 0 ? void 0 : Math.min(Math.max(reference, least2), most2);
  }
  function poolOf(blocks, pulls, reference) {
    const sorted = pulls.toSorted((a, b) => a.by - b.by);
    return {
      blocks,
      pulls: sorted,
      reference,
      shift: cheapestShift(sorted, reference)
    };
  }
  function placeColumn(state, column, reference, beside2) {
    let y = 20;
    const pools = [];
    column.forEach((block, i) => {
      if (i > 0) {
        y += spaceBetween(state.config.spacing, column[i - 1], block);
      }
      const top = y;
      const pulls = [];
      let referencePull;
      for (const tube of block.tubes) {
        const { track, segment } = tube;
        segment.y = y;
        for (const joinedTo of beside2) {
          const joined = joinedTo(tube);
          if (joined !== void 0) {
            const by = joined.y - y;
            const passing = beside2.length > 1 && segment.node === null && joined.node === null;
            pulls.push({ by, weight: track.width * (passing ? PASSING : 1) });
            if (track === reference) {
              referencePull ?? (referencePull = by);
            }
          }
        }
        y += track.width;
      }
      if (block.node !== null) {
        const node = state.nodes[block.node];
        node.y = top;
        node.contentHeight = y - top;
      }
      let pool = poolOf([block], pulls, referencePull);
      for (let above = pools.at(-1); above !== void 0 && (above.shift === void 0 || pool.shift === void 0 || above.shift > pool.shift); above = pools.at(-1)) {
        pools.pop();
        pool = poolOf(above.blocks.concat(pool.blocks), above.pulls.concat(pool.pulls), above.reference ?? pool.reference);
      }
      pools.push(pool);
    });
    for (const { blocks, shift = 0 } of pools) {
      for (const { node, tubes } of blocks) {
        if (node !== null) {
          state.nodes[node].y += shift;
        }
        for (const { segment } of tubes) {
          segment.y += shift;
        }
      }
    }
  }
  function generateLaneAssignment(state) {
    state.columns = Array.from({ length: state.maxOrder + 1 }, () => []);
    const byNode = /* @__PURE__ */ new Map();
    for (const track of state.tracks) {
      track.path = basicPath(state, track);
      track.path.forEach((segment, at2) => {
        const { node, order } = segment;
        const tube = { track, segment, at: at2 };
        const block = node === null ? void 0 : byNode.get(node);
        if (block !== void 0) {
          block.tubes.push(tube);
        } else {
          const opened = { node, tubes: [tube] };
          state.columns[order].push(opened);
          if (node !== null) {
            byNode.set(node, opened);
          }
        }
      });
    }
    orderLanes(state);
    for (const column of state.columns) {
      placeColumn(state, column, state.tracks[0], [joinedLeft]);
    }
    for (const columns2 of [state.columns.toReversed(), state.columns]) {
      for (const column of columns2) {
        placeColumn(state, column, state.tracks[0], [joinedLeft, joinedRight]);
      }
    }
  }
  function budgeBelow(state, node, adjustBy) {
    const { order, y } = node;
    for (const { node: index, tubes } of state.columns[order] ?? []) {
      const other = index === null ? void 0 : state.nodes[index];
      if (other !== void 0 && other !== node && other.y > y) {
        other.y += adjustBy;
        for (const { segment } of tubes) {
          segment.y += adjustBy;
        }
      } else if (other === void 0) {
        for (const { segment } of tubes) {
          if (segment.y >= y) {
            segment.y += adjustBy;
          }
        }
      }
    }
    for (const index of state.nodesPerOrder[order]) {
      const other = state.nodes[index];
      if (other !== node && other.y > y) {
        other.y += adjustBy;
      }
    }
  }
  var NARROW_WIDTH = 4;
  function logTubeWidth(track, invalid) {
    return track.count !== void 0 ? Math.round((Math.log(Math.max(track.count, 1)) + 1) * NARROW_WIDTH) : invalid;
  }
  function calculateTrackWidth(state, topologyTracks, bandedReference) {
    const sizing = state.config.tubeWidth;
    if (sizing.by === "log") {
      const placeholders = topologyTracks.every((track) => logTubeWidth(track, sizing.invalid) === NARROW_WIDTH);
      for (const track of state.tracks) {
        track.width = track === bandedReference || placeholders && track.count !== void 0 ? sizing.invalid : logTubeWidth(track, sizing.invalid);
      }
    } else {
      for (const track of state.tracks) {
        const haplotypes = track === bandedReference ? 1 : Math.max(1, Math.round(track.count ?? 1));
        track.width = sizing.by === "value" ? sizing.px : haplotypes * sizing.pxPerHaplotype;
      }
    }
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/passingLanes.js
  function compareRanks(a, b) {
    const differ = a.findIndex((value, i) => value !== b[i]);
    return differ === -1 || differ >= b.length ? a.length - b.length : a[differ] - b[differ];
  }
  function laneRank(read, laneIndex) {
    const step2 = read.path[laneIndex].isForward ? -1 : 1;
    let end = laneIndex;
    while (read.path[end].node === null) {
      end += step2;
    }
    const { order, y } = read.path[end];
    const turns2 = read.path[end - step2].order === order;
    return [-order, turns2 ? 1 : 0, turns2 ? -y : y];
  }
  function runsOf3(read) {
    const runs = [];
    let segments = [];
    read.path.forEach((segment, i) => {
      if (segment.node === null) {
        segments.push(segment);
      } else if (segments.length > 0) {
        const ends = [segments[0].order, segments.at(-1).order];
        runs.push({
          read,
          segments,
          first: Math.min(ends[0], ends[1]),
          last: Math.max(ends[0], ends[1]),
          rank: laneRank(read, i - 1)
        });
        segments = [];
      }
    });
    return runs;
  }
  function take(column, { top, bottom }) {
    const from = column.findIndex((taken) => taken.bottom >= top);
    const start = from === -1 ? column.length : from;
    let end = start;
    let joined = { top, bottom };
    while (end < column.length && column[end].top <= bottom) {
      joined = {
        top: Math.min(joined.top, column[end].top),
        bottom: Math.max(joined.bottom, column[end].bottom)
      };
      end += 1;
    }
    column.splice(start, end - start, joined);
  }
  function placePassingLanes(reads, bottoms) {
    const runs = reads.flatMap(runsOf3);
    runs.sort((a, b) => a.read.sourceTrackID - b.read.sourceTrackID || compareRanks(a.rank, b.rank));
    const columns2 = bottoms.map((bottom) => [{ top: -Infinity, bottom }]);
    let inside = bottoms.map(() => /* @__PURE__ */ new Map());
    let source;
    for (const { read, segments, first, last } of runs) {
      if (read.sourceTrackID !== source) {
        source = read.sourceTrackID;
        inside = bottoms.map(() => /* @__PURE__ */ new Map());
        columns2.forEach((column, i) => {
          columns2[i] = [{ top: -Infinity, bottom: column.at(-1).bottom }];
        });
      }
      let y = -Infinity;
      for (let order = first; order <= last; order += 1) {
        y = Math.max(y, columns2[order][0].bottom);
        for (const [end, bottom] of inside[order]) {
          y = end <= last || order === first ? Math.max(y, bottom) : y;
        }
      }
      for (let order = first; order <= last; order += 1) {
        const blocking = columns2[order].find((taken) => taken.top < y + read.width && taken.bottom > y);
        if (blocking !== void 0) {
          y = blocking.bottom;
          order = first - 1;
        }
      }
      for (const segment of segments) {
        segment.y = y;
        take(columns2[segment.order], { top: y, bottom: y + read.width });
      }
      inside[first].set(last, y + read.width);
    }
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/skipsOver.js
  var endsOf = ({ path }) => [path[0], path.at(-1)];
  function skipsAlongReference({ tracks, reads, nodes }) {
    const onReference = new Set(tracks.length === 1 ? tracks[0].path.map(({ node }) => node) : []);
    const tops = /* @__PURE__ */ new Map();
    const placed2 = [
      ...nodes.filter(({ order }) => order >= 0),
      ...tracks.flatMap(({ path }) => path)
    ];
    for (const { order, y } of placed2) {
      tops.set(order, Math.min(tops.get(order) ?? Infinity, y));
    }
    const isTop = ({ node, order }) => onReference.has(node) && nodes[node].y <= tops.get(order);
    return reads.filter((read) => {
      const [first, last] = endsOf(read);
      const passed = read.path.slice(1, -1);
      return passed.length > 0 && passed.every(({ node }) => node === null) && read.path.every(({ isForward }) => isForward) && isTop(first) && isTop(last) && (read.firstNodeOffset ?? 0) >= nodes[first.node].sequenceLength && (read.finalNodeCoverLength ?? 0) === 0;
    });
  }
  function placeSkipsOver(state, skips) {
    const raised = /* @__PURE__ */ new Map();
    for (const [end, other] of [
      [0, 1],
      [1, 0]
    ]) {
      const tops2 = /* @__PURE__ */ new Map();
      const reach = (read) => Math.abs(endsOf(read)[other].order - endsOf(read)[end].order);
      for (const read of skips.toSorted((a, b) => compareRanks([a.sourceTrackID, reach(a)], [b.sourceTrackID, reach(b)]))) {
        const segment = endsOf(read)[end];
        const node = segment.node;
        segment.y = tops2.get(node) ?? -state.nodes[node].y;
        const top = segment.y + read.width;
        tops2.set(node, top);
        raised.set(node, Math.max(raised.get(node) ?? top, top));
      }
    }
    for (const [index, top] of raised) {
      const node = state.nodes[index];
      node.contentHeight += node.y + top;
      node.y = -top;
    }
    const tops = new Array(state.maxOrder + 1).fill(-Infinity);
    const cover = (order, top) => {
      tops[order] = Math.max(tops[order], top);
    };
    state.nodes.forEach(({ order, y }) => {
      if (order >= 0) {
        cover(order, state.config.spacing.passingGap - y);
      }
    });
    for (const { order, y } of state.tracks.flatMap(({ path }) => path)) {
      cover(order, -y);
    }
    placePassingLanes(skips, tops);
    for (const { path, width } of skips) {
      for (const segment of path) {
        segment.y = -segment.y - width;
      }
    }
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/state.js
  function emptyTrackShapes() {
    return {
      rectangles: [],
      curves: [],
      turns: []
    };
  }
  function emptyState(config) {
    return {
      config,
      nodes: [],
      tracks: [],
      reads: [],
      nodeMap: /* @__PURE__ */ new Map(),
      nodesPerOrder: [],
      nodeOrders: [],
      columns: [],
      turns: { offsets: /* @__PURE__ */ new Map(), left: [], right: [] },
      maxOrder: -1,
      shapes: emptyTrackShapes(),
      trackForRuler: void 0,
      bandMeta: /* @__PURE__ */ new Map()
    };
  }
  function generateTrackIndexSequences(state, tracksOrReads) {
    const signedIndexOf = /* @__PURE__ */ new Map();
    tracksOrReads.forEach((track) => {
      track.indexSequence = track.sequence.map((nodeName4) => {
        let signed = signedIndexOf.get(nodeName4);
        if (signed === void 0) {
          const index = state.nodeMap.get(forward(nodeName4));
          if (index === void 0) {
            throw new Error(`Track ${track.name ?? track.id} visits unknown node ${nodeName4}`);
          }
          signed = isReverse(nodeName4) ? -index : index;
          signedIndexOf.set(nodeName4, signed);
        }
        return signed;
      });
    });
  }
  function nodeByName(state, nodeName4) {
    const index = state.nodeMap.get(forward(nodeName4));
    const node = index === void 0 ? void 0 : state.nodes[index];
    if (node === void 0) {
      throw new Error(`Unknown node ${nodeName4}`);
    }
    return node;
  }
  function generateNodeMap(state) {
    const nodeMap = /* @__PURE__ */ new Map();
    state.nodes.forEach((node, index) => {
      nodeMap.set(node.name, index);
    });
    return nodeMap;
  }
  function compareNodesByOrder(a, b) {
    if (a.order !== b.order) {
      return a.order - b.order;
    }
    if (a.y !== void 0 && b.y !== void 0) {
      return a.y - b.y;
    }
    return 0;
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/readLanes.js
  function generateReadOnlyNodeAttributes(state) {
    state.nodesPerOrder = Array.from({ length: state.maxOrder + 1 }, () => []);
    const orderY = /* @__PURE__ */ new Map();
    state.nodes.forEach((node) => {
      if (node.y !== void 0) {
        setMapToMax(orderY, node.order, node.y + node.contentHeight);
      }
    });
    state.tracks.forEach((track) => {
      track.path.forEach((step2) => {
        setMapToMax(orderY, step2.order, (step2.y ?? 0) + track.width);
      });
    });
    state.nodes.forEach((node, i) => {
      if (node.order >= 0 && node.y === void 0) {
        node.y = (orderY.get(node.order) ?? 0) + state.config.spacing.nodeGap;
        node.contentHeight = 0;
        orderY.set(node.order, node.y);
        state.nodesPerOrder[node.order].push(i);
      }
    });
  }
  function setMapToMax(map, key, value) {
    const existing = map.get(key);
    if (existing === void 0) {
      map.set(key, value);
    } else {
      map.set(key, Math.max(existing, value));
    }
  }
  var READ_WIDTH = 7;
  function assignReadsToNodes(state) {
    state.nodes.forEach((node) => {
      node.incomingReads = [];
      node.outgoingReads = [];
      node.internalReads = [];
    });
    state.reads.forEach((read, idx) => {
      if (read.width === void 0 || read.width === 0) {
        read.width = READ_WIDTH;
      }
      read.path.forEach((segment, pathIdx) => {
        if (segment.node === null) {
          return;
        }
        const node = state.nodes[segment.node];
        if (read.path.length === 1) {
          node.internalReads.push(idx);
        } else if (pathIdx === 0) {
          node.outgoingReads.push([idx, pathIdx]);
        } else {
          node.incomingReads.push([idx, pathIdx]);
        }
      });
    });
  }
  function placeReads(state) {
    state.reads.forEach((read) => {
      read.path = basicPath(state, read);
    });
    assignReadsToNodes(state);
    const sortedNodes = state.nodes.filter((node) => node.order >= 0);
    sortedNodes.sort(compareNodesByOrder);
    const over = new Set(skipsAlongReference(state));
    const sets = /* @__PURE__ */ new Map();
    for (let i = 0; i < state.reads.length; i++) {
      const read = state.reads[i];
      if (over.has(read)) {
        continue;
      }
      const layer = read.haplotypeShare === void 0 ? 1 : 0;
      const source = read.sourceTrackID;
      const key = `${layer}:${source}`;
      const set = sets.get(key);
      if (set === void 0) {
        sets.set(key, { layer, source, reads: /* @__PURE__ */ new Set([i]) });
      } else {
        set.reads.add(i);
      }
    }
    const orderedSets = [...sets.values()].sort((a, b) => a.layer - b.layer || a.source - b.source);
    const topMargin = orderedSets.length > 1 ? READ_WIDTH : 0;
    sortedNodes.forEach((node) => {
      for (const { reads } of orderedSets) {
        placeReadSet(state, reads, node, topMargin);
      }
    });
    placePassingLanes(state.reads.filter((read) => !over.has(read)), calculateBottomY(state));
    placeSkipsOver(state, [...over]);
  }
  function leftRank(read, pathIndex) {
    const segment = read.path[pathIndex];
    const leftIndex = segment.isForward ? pathIndex - 1 : pathIndex + 1;
    const left = read.path[leftIndex];
    return left === void 0 || left.order !== segment.order - 1 ? void 0 : left.node === null ? [1, ...laneRank(read, leftIndex)] : [0, left.y];
  }
  function compareLeftRanks(a, b) {
    return a === void 0 || b === void 0 ? (a === void 0 ? 1 : 0) - (b === void 0 ? 1 : 0) : compareRanks(a, b);
  }
  var ROUNDING2 = 1e-6;
  function placeReadSet(state, toPlace, node, topMargin) {
    const ranked = (entries) => entries.filter(([readID]) => toPlace.has(readID)).map((entry2) => ({
      entry: entry2,
      left: leftRank(state.reads[entry2[0]], entry2[1])
    }));
    const starting = groupBy(ranked(node.outgoingReads), ({ left }) => left === void 0 ? "right" : "left");
    const stacked = [
      ...ranked(node.incomingReads),
      ...starting.get("left") ?? []
    ];
    const outgoingReads = (starting.get("right") ?? []).map(({ entry: entry2 }) => entry2);
    const internalReads = node.internalReads.filter((readID) => toPlace.has(readID));
    if (stacked.length === 0 && outgoingReads.length === 0 && internalReads.length === 0) {
      topMargin = 0;
    }
    const startY = node.y + node.contentHeight + topMargin * 2;
    const incomingKeys = stacked.map(({ entry: entry2, left }) => {
      const [readID, pathIdx] = entry2;
      const path = state.reads[readID].path;
      let decisionStep = pathIdx + 1;
      let foundY;
      for (let k = 1; k <= pathIdx; k++) {
        const y = path[pathIdx - k]?.y;
        if (y !== void 0) {
          decisionStep = k;
          foundY = y;
          break;
        }
      }
      return { entry: entry2, left, decisionStep, y: foundY };
    });
    incomingKeys.sort((a, b) => compareLeftRanks(a.left, b.left) || compareIncomingReadKeys(a, b));
    let currentY = startY;
    const incoming = incomingKeys.map(({ entry: [readID, pathIdx] }) => {
      const read = state.reads[readID];
      const segment = read.path[pathIdx];
      const top = currentY;
      segment.y = top;
      currentY += read.width;
      return {
        segment,
        span: forwardStrandSpan(read, pathIdx, node),
        top,
        bottom: currentY
      };
    });
    let next = 0;
    let pushed = 0;
    const incomingAt = /* @__PURE__ */ new Map();
    const settle2 = (until) => {
      while (next < incoming.length && !until(incoming[next])) {
        const { segment, span, top } = incoming[next];
        segment.y = top + pushed;
        incomingAt.set(segment.y, span);
        next += 1;
      }
    };
    outgoingReads.sort((a, b) => compareReadOutgoingSegmentsByGoingTo(state, a, b));
    const outgoingAt = /* @__PURE__ */ new Map();
    currentY = startY;
    outgoingReads.forEach(([readID, pathIdx]) => {
      const read = state.reads[readID];
      const span = forwardStrandSpan(read, pathIdx, node);
      settle2(({ bottom }) => bottom + pushed > currentY + ROUNDING2);
      for (let i = next; i < incoming.length && incoming[i].top + pushed < currentY + read.width - ROUNDING2; i += 1) {
        const row = incoming[i];
        if (basesBetween(row.span, span) < 1) {
          if (row.top + pushed < currentY - ROUNDING2) {
            currentY = row.bottom + pushed;
          } else {
            settle2((other) => other === row);
            pushed = currentY + read.width - row.top;
          }
        }
      }
      read.path[pathIdx].y = currentY;
      outgoingAt.set(currentY, span);
      currentY += read.width;
    });
    settle2(() => false);
    let maxY = Math.max(currentY, (incoming.at(-1)?.bottom ?? startY) + pushed);
    internalReads.sort((a, b) => compareInternalReads(state, a, b));
    const internalAt = /* @__PURE__ */ new Map();
    internalReads.forEach((readIdx) => {
      const read = state.reads[readIdx];
      const span = forwardStrandSpan(read, 0, node);
      const fits = (y) => [incomingAt.get(y), outgoingAt.get(y), internalAt.get(y)].every((other) => other === void 0 || span.start - other.end >= 2 || other.start - span.end >= 3);
      currentY = startY;
      while (!fits(currentY)) {
        currentY += read.width;
      }
      read.path[0].y = currentY;
      internalAt.set(currentY, span);
      maxY = Math.max(maxY, currentY + read.width);
    });
    const heightIncrease = maxY - node.y - node.contentHeight;
    node.contentHeight += heightIncrease;
    budgeBelow(state, node, heightIncrease);
  }
  function compareIncomingReadKeys(a, b) {
    if (a.decisionStep !== b.decisionStep) {
      return a.decisionStep - b.decisionStep;
    }
    if (a.y === void 0 || b.y === void 0) {
      return (a.y === void 0 ? 0 : 1) - (b.y === void 0 ? 0 : 1);
    }
    return a.y - b.y;
  }
  function forwardStrandSpan(read, pathIndex, node) {
    const from = pathIndex === 0 ? read.firstNodeOffset ?? 0 : 0;
    const to = pathIndex === read.path.length - 1 ? read.finalNodeCoverLength ?? 0 : node.sequenceLength;
    return read.path[pathIndex].isForward ? { start: from, end: to } : { start: node.sequenceLength - to, end: node.sequenceLength - from };
  }
  function basesBetween(a, b) {
    return Math.max(b.start - a.end, a.start - b.end);
  }
  function compareReadOutgoingSegmentsByGoingTo(state, [readIndexA, pathIndexA], [readIndexB, pathIndexB]) {
    const readA = state.reads[readIndexA];
    const readB = state.reads[readIndexB];
    const lastYA = readA.path.findLast((seg) => seg.y !== void 0)?.y;
    const lastYB = readB.path.findLast((seg) => seg.y !== void 0)?.y;
    if (lastYA !== void 0 && lastYB !== void 0) {
      return lastYA - lastYB;
    }
    const nodeAt = (read, i) => {
      const node = read.path[i]?.node;
      return node === null || node === void 0 ? null : state.nodes[node] ?? null;
    };
    const nextVisit = (read, i) => {
      let next = i + 1;
      while (read.path[next]?.node === null) {
        next += 1;
      }
      return next;
    };
    let nodeA = nodeAt(readA, pathIndexA);
    let nodeB = nodeAt(readB, pathIndexB);
    while (nodeA !== null && nodeA === nodeB) {
      pathIndexA = nextVisit(readA, pathIndexA);
      pathIndexB = nextVisit(readB, pathIndexB);
      nodeA = nodeAt(readA, pathIndexA);
      nodeB = nodeAt(readB, pathIndexB);
    }
    if (nodeA !== null && nodeB !== null) {
      return compareNodesByOrder(nodeA, nodeB);
    }
    if (nodeA !== null || nodeB !== null) {
      return nodeA === null ? -1 : 1;
    }
    return (readA.firstNodeOffset ?? 0) - (readB.firstNodeOffset ?? 0) || (readA.finalNodeCoverLength ?? 0) - (readB.finalNodeCoverLength ?? 0);
  }
  function compareInternalReads(state, idxA, idxB) {
    const a = state.reads[idxA];
    const b = state.reads[idxB];
    return (a.firstNodeOffset ?? 0) - (b.firstNodeOffset ?? 0) || (a.finalNodeCoverLength ?? 0) - (b.finalNodeCoverLength ?? 0);
  }
  function calculateBottomY(state) {
    const bottomY = new Array(state.maxOrder + 1).fill(0);
    state.nodes.forEach((node) => {
      if (node.y !== void 0) {
        bottomY[node.order] = Math.max(bottomY[node.order], node.y + node.contentHeight + state.config.spacing.passingGap);
      }
    });
    state.tracks.forEach((track) => {
      track.path.forEach((element) => {
        bottomY[element.order] = Math.max(bottomY[element.order], (element.y ?? 0) + track.width);
      });
    });
    return bottomY;
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/bands.js
  function buildBands(state, source, unit, { firstId, busiestElsewhere = 0, standsFor = haplotypesOf3 }) {
    const edges = /* @__PURE__ */ new Map();
    const span = state.nodes.length;
    const edgeKey2 = (s, d) => (s + span) * (2 * span + 1) + d + span;
    const unstrand = state.config.unstrand;
    const crossed = /* @__PURE__ */ new Map();
    for (const item of source) {
      const seq = item.indexSequence;
      const across = [];
      crossed.set(item, across);
      for (let i2 = 0; i2 < seq.length - 1; i2 += 1) {
        const sSigned = seq[i2];
        const dSigned = seq[i2 + 1];
        const srcNode = state.nodes[Math.abs(sSigned)];
        const dstNode = state.nodes[Math.abs(dSigned)];
        const key = unstrand ? Math.min(edgeKey2(sSigned, dSigned), edgeKey2(-dSigned, -sSigned)) : edgeKey2(sSigned, dSigned);
        let edge = edges.get(key);
        if (edge === void 0) {
          edge = {
            sSigned,
            dSigned,
            sName: sSigned < 0 ? `-${srcNode.name}` : srcNode.name,
            dName: dSigned < 0 ? `-${dstNode.name}` : dstNode.name,
            count: 0,
            crossings: 0,
            flow: 0,
            sourceTrackID: item.sourceTrackID,
            holder: void 0,
            held: 0
          };
          edges.set(key, edge);
        }
        edge.crossings += standsFor(item);
        edge.flow += haplotypesOf3(item);
        across.push(edge);
      }
    }
    const holders = unit === "haplotype" ? [...groupBy(source, haplotypeKey2).values()] : source.map((read) => [read]);
    let total = 0;
    for (const holder of holders) {
      total += sumByHaplotype(holder, standsFor);
      for (const item of holder) {
        const weight = standsFor(item);
        for (const edge of crossed.get(item)) {
          const held = edge.holder === holder ? edge.held : 0;
          if (weight > held) {
            edge.count += weight - held;
            edge.holder = holder;
            edge.held = weight;
          }
        }
      }
    }
    let maxEdgeCount = busiestElsewhere;
    for (const edge of edges.values()) {
      maxEdgeCount = Math.max(maxEdgeCount, edge.flow);
    }
    const BAND_MIN_WIDTH = READ_WIDTH;
    const BAND_MAX_WIDTH = 60;
    const widthForCount = (c) => {
      if (maxEdgeCount <= 1) {
        return BAND_MIN_WIDTH;
      }
      return BAND_MIN_WIDTH + (BAND_MAX_WIDTH - BAND_MIN_WIDTH) * Math.sqrt(c / maxEdgeCount);
    };
    const synthetic = [];
    let i = 0;
    for (const edge of edges.values()) {
      const id = firstId + i;
      const share = unit === "haplotype" ? { count: edge.count, total } : void 0;
      const shareText = share === void 0 ? "" : ` (${formatShare(share)})`;
      const crossingsText = edge.crossings === edge.count ? "" : `, ${edge.crossings.toLocaleString("en-US")} crossings`;
      const label = `${edge.count.toLocaleString("en-US")} ${unit}${edge.count === 1 ? "" : "s"}${shareText}${crossingsText}: Node ${edge.sName} \u2192 Node ${edge.dName}`;
      state.bandMeta.set(id, { count: edge.count, label });
      const srcLen = state.nodes[Math.abs(edge.sSigned)].sequenceLength;
      synthetic.push({
        id,
        sourceTrackID: edge.sourceTrackID,
        type: "read",
        // Human-readable so the name surfaces sensibly in any UI that uses it
        // (right-click → add to group, etc.) — and so trackTooltipText fallback
        // shows something meaningful.
        name: label,
        sequence: [edge.sName, edge.dName],
        indexSequence: [],
        path: [],
        // assignReadsToNodes keeps a width already set
        width: widthForCount(edge.flow),
        firstNodeOffset: srcLen,
        finalNodeCoverLength: 0,
        sequenceNew: [
          { nodeName: edge.sName, mismatches: [] },
          { nodeName: edge.dName, mismatches: [] }
        ],
        mapping_quality: 0,
        is_secondary: false,
        sample_name: null,
        read_group: null,
        score: edge.count,
        haplotypeShare: share
      });
      i += 1;
    }
    return { bands: synthetic, total, busiest: maxEdgeCount };
  }
  function bandHaplotypes(state, ref, { firstId, busiestElsewhere, everyHaplotype }) {
    const altHaplotypes = everyHaplotype ? besideReference(state.tracks, ref) : state.tracks.filter((track) => track !== ref);
    if (altHaplotypes.length === 0) {
      return void 0;
    }
    const banding = buildBands(state, altHaplotypes, "haplotype", {
      firstId,
      busiestElsewhere,
      standsFor: everyHaplotype ? haplotypesOf3 : haplotypesOfSample
    });
    return banding.bands.length > 0 ? banding : void 0;
  }
  function formatShare({ count: count2, total }) {
    const share = count2 / total;
    if (share < 0.01) {
      return "<1%";
    }
    if (share > 0.99 && count2 < total) {
      return ">99%";
    }
    return `${Math.round(share * 100)}%`;
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/spacing.js
  var NODE_PAD = 5;
  var LETTERED_NODE_PAD = 9;
  var COLUMN_GAP = 28;
  var WIDE_COLUMN_GAP = 40;
  var TURN_ROOM = 12;
  function spacingAround(nodePad) {
    const columnGap = COLUMN_GAP + 2 * (nodePad - NODE_PAD);
    return {
      nodePad,
      nodeGap: 2 * nodePad + 4,
      tubeGap: nodePad + 4,
      passingGap: 2 * nodePad,
      columnGap,
      wideRoom: WIDE_COLUMN_GAP - columnGap,
      endStub: columnGap / 2 - 2
    };
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/config.js
  var DEFAULT_CHAR_WIDTH = 8.401;
  var TUBE_WIDTH = 15;
  var LINEAR_BASES_PER_CHARACTER = 100;
  var scaleTypeOf = ({ field, scale }) => scale?.type ?? (field === void 0 ? "log" : "linear");
  function nodeSizing(width, charWidth) {
    const type = scaleTypeOf(width);
    const { domain: domain2, range: range2 } = width.scale ?? {};
    return width.value !== void 0 ? { by: "value", px: width.value } : type === "linear" ? {
      by: "linear",
      basesPerPixel: (domain2?.[1] ?? LINEAR_BASES_PER_CHARACTER) / (range2?.[1] ?? DEFAULT_CHAR_WIDTH)
    } : type === "identity" ? { by: "character", charWidth } : { by: "log" };
  }
  function tubeSizing(width) {
    const { domain: domain2, range: range2, invalid } = width.scale ?? {};
    return width.value !== void 0 ? { by: "value", px: width.value } : scaleTypeOf(width) === "linear" ? {
      by: "linear",
      pxPerHaplotype: (range2?.[1] ?? TUBE_WIDTH) / (domain2?.[1] ?? 1)
    } : { by: "log", invalid: invalid ?? TUBE_WIDTH };
  }
  function configFrom(spec2, host2) {
    const steps2 = spec2.transform ?? [];
    const node = spec2.nodes?.encoding?.width ?? {};
    const tube = spec2.tubes?.encoding?.strokeWidth ?? {};
    const nodeWidth2 = nodeSizing(node, host2.charWidth ?? DEFAULT_CHAR_WIDTH);
    return {
      merge: steps2.some((step2) => step2.type === "merge"),
      unstrand: steps2.some((step2) => step2.type === "unstrand"),
      showReads: spec2.reads?.show ?? true,
      stats: {
        tubes: spec2.tubes?.stat ?? "identity",
        reads: spec2.reads?.stat ?? "identity"
      },
      nodeWidth: nodeWidth2,
      tubeWidth: tubeSizing(tube),
      spacing: spacingAround(nodeWidth2.by === "character" ? LETTERED_NODE_PAD : NODE_PAD)
    };
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/readSpec.js
  var STEP_TYPES = [
    "merge",
    "unstrand"
  ];
  var STATS = ["identity", "band"];
  var BOUNDS = ["gte", "gt", "lte", "lt"];
  var READ_NUMBER_FIELDS = ["mapping_quality", "score"];
  var READ_TEXT_FIELDS = ["read_group", "sample_name", "name"];
  var READ_FLAG_FIELDS = ["is_reverse"];
  var READ_FILTER_FIELDS = [
    ...READ_NUMBER_FIELDS,
    ...READ_TEXT_FIELDS,
    ...READ_FLAG_FIELDS
  ];
  var READ_FACET_FIELDS = ["read_group", "sample_name"];
  var FACET_FIELDS = [...READ_FACET_FIELDS, "sample", "walk"];
  var NODE_WIDTH_SCALES = ["log", "identity", "linear"];
  var TUBE_WIDTH_SCALES = ["log", "linear"];
  var isPlain = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
  var isList = (value) => Array.isArray(value);
  var at = (path, key) => path ? `${path}.${key}` : key;
  function refuse(problems, path, message) {
    problems.push({ path, message });
    return false;
  }
  var taking = (wants, holds2) => (value, path, problems) => holds2(value) || refuse(problems, path, `takes ${wants}, not ${shown(value)}`);
  var bool = taking("true or false", (value) => typeof value === "boolean");
  var text = taking("a string", (value) => typeof value === "string");
  var name = taking("a name", (value) => typeof value === "string" && value !== "");
  var amount = taking("a number", isNumber);
  var pixels = taking("a number of 0 or more", (value) => isNumber(value) && value >= 0);
  var zeroThen = (wants, holds2) => taking(`0 then ${wants}`, (value) => {
    const [start, end, ...more] = isList(value) ? value : [];
    return start === 0 && isNumber(end) && holds2(end) && more.length === 0;
  });
  var domain = zeroThen("a number above 0", (end) => end > 0);
  var range = zeroThen("a number of 0 or more", (end) => end >= 0);
  var oneOf = (values, hints = {}) => (value, path, problems) => values.some((known) => known === value) || refuse(problems, path, `takes one of ${values.map(shown).join(", ")}, not ${shown(value)}${typeof value === "string" && Object.hasOwn(hints, value) ? `: ${hints[value]}` : ""}`);
  var list = (item) => (value, path, problems) => isList(value) ? value.map((entry2, i) => item(entry2, `${path}[${i}]`, problems)).every(Boolean) : refuse(problems, path, `takes a list, not ${shown(value)}`);
  var orNull = (check) => (value, path, problems) => value === null || check(value, path, problems);
  function shape(fields, { required = [], named } = {}) {
    const checks = new Map(Object.entries(fields));
    const keys = [...checks.keys()].join(", ");
    return (value, path, problems) => isPlain(value) ? [
      ...Object.entries(value).map(([key, entry2]) => {
        const check = checks.get(key);
        return entry2 === void 0 || (check ? check(entry2, at(path, key), problems) : refuse(problems, at(path, key), `is no key here: ${named ?? (path || "a spec")} takes ${keys}`));
      }),
      ...required.map((key) => value[key] !== void 0 || refuse(problems, at(path, key), "is required"))
    ].every(Boolean) : refuse(problems, path, `takes an object, not ${shown(value)}`);
  }
  var where = (holds2, then, otherwise) => (value, path, problems) => (isPlain(value) && holds2(value) ? then : otherwise)(value, path, problems);
  var both = (first, second) => (value, path, problems) => [first(value, path, problems), second(value, path, problems)].every(Boolean);
  var stating = (keys, wants, enough) => (value, path, problems) => !isPlain(value) || enough(keys.filter((key) => value[key] !== void 0).length) || refuse(problems, path, `takes ${wants}`);
  var byValue = shape({ value: pixels }, {
    named: "a width by value"
  });
  function widthChannel(field, types, rest) {
    const type = oneOf(types);
    const linear = shape({ type, domain, range }, { named: "a linear scale" });
    const scaleWhere = (isLinear) => where(isLinear, linear, shape({ type, ...rest.keys }, rest));
    const typed = scaleWhere((scale) => scale.type === "linear");
    const whole = scaleWhere((scale) => (scale.type ?? "linear") === "linear");
    return where((width) => width.value !== void 0, byValue, where((width) => width.field !== void 0, shape({ field, scale: whole }), shape({ field, scale: typed })));
  }
  var nodeWidth = widthChannel(oneOf(["length"]), NODE_WIDTH_SCALES, {
    keys: {},
    named: "a log or identity scale"
  });
  var tubeWidth = widthChannel(oneOf(["count"], {
    frequency: "the field is count since 6.0, as the track field it reads is, which was freq"
  }), TUBE_WIDTH_SCALES, { keys: { invalid: pixels }, named: "a log scale" });
  var step = shape({
    type: oneOf(STEP_TYPES, {
      fold: "a fold is graph-fold's, which a host runs on the graph before the layout"
    })
  }, { required: ["type"] });
  var steps = both(list(step), (value, path, problems) => {
    const places = (isList(value) ? value : []).map((entry2) => STEP_TYPES.findIndex((type) => isPlain(entry2) && type === entry2.type));
    return places.map((place2, i) => i === 0 || place2 === -1 || place2 > places[i - 1] || refuse(problems, `${path}[${i}]`, `runs once, in the order ${STEP_TYPES.join(", ")}`)).every(Boolean);
  });
  var predicateField = oneOf(READ_FILTER_FIELDS);
  var MEMBERSHIPS = ["equal", "oneOf", "noneOf"];
  var bounded = both(shape({ field: predicateField, gte: amount, gt: amount, lte: amount, lt: amount }, { named: "a predicate on a number" }), stating(BOUNDS, `one or more of ${BOUNDS.join(", ")}`, (stated2) => stated2 > 0));
  var among = (member, named) => both(shape({
    field: predicateField,
    equal: member,
    oneOf: list(member),
    noneOf: list(member)
  }, { named }), stating(MEMBERSHIPS, `one of ${MEMBERSHIPS.join(", ")}`, (stated2) => stated2 === 1));
  var untested = () => true;
  var fieldIn = (fields) => (predicate2) => fields.some((field) => field === predicate2.field);
  var predicate = where(fieldIn(READ_NUMBER_FIELDS), bounded, where(fieldIn(READ_TEXT_FIELDS), among(orNull(text), "a predicate on text"), where(fieldIn(READ_FLAG_FIELDS), among(bool, "a predicate on true or false"), shape({
    field: predicateField,
    gte: untested,
    gt: untested,
    lte: untested,
    lt: untested,
    equal: untested,
    oneOf: untested,
    noneOf: untested
  }, { required: ["field"] }))));
  var spec = shape({
    $schema: text,
    transform: steps,
    nodes: shape({
      encoding: shape({ width: nodeWidth })
    }),
    tubes: shape({
      stat: oneOf(STATS, {
        route: "a host bundles walks by route before the layout, each bundle a track with its count"
      }),
      encoding: shape({ strokeWidth: tubeWidth })
    }),
    reads: shape({
      show: bool,
      stat: oneOf(STATS),
      filter: list(predicate)
    }),
    walks: list(shape({ name }, {
      required: ["name"]
    })),
    facet: shape({ field: oneOf(FACET_FIELDS) }, {
      required: ["field"]
    })
  });
  var facetField = oneOf(FACET_FIELDS);
  var panel = where((facet) => facet.reads !== void 0, shape({ field: oneOf(["sample", "walk"]), reads: oneOf([true]) }, { required: ["field", "reads"], named: "a panel of the reads" }), where((facet) => facet.field === "walk", shape({ field: facetField, key: name }, { required: ["field", "key"] }), shape({ field: facetField, key: orNull(text) }, {
    required: ["field", "key"]
  })));
  var host = shape({
    charWidth: pixels,
    focusReadNames: orNull(list(text)),
    panel
  }, { named: "a host" });
  var isSpec = (value, problems) => spec(value, "", problems);
  var isHost = (value, problems) => host(value, "", problems);
  function refused2(subject, verb, problems) {
    throw new Error(`${subject} ${verb} not read: ${problems.map((p) => `${p.path || subject} ${p.message}`).join("; ")}`);
  }
  function readTubeMapSpec(value) {
    const problems = [];
    return isSpec(value, problems) ? { spec: value } : { problems };
  }
  function tubeMapSpecOf(value) {
    const read = readTubeMapSpec(value);
    return read.spec ?? refused2("the spec", "does", read.problems);
  }
  function readTubeMapHost(value) {
    const problems = [];
    return isHost(value, problems) ? { host: value } : { problems };
  }
  function tubeMapHostOf(value) {
    const read = readTubeMapHost(value);
    return read.host ?? refused2("the host options", "do", read.problems);
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/facets.js
  function readFilter(spec2, host2) {
    return {
      predicates: spec2.reads?.filter ?? [],
      focus: host2.focusReadNames ? new Set(host2.focusReadNames) : null
    };
  }
  var WITHIN = {
    gte: (value, bound) => value >= bound,
    gt: (value, bound) => value > bound,
    lte: (value, bound) => value <= bound,
    lt: (value, bound) => value < bound
  };
  var stated = (read, field) => field === "is_reverse" ? read.is_reverse ?? false : read[field] ?? null;
  var holds = (values, value) => values.some((member) => member === value);
  var isOnNumber = (predicate2) => READ_NUMBER_FIELDS.some((field) => field === predicate2.field);
  function meets2(read, predicate2) {
    if (isOnNumber(predicate2)) {
      const value2 = read[predicate2.field] ?? 0;
      return BOUNDS.every((bound) => {
        const limit = predicate2[bound];
        return limit === void 0 || WITHIN[bound](value2, limit);
      });
    }
    const { field, equal, oneOf: oneOf2, noneOf } = predicate2;
    const value = stated(read, field);
    return oneOf2 ? holds(oneOf2, value) : noneOf ? !holds(noneOf, value) : value === equal;
  }
  function selectReads(topology, { predicates, focus }, panel2) {
    return topology.reads.filter((read) => predicates.every((predicate2) => meets2(read, predicate2)) && (focus === null || read.name !== void 0 && focus.has(read.name)) && (panel2 === void 0 || facetHoldsRead(panel2, read)));
  }
  function facetHoldsRead(facet, read) {
    return facet.field === "sample" || facet.field === "walk" ? "reads" in facet : (read[facet.field] ?? null) === facet.key;
  }
  function references(topology) {
    return new Set(topology.tracks.filter((track, i) => i === 0 || topology.trackForRuler !== void 0 && track.name === topology.trackForRuler));
  }
  var holdsEveryHaplotype = (facet) => facet === void 0 || facet.field !== "sample" && !(facet.field === "walk" && "reads" in facet);
  function selectTracks(topology, facet) {
    if (facet === void 0 || holdsEveryHaplotype(facet)) {
      return topology.tracks;
    }
    const kept = references(topology);
    return topology.tracks.filter((track) => kept.has(track) || facet.field === "sample" && !("reads" in facet) && sampleOf(track) === facet.key);
  }
  function sampleOf(track) {
    return parsePanSN(track.name)?.sample ?? null;
  }
  function haplotypeCount(topology, facet) {
    if (holdsEveryHaplotype(facet)) {
      return haplotypesIn(besideReference(topology.tracks, laneReference(topology)));
    }
    const kept = references(topology);
    return sumByHaplotype(selectTracks(topology, facet).filter((track) => !kept.has(track)), haplotypesOfSample);
  }
  function sortedGroups(items, keyOf2) {
    return [...groupBy(items, keyOf2)].sort(([a], [b]) => a === null || b === null ? Number(a === null) - Number(b === null) : a.localeCompare(b, void 0, { numeric: true }));
  }
  function facetReads(topology, field, spec2 = {}, host2 = {}) {
    tubeMapSpecOf(spec2);
    tubeMapHostOf(host2);
    return sortedGroups(selectReads(topology, readFilter(spec2, host2), void 0), (read) => read[field] ?? null).map(([key, reads]) => ({
      facet: { field, key },
      tracks: topology.tracks,
      reads
    }));
  }
  function facetSamples(topology, spec2 = {}, host2 = {}) {
    tubeMapSpecOf(spec2);
    tubeMapHostOf(host2);
    const kept = references(topology);
    const samples = sortedGroups(topology.tracks.filter((track) => !kept.has(track)), sampleOf);
    if (samples.length === 0) {
      return [];
    }
    const ofSample = samples.map(([key]) => {
      const facet2 = { field: "sample", key };
      return { facet: facet2, tracks: selectTracks(topology, facet2), reads: [] };
    });
    const facet = { field: "sample", reads: true };
    const reads = selectReads(topology, readFilter(spec2, host2), facet);
    return reads.length === 0 ? ofSample : [...ofSample, { facet, tracks: selectTracks(topology, facet), reads }];
  }
  function liftedWalkNames(names, walkNames2) {
    const pieces = groupBy([...new Set(walkNames2)], walkOrigin);
    const origins = [...pieces.keys()];
    const resolved = names.map((name2) => {
      const own = walkOrigin(name2);
      const begun = origins.filter((origin) => origin.startsWith(`${name2}#`));
      return pieces.has(own) ? own : begun.length === 1 ? begun[0] : void 0;
    });
    const walks = [
      ...new Set(resolved.flatMap((walk) => walk === void 0 ? [] : [walk]))
    ];
    return {
      walks,
      lifted: walks.flatMap((walk) => pieces.get(walk) ?? []),
      unmatched: names.filter((_, i) => resolved[i] === void 0)
    };
  }
  function facetWalks(topology, spec2 = {}, host2 = {}) {
    tubeMapSpecOf(spec2);
    tubeMapHostOf(host2);
    const { walks } = liftedWalkNames((spec2.walks ?? []).map((walk) => walk.name), topology.tracks.flatMap((track) => track.name === void 0 ? [] : [track.name]));
    const keys = walks.length > 1 ? walks : [];
    const ofWalk = keys.map((key) => ({
      facet: { field: "walk", key },
      tracks: topology.tracks,
      reads: []
    }));
    const facet = { field: "walk", reads: true };
    const reads = keys.length === 0 ? [] : selectReads(topology, readFilter(spec2, host2), facet);
    return reads.length === 0 ? ofWalk : [...ofWalk, { facet, tracks: selectTracks(topology, facet), reads }];
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/minHeap.js
  var MinHeap = class {
    constructor(key) {
      __publicField(this, "items", []);
      __publicField(this, "key");
      this.key = key;
    }
    get size() {
      return this.items.length;
    }
    push(item) {
      const { items, key } = this;
      let i = items.length;
      items.push(item);
      while (i > 0 && key(items[i - 1 >> 1]) > key(item)) {
        items[i] = items[i - 1 >> 1];
        i = i - 1 >> 1;
      }
      items[i] = item;
    }
    pop() {
      const { items, key } = this;
      const top = items[0];
      const last = items.pop();
      if (items.length > 0 && last !== void 0) {
        let i = 0;
        let child = this.lesserChild(0);
        while (child !== void 0 && key(items[child]) < key(last)) {
          items[i] = items[child];
          i = child;
          child = this.lesserChild(i);
        }
        items[i] = last;
      }
      return top;
    }
    lesserChild(i) {
      const { items, key } = this;
      const left = 2 * i + 1;
      const right = left + 1;
      return left >= items.length ? void 0 : right < items.length && key(items[right]) < key(items[left]) ? right : left;
    }
  };

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/nodeOrder.js
  function generateNodeSuccessors(state) {
    const successorSets = state.nodes.map(() => /* @__PURE__ */ new Set());
    const predecessorSets = state.nodes.map(() => /* @__PURE__ */ new Set());
    const addEdges = (track) => {
      for (let i = 0; i < track.indexSequence.length - 1; i += 1) {
        const current = Math.abs(track.indexSequence[i]);
        const follower = Math.abs(track.indexSequence[i + 1]);
        successorSets[current].add(follower);
        predecessorSets[follower].add(current);
      }
    };
    state.tracks.forEach(addEdges);
    state.reads.forEach(addEdges);
    state.nodes.forEach((node, i) => {
      node.successors = Array.from(successorSets[i]);
      node.predecessors = Array.from(predecessorSets[i]);
    });
  }
  function generateNodeOrderOfSingleTrack(state, sequence) {
    let forwardOrder = 0;
    let backwardOrder = 0;
    let minOrder = 0;
    sequence.forEach((nodeIndex) => {
      var _a, _b;
      const idx = Math.abs(nodeIndex);
      if (nodeIndex < 0) {
        const order = (_a = state.nodeOrders)[idx] ?? (_a[idx] = backwardOrder);
        if (order < minOrder) {
          minOrder = order;
        }
        forwardOrder = order;
        backwardOrder = order - 1;
      } else {
        const order = (_b = state.nodeOrders)[idx] ?? (_b[idx] = forwardOrder);
        forwardOrder = order + 1;
        backwardOrder = order;
      }
    });
    if (minOrder < 0) {
      increaseOrderForAllNodes(state, -minOrder);
    }
  }
  function generateNodeOrderTrackBeginning(state, sequence) {
    let anchorIndex = 0;
    let minOrder = 0;
    while (anchorIndex < sequence.length && state.nodeOrders[Math.abs(sequence[anchorIndex])] === void 0) {
      anchorIndex += 1;
    }
    if (anchorIndex >= sequence.length) {
      return null;
    }
    const anchorSeqVal = sequence[anchorIndex];
    let currentOrder;
    let increment;
    if (anchorSeqVal >= 0) {
      currentOrder = state.nodeOrders[anchorSeqVal] - 1;
      increment = -1;
    } else {
      currentOrder = state.nodeOrders[-anchorSeqVal] + 1;
      increment = 1;
    }
    for (let j = anchorIndex - 1; j >= 0; j -= 1) {
      const idx = Math.abs(sequence[j]);
      if (state.nodeOrders[idx] === void 0) {
        state.nodeOrders[idx] = currentOrder;
        minOrder = Math.min(minOrder, currentOrder);
        currentOrder += increment;
      }
    }
    if (minOrder < 0) {
      increaseOrderForAllNodes(state, -minOrder);
    }
    return anchorIndex;
  }
  var UNREACHABLE_ORDER = -1;
  function fillUnassignedOrders(orders) {
    return Array.from(orders, (order) => order ?? UNREACHABLE_ORDER);
  }
  function compactOrders(orders) {
    const used = [...new Set(orders.filter((order) => order >= 0))].sort((a, b) => a - b);
    const rank = new Map(used.map((order, i) => [order, i]));
    return orders.map((order) => rank.get(order) ?? order);
  }
  function generateNodeOrder(state) {
    let modifiedSequence;
    let currentOrder;
    let leftIndex;
    let minOrder = 0;
    const reachability = {
      stamp: new Int32Array(state.nodes.length),
      generation: 0
    };
    state.nodeOrders = new Array(state.nodes.length).fill(void 0);
    state.nodes.forEach((node) => {
      node.order = void 0;
    });
    const orderFrom = (sequence, firstOrderedIndex) => {
      let rightIndex = firstOrderedIndex;
      modifiedSequence = uninvert(sequence);
      while (rightIndex < modifiedSequence.length) {
        leftIndex = rightIndex;
        rightIndex += 1;
        while (rightIndex < modifiedSequence.length && state.nodeOrders[modifiedSequence[rightIndex]] === void 0) {
          rightIndex += 1;
        }
        if (rightIndex < modifiedSequence.length) {
          currentOrder = state.nodeOrders[modifiedSequence[leftIndex]] + 1;
          for (let j = leftIndex + 1; j < rightIndex; j += 1) {
            state.nodeOrders[modifiedSequence[j]] = currentOrder;
            currentOrder += 1;
          }
          if (state.nodeOrders[modifiedSequence[rightIndex]] > state.nodeOrders[modifiedSequence[leftIndex]]) {
            if (state.nodeOrders[modifiedSequence[rightIndex]] < currentOrder) {
              increaseOrderForSuccessors(state, modifiedSequence[rightIndex], modifiedSequence[rightIndex - 1], currentOrder);
            }
          } else {
            if (sequence[rightIndex] >= 0 && !isSuccessor(state, modifiedSequence[rightIndex], modifiedSequence[leftIndex], reachability)) {
              increaseOrderForSuccessors(state, modifiedSequence[rightIndex], modifiedSequence[rightIndex - 1], currentOrder);
            } else {
              if (sequence[leftIndex] < 0 || state.nodes[modifiedSequence[leftIndex + 1]].degree < 2 && state.nodeOrders[modifiedSequence[rightIndex]] < state.nodeOrders[modifiedSequence[leftIndex]]) {
                currentOrder = state.nodeOrders[modifiedSequence[leftIndex]] - 1;
                for (let j = leftIndex + 1; j < rightIndex; j += 1) {
                  state.nodeOrders[modifiedSequence[j]] = currentOrder;
                  minOrder = Math.min(minOrder, currentOrder);
                  currentOrder -= 1;
                }
              }
            }
          }
        } else {
          if (sequence[leftIndex] >= 0) {
            currentOrder = state.nodeOrders[modifiedSequence[leftIndex]] + 1;
            for (let j = leftIndex + 1; j < modifiedSequence.length; j += 1) {
              const idx = modifiedSequence[j];
              if (state.nodeOrders[idx] === void 0) {
                state.nodeOrders[idx] = currentOrder;
                currentOrder += 1;
              }
            }
          } else {
            currentOrder = state.nodeOrders[modifiedSequence[leftIndex]] - 1;
            for (let j = leftIndex + 1; j < modifiedSequence.length; j += 1) {
              const idx = modifiedSequence[j];
              if (state.nodeOrders[idx] === void 0) {
                state.nodeOrders[idx] = currentOrder;
                minOrder = Math.min(minOrder, currentOrder);
                currentOrder -= 1;
              }
            }
          }
        }
      }
    };
    const orderAlong = (sequence) => {
      const firstOrderedIndex = generateNodeOrderTrackBeginning(state, sequence);
      if (firstOrderedIndex !== null) {
        orderFrom(sequence, firstOrderedIndex);
      }
      return firstOrderedIndex !== null;
    };
    generateNodeOrderOfSingleTrack(state, state.tracks[0].indexSequence);
    for (const track of state.tracks.slice(1)) {
      if (!orderAlong(track.indexSequence)) {
        generateNodeOrderOfSingleTrack(state, track.indexSequence);
      }
    }
    let unordered = state.reads;
    for (let orderedAny = true; orderedAny; ) {
      const left = unordered.filter((read) => !orderAlong(read.indexSequence));
      orderedAny = left.length < unordered.length;
      unordered = left;
    }
    const unreached = new Set(unordered);
    state.reads = state.reads.filter((read) => !unreached.has(read));
    if (minOrder < 0) {
      increaseOrderForAllNodes(state, -minOrder);
    }
    state.nodeOrders = compactOrders(fillUnassignedOrders(state.nodeOrders));
    state.nodes.forEach((node, i) => {
      node.order = state.nodeOrders[i];
    });
  }
  function isSuccessor(state, first, second, scratch) {
    scratch.generation += 1;
    const { stamp, generation } = scratch;
    const stack = [first];
    stamp[first] = generation;
    while (stack.length > 0) {
      const current = stack.pop();
      if (current === second) {
        return true;
      }
      for (const childIndex of state.nodes[current].successors) {
        if (stamp[childIndex] !== generation) {
          stamp[childIndex] = generation;
          stack.push(childIndex);
        }
      }
    }
    return false;
  }
  function getMaxOrder(state) {
    let max = -1;
    state.nodeOrders.forEach((order) => {
      if (order !== void 0 && order > max) {
        max = order;
      }
    });
    return max;
  }
  function uninvert(sequence) {
    return sequence.map((v) => Math.abs(v));
  }
  function increaseOrderForAllNodes(state, amount2) {
    state.nodeOrders.forEach((order, i) => {
      if (order !== void 0) {
        state.nodeOrders[i] = order + amount2;
      }
    });
  }
  function increaseOrderForSuccessors(state, startingNode, tabuNode, newOrder) {
    const orders = state.nodeOrders;
    const increasedOrders = /* @__PURE__ */ new Map();
    const pending = new MinHeap((node) => orders[node]);
    const raise = (node, order) => {
      const old = orders[node];
      if (old !== void 0 && old < order && (increasedOrders.get(node) ?? -Infinity) < order) {
        if (!increasedOrders.has(node)) {
          pending.push(node);
        }
        increasedOrders.set(node, order);
      }
    };
    const passOn = (from, to, order) => {
      for (const next of to) {
        if (orders[next] > orders[from] && next !== tabuNode) {
          raise(next, order);
        }
      }
    };
    raise(startingNode, newOrder);
    for (let node = pending.pop(); node !== void 0; node = pending.pop()) {
      const order = increasedOrders.get(node) + 1;
      passOn(node, state.nodes[node].successors, order);
      if (node !== startingNode) {
        passOn(node, state.nodes[node].predecessors, order);
      }
    }
    increasedOrders.forEach((value, key) => {
      orders[key] = value;
    });
  }
  function generateNodeDegree(state) {
    state.nodes.forEach((node) => {
      node.tracks = [];
    });
    state.tracks.forEach((track) => {
      track.indexSequence.forEach((nodeIndex) => {
        state.nodes[Math.abs(nodeIndex)].tracks.push(track.id);
      });
    });
    state.nodes.forEach((node) => {
      node.degree = node.tracks.length;
    });
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/forwardSteps.js
  var ROUNDS2 = 8;
  function stepsOf2(state) {
    const steps2 = /* @__PURE__ */ new Map();
    const turns2 = /* @__PURE__ */ new Map();
    const count2 = state.nodes.length;
    const add = (visits, part, weight, reference) => {
      for (let i = 1; i < visits.length; i += 1) {
        const before = visits[i - 1];
        const after = visits[i];
        const [from, to] = before < 0 ? [Math.abs(after), -before] : [before, Math.abs(after)];
        if (from !== to) {
          const joined = before < 0 === after < 0 ? steps2 : turns2;
          const key = from * count2 + to;
          const step2 = joined.get(key) ?? {
            from,
            to,
            reference: false,
            haplotypes: 0,
            reads: 0
          };
          step2[part] += weight;
          step2.reference || (step2.reference = reference);
          joined.set(key, step2);
        }
      }
    };
    state.tracks.forEach(({ indexSequence, count: haplotypes }, i) => {
      add(indexSequence, "haplotypes", Math.max(haplotypes ?? 1, 1), i === 0);
    });
    for (const { indexSequence } of state.reads) {
      add(indexSequence, "reads", 1, false);
    }
    return { steps: [...steps2.values()], turns: [...turns2.values()] };
  }
  function leads(after, orders, [from, target], furthest, { seen, search }) {
    const stack = [from];
    seen[from] = search;
    for (let node = stack.pop(); node !== void 0; node = stack.pop()) {
      if (node === target) {
        return true;
      }
      for (const { to } of after[node]) {
        if (seen[to] !== search && orders[to] <= furthest) {
          seen[to] = search;
          stack.push(to);
        }
      }
    }
    return false;
  }
  function turnsDrawn({ tracks, reads, nodeOrders }) {
    const turnsOf = ({ indexSequence }) => {
      let turns2 = 0;
      for (let i = 1; i < indexSequence.length; i += 1) {
        const before = indexSequence[i - 1];
        const after = indexSequence[i];
        const step2 = nodeOrders[Math.abs(after)] - nodeOrders[Math.abs(before)];
        turns2 += step2 === 0 ? before > 0 === after > 0 ? 2 : 1 : Number(before > 0 !== step2 > 0) + Number(after > 0 !== step2 > 0);
      }
      return turns2;
    };
    return tracks.reduce((sum, track) => sum + turnsOf(track) * Math.max(track.count ?? 1, 1), 0) + reads.reduce((sum, read) => sum + turnsOf(read), 0) / 1e6;
  }
  function stepForward(state) {
    const orders = state.nodeOrders;
    const { steps: steps2, turns: turns2 } = stepsOf2(state);
    const placed2 = steps2.filter(({ from, to }) => orders[from] >= 0 && orders[to] >= 0);
    const back = placed2.filter(({ from, to }) => orders[from] >= orders[to]);
    if (back.length === 0) {
      return;
    }
    const after = orders.map(() => []);
    const before = orders.map(() => []);
    const keep = (step2) => {
      after[step2.from].push(step2);
      before[step2.to].push(step2);
    };
    placed2.filter(({ from, to }) => orders[from] < orders[to]).forEach(keep);
    const seen = new Int32Array(orders.length);
    let search = 0;
    let furthest = -1;
    let righted = 0;
    for (const step2 of back.sort((a, b) => Number(b.reference) - Number(a.reference) || b.haplotypes - a.haplotypes || b.reads - a.reads || a.from - b.from || a.to - b.to)) {
      search += 1;
      const reach = Math.max(orders[step2.from], furthest);
      if (!leads(after, orders, [step2.to, step2.from], reach, { seen, search })) {
        keep(step2);
        furthest = reach;
        righted += 1;
      }
    }
    if (righted === 0) {
      return;
    }
    const waiting = before.map((steps3) => steps3.length);
    const sorted = [];
    const ready = new MinHeap((node) => orders[node]);
    orders.forEach((order, node) => {
      if (order >= 0 && waiting[node] === 0) {
        ready.push(node);
      }
    });
    for (let node = ready.pop(); node !== void 0; node = ready.pop()) {
      sorted.push(node);
      for (const { from } of before[node]) {
        orders[node] = Math.max(orders[node], orders[from] + 1);
      }
      for (const { to } of after[node]) {
        waiting[to] -= 1;
        if (waiting[to] === 0) {
          ready.push(to);
        }
      }
    }
    const turned2 = orders.map(() => []);
    for (const turn of turns2) {
      turned2[turn.from].push(turn);
      turned2[turn.to].push(turn);
    }
    const weigh2 = ({ haplotypes, reads }) => haplotypes + reads / 1e6;
    const settle2 = (node) => {
      const least3 = before[node].reduce((most3, { from }) => Math.max(most3, orders[from] + 1), -Infinity);
      const most2 = after[node].reduce((fewest, { to: to2 }) => Math.min(fewest, orders[to2] - 1), Infinity);
      const wanted = [
        ...before[node].map((s) => ({ at: orders[s.from] + 1, by: weigh2(s) })),
        ...after[node].map((s) => ({ at: orders[s.to] - 1, by: weigh2(s) })),
        ...turned2[node].map((s) => ({
          at: orders[s.from === node ? s.to : s.from],
          by: weigh2(s)
        }))
      ].sort((a, b) => a.at - b.at);
      const half = wanted.reduce((sum2, { by }) => sum2 + by, 0) / 2;
      let sum = 0;
      const middle = wanted.find(({ by }) => {
        sum += by;
        return sum >= half;
      });
      const to = Math.min(Math.max(middle?.at ?? orders[node], least3), most2);
      const moved = to !== orders[node];
      orders[node] = to;
      return moved;
    };
    for (let round = 0; round < ROUNDS2; round += 1) {
      const forward2 = sorted.map(settle2).includes(true);
      const backward = sorted.toReversed().map(settle2).includes(true);
      if (!forward2 && !backward) {
        break;
      }
    }
    const least2 = minOf(sorted.map((node) => orders[node]));
    sorted.forEach((node) => {
      orders[node] -= least2;
    });
    state.nodeOrders = compactOrders(orders);
    state.nodes.forEach((node, i) => {
      node.order = state.nodeOrders[i];
    });
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/pushAll.js
  function pushAll(target, items) {
    for (const item of items) {
      target.push(item);
    }
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/merge.js
  var TRACK_END = 0;
  function noNeighbors(nodeCount) {
    return { first: new Int32Array(nodeCount), count: new Uint8Array(nodeCount) };
  }
  function addNeighbor(neighbors, index, neighbor) {
    const count2 = neighbors.count[index];
    if (count2 === 0) {
      neighbors.first[index] = neighbor;
      neighbors.count[index] = 1;
    } else if (count2 === 1 && neighbors.first[index] !== neighbor) {
      neighbors.count[index] = 2;
    }
  }
  function standsAlone(neighbors, index) {
    neighbors.count[index] = 2;
  }
  function soleNeighbor(neighbors, index) {
    return neighbors.count[index] === 1 ? Math.abs(neighbors.first[index]) : 0;
  }
  function mergeNodes(state) {
    const pred = noNeighbors(state.nodes.length);
    const succ = noNeighbors(state.nodes.length);
    state.nodes.forEach(({ boxWidth, merge }, i) => {
      if (boxWidth !== void 0 || merge === false) {
        standsAlone(pred, i);
        standsAlone(succ, i);
      }
    });
    const signedIndexOf = /* @__PURE__ */ new Map();
    const visit = (nodeName4) => {
      let signed = signedIndexOf.get(nodeName4);
      if (signed === void 0) {
        const index = state.nodeMap.get(forward(nodeName4));
        signed = isReverse(nodeName4) ? -index : index;
        signedIndexOf.set(nodeName4, signed);
      }
      return signed;
    };
    const tracksAndReads = state.tracks.concat(state.reads);
    tracksAndReads.forEach((track) => {
      const { sequence } = track;
      const isHaplotype = track.type === "haplotype";
      const last = sequence.length - 1;
      let previous = TRACK_END;
      let current = last >= 0 ? visit(sequence[0]) : TRACK_END;
      for (let i = 0; i <= last; i += 1) {
        const next = i < last ? visit(sequence[i + 1]) : TRACK_END;
        if (current > 0) {
          if (i > 0) {
            addNeighbor(pred, current, previous);
            if (previous < 0) {
              addNeighbor(pred, current, -previous);
            }
          } else if (isHaplotype) {
            addNeighbor(pred, current, TRACK_END);
          }
          if (i < last) {
            addNeighbor(succ, current, next);
            if (next < 0) {
              addNeighbor(succ, current, -next);
            }
          } else if (isHaplotype) {
            addNeighbor(succ, current, TRACK_END);
          }
        } else {
          const index = -current;
          if (i > 0) {
            addNeighbor(succ, index, -previous);
            if (previous > 0) {
              addNeighbor(succ, index, previous);
            }
          } else if (isHaplotype) {
            addNeighbor(succ, index, TRACK_END);
          }
          if (i < last) {
            addNeighbor(pred, index, -next);
            if (next > 0) {
              addNeighbor(pred, index, next);
            }
          } else if (isHaplotype) {
            addNeighbor(pred, index, TRACK_END);
          }
        }
        previous = current;
        current = next;
      }
    });
    const absorbed = new Uint8Array(state.nodes.length);
    state.nodes.forEach((_, i) => {
      if (mergeableWithPred(i, pred, succ)) {
        absorbed[i] = 1;
      }
    });
    const origin = new Int32Array(state.nodes.length);
    const start = new Float64Array(state.nodes.length);
    const end = new Float64Array(state.nodes.length);
    state.nodes.forEach((node, head) => {
      if (absorbed[head] === 1) {
        return;
      }
      origin[head] = head;
      end[head] = node.sequenceLength;
      for (let donor = head; mergeableWithSucc(donor, pred, succ); ) {
        donor = soleNeighbor(succ, donor);
        origin[donor] = head;
        start[donor] = node.sequenceLength;
        node.sequenceLength += state.nodes[donor].sequenceLength;
        node.seq += state.nodes[donor].seq;
        pushAll(node.members, state.nodes[donor].members);
        end[donor] = node.sequenceLength;
      }
    });
    state.reads.forEach((read) => {
      const { sequence } = read;
      const mismatchesAt = mismatchesByVisit(sequence, read.sequenceNew);
      const shift = (nodeName4) => {
        const index = Math.abs(visit(nodeName4));
        return isReverse(nodeName4) ? state.nodes[origin[index]].sequenceLength - end[index] : start[index];
      };
      const last = sequence.length - 1;
      read.firstNodeOffset = (read.firstNodeOffset ?? 0) + shift(sequence[0]);
      read.finalNodeCoverLength = (read.finalNodeCoverLength ?? 0) + shift(sequence[last]);
      const mergedSequence = [];
      const mergedEntries = [];
      let carried = [];
      sequence.forEach((nodeName4, i) => {
        const index = Math.abs(visit(nodeName4));
        const mismatches = mismatchesAt[i];
        const by = shift(nodeName4);
        mismatches.forEach((mismatch) => {
          mismatch.pos += by;
        });
        if (absorbed[index] === 1 && !isReverse(nodeName4) && i > 0) {
          pushAll(mergedEntries.at(-1).mismatches, mismatches);
        } else if (absorbed[index] === 1 && isReverse(nodeName4) && i < last) {
          pushAll(carried, mismatches);
        } else {
          const name2 = state.nodes[origin[index]].name;
          const merged2 = isReverse(nodeName4) ? reverse(name2) : name2;
          mergedSequence.push(merged2);
          mergedEntries.push({
            nodeName: merged2,
            mismatches: carried.concat(mismatches)
          });
          carried = [];
        }
      });
      read.sequence = mergedSequence;
      if (read.sequenceNew !== void 0) {
        read.sequenceNew = mergedEntries;
      }
    });
    state.tracks.forEach((track) => {
      const { sequence } = track;
      let kept2 = 0;
      for (const nodeName4 of sequence) {
        if (absorbed[Math.abs(visit(nodeName4))] === 0) {
          sequence[kept2] = nodeName4;
          kept2 += 1;
        }
      }
      sequence.length = kept2;
    });
    let kept = 1;
    for (let i = 1; i < state.nodes.length; i += 1) {
      if (absorbed[i] === 0) {
        state.nodes[kept] = state.nodes[i];
        kept += 1;
      }
    }
    state.nodes.length = kept;
  }
  function mismatchesByVisit(sequence, entries = []) {
    const byVisit = sequence.map(() => []);
    let from = 0;
    for (const { nodeName: nodeName4, mismatches } of entries) {
      let at2 = from;
      while (at2 < sequence.length && forward(sequence[at2]) !== forward(nodeName4)) {
        at2 += 1;
      }
      if (at2 < sequence.length) {
        pushAll(byVisit[at2], mismatches);
        from = at2 + 1;
      }
    }
    return byVisit;
  }
  function mergeableWithPred(index, pred, succ) {
    const predecessor = soleNeighbor(pred, index);
    return predecessor !== 0 && soleNeighbor(succ, predecessor) !== 0;
  }
  function mergeableWithSucc(index, pred, succ) {
    const successor = soleNeighbor(succ, index);
    return successor !== 0 && soleNeighbor(pred, successor) !== 0;
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/turns.js
  var TURN_GAP = 3;
  var CLEAR = 2;
  var TURN_START = 5;
  var TURN_RADIUS = 7;
  var LONE_TURN = TUBE_WIDTH + TURN_GAP;
  function turnReach(px) {
    return px <= LONE_TURN ? 0 : px + TURN_ROOM;
  }
  function turnsRoom(left, right, columnGap) {
    const reach = turnReach(left) + turnReach(right);
    const facing = 2 * (TURN_START + TURN_RADIUS) + left + right - TURN_GAP - columnGap;
    return left + right === 0 ? 0 : reach === 0 ? Math.max(TURN_ROOM, left > 0 && right > 0 ? facing : 0) : reach + TURN_ROOM;
  }
  function slotsOf(turns2) {
    const slots = [];
    const height = ({ top, bottom }) => bottom - top;
    return new Map(turns2.toSorted((a, b) => height(a) - height(b) || a.top - b.top).map((turn) => {
      var _a;
      let nearest = { slot: slots.length, at: 0 };
      for (let slot = slots.length - 1; slot >= 0; slot -= 1) {
        const held = slots[slot];
        const at2 = firstToMeet(held, turn);
        if (!meets3(held[at2], turn)) {
          nearest = { slot, at: at2 };
        } else if (rings(turn, held, at2)) {
          break;
        }
      }
      ;
      (slots[_a = nearest.slot] ?? (slots[_a] = [])).splice(nearest.at, 0, turn);
      return [turn.to, nearest.slot];
    }));
  }
  function firstToMeet(held, { top }) {
    let low = 0;
    let high = held.length;
    while (low < high) {
      const middle = low + high >> 1;
      if (held[middle].bottom + CLEAR > top) {
        high = middle;
      } else {
        low = middle + 1;
      }
    }
    return low;
  }
  var meets3 = (other, { bottom }) => other !== void 0 && other.top < bottom + CLEAR;
  function rings(turn, held, from) {
    for (let i = from; meets3(held[i], turn); i += 1) {
      if (held[i].top >= turn.top && held[i].bottom <= turn.bottom) {
        return true;
      }
    }
    return false;
  }
  function placeTurns({ tracks, maxOrder }) {
    const columns2 = () => Array.from({ length: maxOrder + 1 }, () => []);
    const left = columns2();
    const right = columns2();
    for (const { path, width } of tracks) {
      path.forEach((to, i) => {
        const from = path[i - 1];
        if (from?.order === to.order) {
          ;
          (to.isForward ? left : right)[to.order].push({
            to,
            top: Math.min(from.y, to.y),
            bottom: Math.max(from.y, to.y) + width,
            width
          });
        }
      });
    }
    const offsets = /* @__PURE__ */ new Map();
    const place2 = (turns2) => {
      const slots = slotsOf(turns2);
      const widths = [];
      for (const { to, width } of turns2) {
        const slot = slots.get(to);
        widths[slot] = Math.max(widths[slot] ?? 0, width);
      }
      let px = 0;
      const starts = widths.map((width) => {
        const start = px;
        px += width + TURN_GAP;
        return start;
      });
      slots.forEach((slot, segment) => {
        offsets.set(segment, starts[slot]);
      });
      return px;
    };
    return { offsets, left: left.map(place2), right: right.map(place2) };
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/nodeX.js
  function generateNodeXCoords(state) {
    let currentX = 0;
    let nextX = 20;
    let currentOrder = -1;
    const sortedNodes = state.nodes.slice();
    sortedNodes.sort(compareNodesByOrder);
    const extra = extraGaps(state);
    const { columnGap } = state.config.spacing;
    sortedNodes.forEach((node) => {
      if (node.order >= 0) {
        if (node.order > currentOrder) {
          currentOrder = node.order;
          currentX = nextX + extra[node.order];
        }
        node.x = currentX;
        nextX = Math.max(nextX, currentX + columnGap + node.pixelWidth);
      }
    });
  }
  var RISE_KNEE = 35;
  function riseExtra(rise) {
    return (rise <= RISE_KNEE ? rise : RISE_KNEE * Math.sqrt(rise / RISE_KNEE)) / 1.75;
  }
  function extraGaps({ tracks, turns: turns2, maxOrder, config }) {
    const rises = new Array(maxOrder + 1).fill(0);
    const widest = new Array(maxOrder + 1).fill(0);
    for (const { path, width } of tracks) {
      path.forEach((segment, i) => {
        const before = path[i - 1];
        if (before !== void 0 && before.order !== segment.order) {
          const gap = Math.max(segment.order, before.order);
          const rise = Math.abs((segment.y ?? 0) - (before.y ?? 0));
          rises[gap] = Math.max(rises[gap], rise);
          widest[gap] = Math.max(widest[gap], Math.min(rise, width));
        }
      });
    }
    const { wideRoom, columnGap } = config.spacing;
    return rises.map((rise, i) => riseExtra(rise) + Math.min(widest[i] / 2, wideRoom) + turnsRoom(turns2.left[i], turns2.right[i - 1] ?? 0, columnGap));
  }
  function getXCoordinateOfBaseWithinNode(node, base) {
    if (base > node.sequenceLength) {
      return null;
    }
    return clampedXCoordinateOfBaseWithinNode(node, base);
  }
  function clampedXCoordinateOfBaseWithinNode(node, base) {
    const [nodeLeftX, nodeRightX] = nodePixelCoordinatesInX(node);
    if (node.sequenceLength === 0) {
      return nodeLeftX;
    }
    const clamped = Math.min(Math.max(base, 0), node.sequenceLength);
    return nodeLeftX + clamped / node.sequenceLength * (nodeRightX - nodeLeftX);
  }
  function nodePixelCoordinatesInX(node) {
    const nodeLeftX = node.x - 4;
    const nodeRightX = node.x + node.pixelWidth + 4;
    return [nodeLeftX, nodeRightX];
  }
  function generateNodeWidth(state) {
    const sizing = state.config.nodeWidth;
    state.nodes.forEach((node) => {
      node.pad = state.config.spacing.nodePad;
    });
    switch (sizing.by) {
      case "log":
        state.nodes.forEach((node) => {
          node.width = 1 + Math.log2(Math.max(node.sequenceLength, 1));
          node.pixelWidth = Math.round((node.width - 1) * DEFAULT_CHAR_WIDTH);
        });
        break;
      case "linear": {
        const basesPerCharacter = sizing.basesPerPixel * DEFAULT_CHAR_WIDTH;
        state.nodes.forEach((node) => {
          node.width = node.sequenceLength / basesPerCharacter;
          node.pixelWidth = Math.max(Math.round((node.width - 1) * DEFAULT_CHAR_WIDTH), 0);
        });
        break;
      }
      case "value":
        state.nodes.forEach((node) => {
          node.width = sizing.px / DEFAULT_CHAR_WIDTH;
          node.pixelWidth = Math.round(sizing.px);
        });
        break;
      case "character": {
        const charWidth = sizing.charWidth;
        state.nodes.forEach((node) => {
          node.width = node.sequenceLength;
          node.pixelWidth = Math.round(charWidth * Math.max(node.sequenceLength - 1, 0));
        });
        break;
      }
    }
    for (const node of state.nodes.filter(isOutOfScale)) {
      node.width = node.boxWidth / DEFAULT_CHAR_WIDTH;
      node.pixelWidth = Math.round(node.boxWidth);
    }
  }
  var isOutOfScale = (node) => node.boxWidth !== void 0;

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/orientation.js
  function straightenTrack(state, index) {
    const nodesToInvert = /* @__PURE__ */ new Set();
    const visitedForward = /* @__PURE__ */ new Set();
    for (const visit of state.tracks[index].sequence) {
      if (!isReverse(visit)) {
        visitedForward.add(visit);
      } else if (!visitedForward.has(forward(visit))) {
        nodesToInvert.add(forward(visit));
      }
    }
    if (nodesToInvert.size === 0) {
      return;
    }
    for (const { sequence } of [...state.tracks, ...state.reads]) {
      for (let j = 0; j < sequence.length; j += 1) {
        if (nodesToInvert.has(forward(sequence[j]))) {
          sequence[j] = flip(sequence[j]);
        }
      }
    }
    state.nodes.forEach((node) => {
      if (nodesToInvert.has(node.name)) {
        turnNode(node);
      }
    });
  }
  function reverseReversedReads(state, reads = state.reads) {
    reads.forEach((read) => {
      if (!read.sequence.every(isReverse)) {
        return;
      }
      read.is_reverse = read.is_reverse !== true;
      read.sequence = read.sequence.toReversed().map(forward);
      if (read.sequenceNew !== void 0) {
        read.sequenceNew = read.sequenceNew.toReversed();
      }
      for (const entry2 of read.sequenceNew ?? []) {
        entry2.nodeName = forward(entry2.nodeName);
        const node = state.nodes[state.nodeMap.get(entry2.nodeName) ?? 0];
        if (node !== void 0) {
          entry2.mismatches = entry2.mismatches.map((mm) => mirroredMismatch(mm, node.sequenceLength));
        }
      }
      const firstOffset = read.firstNodeOffset ?? 0;
      const firstLen = nodeByName(state, read.sequence[0]).sequenceLength;
      const lastLen = nodeByName(state, read.sequence.at(-1)).sequenceLength;
      read.firstNodeOffset = firstLen - (read.finalNodeCoverLength ?? 0);
      read.finalNodeCoverLength = lastLen - firstOffset;
    });
  }
  function switchNodeOrientation(state) {
    switchNodeOrientationForPaths(state, [...state.tracks.slice(1), ...state.reads], state.tracks[0]);
  }
  function switchNodeOrientationForPaths(state, paths, pivotPath) {
    const scores = new Int32Array(state.nodes.length);
    const onPivot = new Uint8Array(state.nodes.length);
    for (const nodeName4 of pivotPath.sequence) {
      const index = isReverse(nodeName4) ? void 0 : state.nodeMap.get(nodeName4);
      if (index !== void 0) {
        onPivot[index] = 1;
      }
    }
    for (const path of paths) {
      const { sequence, indexSequence } = path;
      const last = indexSequence.length - 1;
      for (let j = 0; j <= last; j += 1) {
        const index = Math.abs(indexSequence[j]);
        if (onPivot[index] === 1) {
          continue;
        }
        const order = state.nodes[index].order;
        const prevOrder = j > 0 ? state.nodes[Math.abs(indexSequence[j - 1])].order : void 0;
        const nextOrder = j < last ? state.nodes[Math.abs(indexSequence[j + 1])].order : void 0;
        const vote = isReverse(sequence[j]) ? 1 : -1;
        if ((prevOrder === void 0 || prevOrder < order) && (nextOrder === void 0 || order < nextOrder)) {
          scores[index] += vote;
        }
        if ((prevOrder === void 0 || prevOrder > order) && (nextOrder === void 0 || order > nextOrder)) {
          scores[index] -= vote;
        }
      }
    }
    for (const path of paths) {
      const { sequence, indexSequence } = path;
      for (let j = 0; j < indexSequence.length; j += 1) {
        if (scores[Math.abs(indexSequence[j])] > 0) {
          sequence[j] = flip(sequence[j]);
          indexSequence[j] = -indexSequence[j];
        }
      }
    }
    state.nodes.forEach((node, index) => {
      if (scores[index] > 0) {
        turnNode(node);
      }
    });
  }
  var ROUNDS3 = 20;
  var weigh = ({ haplotypes, reads }) => haplotypes + reads / 1e6;
  function jointsOf(state) {
    const joints = /* @__PURE__ */ new Map();
    const count2 = state.nodes.length;
    const add = (visits, part, by) => {
      for (let i = 1; i < visits.length; i += 1) {
        const p = visits[i - 1];
        const q = visits[i];
        const a = Math.min(Math.abs(p), Math.abs(q));
        const b = Math.max(Math.abs(p), Math.abs(q));
        const crossed = p < 0 === q < 0 ? 0 : 1;
        if (a !== b) {
          const key = 2 * (a * count2 + b) + crossed;
          const joint = joints.get(key) ?? {
            a,
            b,
            crossed,
            haplotypes: 0,
            reads: 0
          };
          joint[part] += by;
          joints.set(key, joint);
        }
      }
    };
    for (const { indexSequence, count: count3 } of state.tracks) {
      add(indexSequence, "haplotypes", Math.max(count3 ?? 1, 1));
    }
    for (const { indexSequence } of state.reads) {
      add(indexSequence, "reads", 1);
    }
    return [...joints.values()];
  }
  function faceOneWay(state) {
    const joints = jointsOf(state);
    const count2 = state.nodes.length;
    const parts = (turned3, { a, b, crossed }) => (turned3[a] ^ turned3[b] ^ crossed) === 1;
    const changes = (turned3) => joints.reduce((sum, joint) => parts(turned3, joint) ? sum + weigh(joint) : sum, 0);
    const parent = Int32Array.from({ length: count2 }, (_, i) => i);
    const against = new Uint8Array(count2);
    const onReference = new Uint8Array(count2);
    for (const visit of state.tracks[0].indexSequence) {
      parent[Math.abs(visit)] = 0;
      onReference[Math.abs(visit)] = 1;
    }
    const rootOf = (node) => {
      let root = node;
      let turned3 = 0;
      while (parent[root] !== root) {
        turned3 ^= against[root];
        root = parent[root];
      }
      let rest = turned3;
      for (let at2 = node; at2 !== root; ) {
        const next = parent[at2];
        const own = against[at2];
        parent[at2] = root;
        against[at2] = rest;
        rest ^= own;
        at2 = next;
      }
      return { root, turned: turned3 };
    };
    for (const { a, b, crossed } of joints.toSorted((x, y) => weigh(y) - weigh(x))) {
      const from = rootOf(a);
      const to = rootOf(b);
      if (from.root !== to.root) {
        const low = Math.min(from.root, to.root);
        const high = Math.max(from.root, to.root);
        parent[high] = low;
        against[high] = from.turned ^ to.turned ^ crossed;
      }
    }
    const turned2 = Uint8Array.from(parent, (_, node) => rootOf(node).turned);
    const joined = state.nodes.map(() => []);
    for (const joint of joints) {
      joined[joint.a].push(joint);
      joined[joint.b].push(joint);
    }
    for (let round = 0, saved = true; saved && round < ROUNDS3; round += 1) {
      saved = false;
      joined.forEach((around2, node) => {
        const saves = around2.reduce((sum, joint) => parts(turned2, joint) ? sum + weigh(joint) : sum - weigh(joint), 0);
        if (onReference[node] === 0 && saves > 1e-9) {
          turned2[node] ^= 1;
          saved = true;
        }
      });
    }
    const forwardVisits = new Float64Array(count2);
    for (const { indexSequence, count: haplotypes } of state.tracks) {
      for (const visit of indexSequence) {
        const node = Math.abs(visit);
        forwardVisits[rootOf(node).root] += Math.max(haplotypes ?? 1, 1) * (visit > 0 === (turned2[node] === 0) ? 1 : -1);
      }
    }
    turned2.forEach((_, node) => {
      const { root } = rootOf(node);
      if (root !== 0 && forwardVisits[root] < 0) {
        turned2[node] ^= 1;
      }
    });
    if (changes(turned2) >= changes(new Uint8Array(count2)) - 1e-9) {
      return void 0;
    }
    turnNodes(state, turned2);
    return turned2;
  }
  function turnNodes(state, turned2) {
    for (const { sequence, indexSequence } of [...state.tracks, ...state.reads]) {
      indexSequence.forEach((visit, i) => {
        if (turned2[Math.abs(visit)] === 1) {
          sequence[i] = flip(sequence[i]);
          indexSequence[i] = -visit;
        }
      });
    }
    state.nodes.forEach((node, i) => {
      if (turned2[i] === 1) {
        turnNode(node);
      }
    });
  }
  function orientedHaplotypes(state, tracks, ref) {
    var _a;
    const steps2 = referenceSteps2(state, ref);
    const referenceStrands = new Int8Array(state.nodes.length);
    for (const visit of ref.indexSequence) {
      referenceStrands[_a = Math.abs(visit)] || (referenceStrands[_a] = Math.sign(visit));
    }
    const votes = new Float64Array(state.nodes.length);
    const strandOf2 = (node) => referenceStrands[node] || Math.sign(votes[node]);
    const learn = (walk) => {
      for (const visit of walk.indexSequence) {
        votes[Math.abs(visit)] += Math.max(walk.count ?? 1, 1) * Math.sign(visit);
      }
    };
    const oriented = /* @__PURE__ */ new Map([[ref, ref]]);
    const orient = (walk, direction) => {
      const settled = direction >= 0 ? walk : turned(walk);
      oriented.set(walk, settled);
      return settled;
    };
    let left = tracks.filter((walk) => {
      const { agreement, bases } = strandAgreement(state, strandOf2, walk);
      const progress = progressAlong(steps2, walk.indexSequence) - progressAlong(steps2, turned(walk).indexSequence);
      const direction = Math.abs(agreement) === bases ? agreement : progress || agreement;
      if (walk !== ref && direction !== 0) {
        orient(walk, direction);
      }
      return !oriented.has(walk);
    });
    oriented.forEach(learn);
    while (left.length > 0) {
      const settledNow = left.flatMap((walk) => {
        const { agreement } = strandAgreement(state, strandOf2, walk);
        return agreement === 0 ? [] : [orient(walk, agreement)];
      });
      if (settledNow.length === 0) {
        const walk = left.reduce((a, b) => outranks2(state, b, a) ? b : a);
        settledNow.push(orient(walk, compareVisits(turned(walk).indexSequence, walk.indexSequence)));
      }
      settledNow.forEach(learn);
      left = left.filter((walk) => !oriented.has(walk));
    }
    return tracks.map((track) => oriented.get(track) ?? track);
  }
  function turned(walk) {
    return {
      ...walk,
      sequence: walk.sequence.map(flip).reverse(),
      indexSequence: walk.indexSequence.map((visit) => -visit).reverse(),
      isCompletelyReverse: walk.isCompletelyReverse !== true
    };
  }
  var basesOf = (state, walk) => walk.indexSequence.reduce((sum, visit) => sum + state.nodes[Math.abs(visit)].sequenceLength, 0);
  function outranks2(state, a, b) {
    const lowEnd = (walk) => {
      const other = turned(walk).indexSequence;
      return compareVisits(other, walk.indexSequence) >= 0 ? walk.indexSequence : other;
    };
    return (basesOf(state, a) - basesOf(state, b) || compareVisits(lowEnd(b), lowEnd(a))) > 0;
  }
  function strandAgreement(state, strandOf2, walk) {
    return walk.indexSequence.reduce(({ agreement, bases }, visit) => {
      const strand3 = strandOf2(Math.abs(visit));
      const length = Math.max(state.nodes[Math.abs(visit)].sequenceLength, 1);
      return {
        agreement: agreement + length * strand3 * Math.sign(visit),
        bases: bases + length * Math.abs(strand3)
      };
    }, { agreement: 0, bases: 0 });
  }
  function progressAlong(steps2, visits) {
    const shared = visits.map((visit) => steps2[Math.abs(visit)]).filter((options) => options.length > 0);
    const once2 = shared.flatMap((options) => options.length === 1 ? options : []);
    return once2.length > 1 ? once2.at(-1) - once2[0] : chainedProgress(shared);
  }
  function chainedProgress(shared) {
    const nearest = (options, to) => options.reduce((best, step2) => Math.abs(step2 - to) < Math.abs(best - to) ? step2 : best);
    const [first, second] = shared;
    const start = first === void 0 ? 0 : second === void 0 ? first[0] : nearest(first, nearest(second, first[0]));
    const end = shared.slice(1).reduce((step2, options) => nearest(options, step2), start);
    return end - start;
  }
  function compareVisits(a, b) {
    const i = a.findIndex((visit, j) => visit !== b[j]);
    return i === -1 ? 0 : Math.abs(a[i]) - Math.abs(b[i]) || b[i] - a[i];
  }
  function referenceSteps2(state, ref) {
    const steps2 = state.nodes.map(() => []);
    ref.indexSequence.forEach((visit, step2) => {
      steps2[Math.abs(visit)].push(step2);
    });
    return steps2;
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/shapes.js
  var ROUNDING3 = 1e-6;
  function compareTrackByInitialOrdering(trackA, trackB) {
    const pathA = trackA.path;
    const pathB = trackB.path;
    let AIndex = 0;
    let BIndex = 0;
    while (AIndex < pathA.length && BIndex < pathB.length) {
      const a = pathA[AIndex];
      const b = pathB[BIndex];
      const trackAOrder = a.order;
      const trackBOrder = b.order;
      if (trackAOrder === trackBOrder && a.node && b.node) {
        return (b.y ?? 0) - (a.y ?? 0);
      } else if (trackAOrder < trackBOrder) {
        AIndex += 1;
      } else if (trackAOrder > trackBOrder) {
        BIndex += 1;
      } else {
        AIndex += 1;
        BIndex += 1;
      }
    }
    return 0;
  }
  function getImageDimensions(state) {
    const bounds = {
      minX: Infinity,
      maxX: -Infinity,
      minY: Infinity,
      maxY: -Infinity
    };
    const { nodePad, endStub } = state.config.spacing;
    const outline = nodePad + 1;
    const { rectangles, turns: turns2, curves } = state.shapes;
    for (const shapes of [rectangles, turns2, curves]) {
      for (const { xStart, xEnd } of shapes) {
        bounds.minX = Math.min(bounds.minX, xStart, xEnd);
        bounds.maxX = Math.max(bounds.maxX, xStart, xEnd);
      }
    }
    state.nodes.forEach((node) => {
      if (node.x !== void 0) {
        bounds.minX = Math.min(bounds.minX, node.x - outline);
        bounds.maxX = Math.max(bounds.maxX, node.x + endStub + node.pixelWidth);
      }
      if (node.y !== void 0) {
        bounds.minY = Math.min(bounds.minY, node.y - outline);
        bounds.maxY = Math.max(bounds.maxY, node.y + node.contentHeight + outline);
      }
    });
    state.tracks.forEach((track) => {
      track.path.forEach((segment) => {
        const y = segment.y ?? 0;
        bounds.maxY = Math.max(bounds.maxY, y + track.width);
        bounds.minY = Math.min(bounds.minY, y);
      });
    });
    return bounds;
  }
  function readBaseX(state, seg, base) {
    const node = state.nodes[seg.node];
    return clampedXCoordinateOfBaseWithinNode(node, seg.isForward ? base : node.sequenceLength - base);
  }
  function generateSVGShapesFromPath(state) {
    const orderStartX = [];
    const orderEndX = [];
    const { endStub } = state.config.spacing;
    state.nodes.forEach((node) => {
      if (node.x !== void 0) {
        orderStartX[node.order] = node.x;
        orderEndX[node.order] = Math.max(orderEndX[node.order] ?? -Infinity, node.x + node.pixelWidth);
      }
    });
    const reference = state.tracks[0];
    state.tracks.sort(compareTrackByInitialOrdering);
    state.tracks.forEach((track) => {
      const { id, name: name2, type, width, path } = track;
      const rectangle = (xStart2, xEnd, yStart2, isForward) => {
        state.shapes.rectangles.push({
          xStart: Math.min(xStart2, xEnd),
          yStart: yStart2,
          xEnd: Math.max(xStart2, xEnd),
          yEnd: yStart2 + width - 1,
          id,
          name: name2,
          type,
          ...isForward ? {} : { reverse: true }
        });
      };
      const exitX = (seg) => seg.isForward ? orderEndX[seg.order] : orderStartX[seg.order];
      const clear = (order, right) => right ? turnReach(state.turns.right[order]) : -turnReach(state.turns.left[order]);
      const bandX = ({ node }, right) => {
        const { x, pixelWidth } = state.nodes[node];
        return right ? x + pixelWidth : x;
      };
      const beyond = (isForward, xs) => isForward ? maxOf(xs) : minOf(xs);
      const band = state.bandMeta.has(id);
      const last = path[path.length - 1];
      const endX = band ? bandX(last, !last.isForward) : type === "read" ? readBaseX(state, last, track.finalNodeCoverLength ?? 0) : exitX(last) + (last.isForward ? endStub : -endStub);
      const first = path[0];
      let yStart = first.y;
      let xStart = band ? bandX(first, first.isForward) : type === "read" ? readBaseX(state, first, track.firstNodeOffset ?? 0) : first.isForward ? orderStartX[first.order] - endStub : orderEndX[first.order] + endStub;
      for (let i = 1; i < path.length; i += 1) {
        const prev = path[i - 1];
        const seg = path[i];
        if (Math.abs(seg.y - yStart) < ROUNDING3) {
          continue;
        }
        const step2 = seg.order - prev.order;
        const crosses = step2 === 1 || step2 === -1;
        const readEnds = type === "read" && seg === last;
        const xEnd = beyond(prev.isForward, [
          exitX(prev) + (crosses ? clear(prev.order, prev.isForward) : 0),
          xStart,
          ...readEnds && !crosses ? [endX] : []
        ]);
        if (xEnd !== xStart) {
          rectangle(xStart, xEnd, yStart, prev.isForward);
        }
        const yEnd = seg.y;
        if (crosses) {
          const entryX = clear(seg.order, step2 === -1) + (step2 === 1 ? orderStartX[seg.order] : orderEndX[seg.order]);
          const xNext = readEnds ? beyond(step2 === -1, [entryX, endX]) : entryX;
          state.shapes.curves.push({
            xStart: step2 === 1 ? xEnd : xEnd + 1,
            yStart,
            xEnd: step2 === 1 ? xNext + 1 : xNext,
            yEnd,
            width,
            id,
            name: name2,
            type,
            nodeStart: prev.node,
            nodeEnd: seg.node,
            orderStart: prev.order,
            orderEnd: seg.order,
            ...track === reference ? { reference: true } : {}
          });
          xStart = xNext;
        } else {
          generateTurnaround(state, track, prev.isForward ? 1 : -1, { x: xEnd, edge: exitX(prev) }, yStart, yEnd, state.turns.offsets.get(seg));
          xStart = xEnd;
        }
        yStart = yEnd;
      }
      if (!band || endX !== xStart) {
        rectangle(xStart, endX, yStart, last.isForward);
      }
    });
  }
  var ARC = 0.5523;
  function generateTurnaround(state, { width, id, name: name2, type }, dir, { x, edge }, yStart, yEnd, offset) {
    const apex = edge + dir * TURN_START;
    const top = Math.min(yStart, yEnd);
    const bottom = Math.max(yStart, yEnd);
    const round = (radius, y0, y1) => {
      const out = apex + dir * radius;
      const height = Math.min(radius, Math.abs(y1 - y0) / 2);
      const down = Math.sign(y1 - y0) * height;
      const controlX = apex + dir * radius * ARC;
      const turnEnd = (1 - ARC) * down;
      return [
        ` C ${controlX} ${y0} ${out} ${y0 + turnEnd} ${out} ${y0 + down}`,
        ` V ${y1 - down}`,
        ` C ${out} ${y1 - turnEnd} ${controlX} ${y1} ${apex} ${y1}`
      ].join("");
    };
    const inner = offset + TURN_RADIUS;
    const from = dir === 1 ? x : x + 1;
    state.shapes.turns.push({
      path: [
        `M ${from} ${top}`,
        ` H ${apex}`,
        round(inner + width, top, bottom + width),
        ` H ${from}`,
        ` V ${bottom}`,
        ` H ${apex}`,
        round(inner, bottom, top + width),
        ` H ${from}`,
        " Z"
      ].join(""),
      xStart: from,
      yStart: top,
      xEnd: apex + dir * (inner + width),
      yEnd: bottom + width,
      id,
      name: name2,
      type
    });
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/spec.js
  function topologySpec(spec2) {
    const { transform, nodes, tubes, reads } = spec2;
    const kept = { transform, nodes, tubes };
    if (reads?.show !== void 0 || reads?.stat !== void 0) {
      kept.reads = { show: reads.show, stat: reads.stat };
    }
    return kept;
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/layout.js
  var measurements = /* @__PURE__ */ new WeakMap();
  function layoutTopology(inputNodes, inputTracks, inputReads = [], spec2 = {}, host2 = {}) {
    tubeMapSpecOf(spec2);
    tubeMapHostOf(host2);
    const topology = arrangeTopology(inputNodes, inputTracks, inputReads, topologySpec(spec2), { charWidth: host2.charWidth });
    if (topology === void 0) {
      return void 0;
    }
    const everything = place(topology, wholeView(topology), "measure");
    everything.layout.nodes.forEach((node, i) => {
      if (node.order >= 0) {
        topology.nodes[i].x = node.x;
      }
    });
    measurements.set(topology, everything);
    return topology;
  }
  var wholeView = ({ tracks, reads }) => ({
    facet: void 0,
    tracks,
    reads
  });
  function placeSubset(topology, subset, bandIdBase) {
    const measured = measurements.get(topology);
    return measured !== void 0 && holdsEveryHaplotype(subset.facet) && subset.reads.length === topology.reads.length ? measured.layout : place(topology, subset, "topology", bandIdBase, measured).layout;
  }
  function mergeChains(state) {
    mergeNodes(state);
    state.nodeMap = generateNodeMap(state);
    generateNodeWidth(state);
    generateTrackIndexSequences(state, state.tracks);
    generateTrackIndexSequences(state, state.reads);
    return state.nodes.length;
  }
  var ownTracks = (tracks) => structuredClone(tracks).map((track) => {
    const own = {
      ...track,
      sequence: [...track.sequence],
      ...track.sequenceNew && {
        sequenceNew: track.sequenceNew.map((entry2) => ({
          ...entry2,
          mismatches: entry2.mismatches.map((mismatch) => ({ ...mismatch }))
        }))
      }
    };
    delete own.width;
    delete own.haplotypeShare;
    return own;
  });
  var ownNode = ({ name: name2, seq, sequenceLength, boxWidth, merge }) => {
    const bases = seq ?? "";
    const own = {
      name: name2,
      seq: bases,
      sequenceLength: sequenceLength ?? bases.length,
      ...boxWidth !== void 0 && { boxWidth },
      ...merge !== void 0 && { merge },
      members: [name2]
    };
    return own;
  };
  function arrangeTopology(inputNodes, inputTracks, inputReads, spec2, host2) {
    const unread = unreadInput(inputNodes, [...inputTracks, ...inputReads]);
    if (unread !== void 0) {
      throw new Error(unread);
    }
    const state = emptyState(configFrom(spec2, host2));
    if (inputNodes.length === 0 || inputTracks.length === 0) {
      return void 0;
    }
    let index = 0;
    inputNodes.forEach((node) => {
      index += 1;
      state.nodes[index] = ownNode(node);
    });
    const shown2 = inputTracks.filter((track) => track.hidden !== true);
    const steps2 = (track) => track.sequence.length > 0;
    state.tracks = ownTracks(shown2.filter((track) => track.type !== "read" && steps2(track)));
    state.reads = state.config.showReads ? ownTracks(shown2.filter((track) => track.type === "read").concat(inputReads).filter((read) => read.is_secondary !== true && steps2(read))) : [];
    if (state.tracks.length === 0) {
      return void 0;
    }
    for (const track of state.tracks) {
      track.type ?? (track.type = "haplotype");
    }
    for (const read of state.reads) {
      read.type = "read";
    }
    state.trackForRuler = state.tracks.find((track) => track.indexOfFirstBase !== void 0)?.name;
    straightenTrack(state, 0);
    state.nodeMap = generateNodeMap(state);
    generateTrackIndexSequences(state, state.tracks);
    generateTrackIndexSequences(state, state.reads);
    state.tracks = orientedHaplotypes(state, state.tracks, state.tracks[0]);
    reverseReversedReads(state);
    generateTrackIndexSequences(state, state.reads);
    generateNodeWidth(state);
    if (state.config.merge) {
      generateNodeSuccessors(state);
      generateNodeOrder(state);
      mergeChains(state);
    }
    generateNodeSuccessors(state);
    generateNodeDegree(state);
    generateNodeOrder(state);
    switchNodeOrientation(state);
    generateNodeOrder(state);
    stepForward(state);
    const turns2 = turnsDrawn(state);
    const turned2 = faceOneWay(state);
    if (turned2 !== void 0) {
      generateNodeOrder(state);
      stepForward(state);
      if (turnsDrawn(state) >= turns2) {
        turnNodes(state, turned2);
        generateNodeOrder(state);
        stepForward(state);
      }
    }
    reverseReversedReads(state);
    generateTrackIndexSequences(state, state.reads);
    const before = state.nodes.length;
    if (state.config.merge && mergeChains(state) < before) {
      generateNodeSuccessors(state);
      generateNodeDegree(state);
      generateNodeOrder(state);
    }
    stepForward(state);
    return {
      spec: spec2,
      host: host2,
      nodes: state.nodes,
      tracks: state.tracks,
      reads: state.reads,
      nodeMap: state.nodeMap,
      maxOrder: getMaxOrder(state),
      trackForRuler: state.trackForRuler
    };
  }
  var FACET_LABEL_HEIGHT = 30;
  var FACET_GAP = 40;
  function placeFacets(topology, spec2 = {}, host2 = {}) {
    tubeMapSpecOf(spec2);
    tubeMapHostOf(host2);
    const field = spec2.facet?.field;
    const subsets = field === void 0 ? [] : field === "sample" ? facetSamples(topology, spec2, host2) : field === "walk" ? facetWalks(topology, spec2, host2) : facetReads(topology, field, spec2, host2);
    if (subsets.length === 0) {
      const reads = selectReads(topology, readFilter(spec2, host2), void 0);
      const layout = placeSubset(topology, { ...wholeView(topology), reads });
      return {
        panels: [
          {
            layout,
            readCount: reads.length,
            haplotypeCount: haplotypeCount(topology, void 0),
            offsetY: 0
          }
        ],
        bounds: layout.bounds
      };
    }
    let nextBandId = BAND_ID_BASE;
    let everyHaplotypeBandId;
    let bottom = 0;
    const panels = subsets.map((subset, i) => {
      const { facet, reads } = subset;
      const tubes = holdsEveryHaplotype(facet) ? everyHaplotypeBandId ?? (everyHaplotypeBandId = nextBandId) : nextBandId;
      const layout = placeSubset(topology, subset, {
        tubes,
        ...tubes < nextBandId && { reads: nextBandId }
      });
      for (const id of layout.bandMeta.keys()) {
        nextBandId = Math.max(nextBandId, id + 1);
      }
      const offsetY = i === 0 ? 0 : bottom + FACET_GAP + FACET_LABEL_HEIGHT - layout.bounds.minY;
      bottom = offsetY + layout.bounds.maxY;
      return {
        facet,
        readCount: reads.length,
        haplotypeCount: haplotypeCount(topology, facet),
        layout,
        offsetY
      };
    });
    return {
      panels,
      bounds: {
        minX: minOf(panels.map((p) => p.layout.bounds.minX)),
        maxX: maxOf(panels.map((p) => p.layout.bounds.maxX)),
        minY: panels[0].layout.bounds.minY - FACET_LABEL_HEIGHT,
        maxY: bottom
      }
    };
  }
  function place(topology, { facet, tracks, reads }, x, bandIdBase = {}, measured) {
    const busiest = measured?.busiest ?? {};
    const state = emptyState(configFrom(topology.spec, topology.host));
    topology.nodes.forEach((node, i) => {
      state.nodes[i] = { ...node };
    });
    state.tracks = tracks.map((track) => ({ ...track }));
    state.reads = reads.map((read) => ({ ...read }));
    state.nodeMap = topology.nodeMap;
    state.maxOrder = topology.maxOrder;
    state.trackForRuler = topology.trackForRuler;
    const { stats, unstrand } = state.config;
    const haplotypeBandIdBase = bandIdBase.tubes ?? BAND_ID_BASE;
    const reference = stats.tubes === "band" ? laneReference(state) : void 0;
    const haplotypeBands = reference === void 0 ? void 0 : bandHaplotypes(state, reference, {
      firstId: haplotypeBandIdBase,
      busiestElsewhere: busiest.tubes,
      everyHaplotype: holdsEveryHaplotype(facet)
    });
    if (reference !== void 0 && haplotypeBands !== void 0) {
      state.tracks = [reference];
    }
    calculateTrackWidth(state, topology.tracks, reference);
    generateLaneAssignment(state);
    generateReadOnlyNodeAttributes(state);
    const readBands = stats.reads === "band" && state.reads.length > 0 ? buildBands(state, state.reads, "read", {
      firstId: bandIdBase.reads ?? haplotypeBandIdBase + (haplotypeBands?.bands.length ?? 0),
      busiestElsewhere: busiest.reads
    }) : void 0;
    if (readBands !== void 0) {
      state.reads = readBands.bands;
    }
    const banded = {};
    for (const [part, unit, banding] of [
      ["tubes", "haplotype", haplotypeBands],
      ["reads", "read", readBands]
    ]) {
      if (banding !== void 0) {
        reverseReversedReads(state, banding.bands);
        generateTrackIndexSequences(state, banding.bands);
        banded[part] = {
          unit,
          total: banding.total,
          reverse: !unstrand && banding.bands.some((b) => b.is_reverse)
        };
      }
    }
    if (haplotypeBands !== void 0) {
      state.reads = haplotypeBands.bands.concat(state.reads);
    }
    placeReads(state);
    state.tracks = state.tracks.concat(state.reads);
    state.turns = placeTurns(state);
    if (measured !== void 0) {
      const { left, right } = measured.turns;
      state.turns.left = state.turns.left.map((n, i) => Math.min(n, left[i]));
      state.turns.right = state.turns.right.map((n, i) => Math.min(n, right[i]));
    }
    if (x === "measure") {
      generateNodeXCoords(state);
    }
    generateSVGShapesFromPath(state);
    return {
      layout: {
        nodes: state.nodes,
        tracks: state.tracks,
        reads: state.reads,
        nodeMap: state.nodeMap,
        shapes: state.shapes,
        bounds: getImageDimensions(state),
        maxOrder: state.maxOrder,
        trackForRuler: state.trackForRuler,
        bandMeta: state.bandMeta,
        banded
      },
      busiest: { tubes: haplotypeBands?.busiest, reads: readBands?.busiest },
      turns: state.turns
    };
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/geometry.js
  function compareLanes(a, b) {
    return a.yStart - b.yStart || a.yEnd - b.yEnd;
  }
  function curveEnds(curve) {
    return [
      curve.nodeStart ?? -1,
      curve.nodeEnd ?? -1,
      curve.nodeStart === null ? curve.orderStart : -1,
      curve.nodeEnd === null ? curve.orderEnd : -1
    ];
  }
  function compareTuples(a, b) {
    for (let i = 0; i < a.length; i += 1) {
      const d = a[i] - b[i];
      if (d !== 0) {
        return d;
      }
    }
    return 0;
  }
  var STEEP_SHARE = 0.75;
  var MAX_SPREAD = 0.8;
  function spreads(group, groupSpan, gapWidth) {
    const span = Math.min(groupSpan, gapWidth);
    if (span === 0) {
      return group.map(() => 0);
    }
    const floor = group.length > 5 ? 0.4 / group.length : 0;
    const steepSpan = STEEP_SHARE * span;
    const wanted = group.map((c) => {
      const rise = Math.abs(c.yEnd - c.yStart);
      const across = rise / Math.hypot(rise, span) * Math.min(c.width, MAX_SPREAD * steepSpan);
      return Math.max(Math.min(floor, c.width / steepSpan), across / steepSpan);
    });
    const sum = (pick) => wanted.reduce((total, w, i) => total + (pick(group[i]) ? w : 0), 0);
    const reference = sum((c) => c.reference === true);
    const others2 = sum((c) => c.reference !== true);
    const referenceScale = reference > MAX_SPREAD ? MAX_SPREAD / reference : 1;
    const room = MAX_SPREAD - reference * referenceScale;
    const othersScale = others2 > room ? room / others2 : 1;
    return wanted.map((w, i) => w * (group[i].reference ? referenceScale : othersScale));
  }
  function curvePaths(curves, type, { gapWidth = Infinity } = {}) {
    const groupedCurves = groupBy(curves.filter((curve) => curve.type === type), (curve) => curveEnds(curve).join(","));
    groupedCurves.forEach((curveGroup) => {
      curveGroup.sort(compareLanes);
      const first = curveGroup[0];
      const rightward = first.xEnd >= first.xStart;
      const gapStart = (rightward ? maxOf : minOf)(curveGroup.map((c) => c.xStart));
      const gapEnd = (rightward ? minOf : maxOf)(curveGroup.map((c) => c.xEnd));
      const spread2 = spreads(curveGroup, Math.abs(gapEnd - gapStart), gapWidth);
      let adjustValue = 0.5 - spread2.reduce((sum, s) => sum + s, 0) / 2;
      const along = (from, to) => from === to ? "" : ` H ${to}`;
      curveGroup.forEach((curve, i) => {
        const at2 = (share) => gapStart + (gapEnd - gapStart) * (curve.yStart < curve.yEnd ? 1 - share : share);
        const xAdjusted = at2(adjustValue);
        adjustValue += spread2[i];
        const xNextAdjusted = at2(adjustValue);
        const bottomStart = curve.yStart + curve.width;
        const bottomEnd = curve.yEnd + curve.width;
        curve.path = [
          `M ${curve.xStart} ${curve.yStart}`,
          along(curve.xStart, gapStart),
          ` C ${xAdjusted} ${curve.yStart} ${xAdjusted} ${curve.yEnd} ${gapEnd} ${curve.yEnd}`,
          along(gapEnd, curve.xEnd),
          ` V ${bottomEnd}`,
          along(curve.xEnd, gapEnd),
          ` C ${xNextAdjusted} ${bottomEnd} ${xNextAdjusted} ${bottomStart} ${gapStart} ${bottomStart}`,
          along(gapStart, curve.xStart),
          " Z"
        ].join("");
      });
    });
    return [...groupedCurves.values()].sort((a, b) => compareTuples(curveEnds(a[0]), curveEnds(b[0]))).flat();
  }
  function flattenPath(d, steps2 = 16) {
    const tokens2 = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [];
    const points = [];
    let x = 0;
    let y = 0;
    let i = 0;
    const num = () => Number(tokens2[i++]);
    while (i < tokens2.length) {
      const command = tokens2[i++];
      if (command === "M" || command === "L") {
        x = num();
        y = num();
        points.push([x, y]);
      } else if (command === "H") {
        x = num();
        points.push([x, y]);
      } else if (command === "V") {
        y = num();
        points.push([x, y]);
      } else if (command === "C") {
        const [x1, y1, x2, y2, x3, y3] = [
          num(),
          num(),
          num(),
          num(),
          num(),
          num()
        ];
        for (let s = 1; s <= steps2; s += 1) {
          const t = s / steps2;
          const u = 1 - t;
          const a = u * u * u;
          const b = 3 * u * u * t;
          const c = 3 * u * t * t;
          const e = t * t * t;
          points.push([
            a * x + b * x1 + c * x2 + e * x3,
            a * y + b * y1 + c * y2 + e * y3
          ]);
        }
        x = x3;
        y = y3;
      } else if (command === "Q") {
        const [x1, y1, x2, y2] = [num(), num(), num(), num()];
        for (let s = 1; s <= steps2; s += 1) {
          const t = s / steps2;
          const u = 1 - t;
          points.push([
            u * u * x + 2 * u * t * x1 + t * t * x2,
            u * u * y + 2 * u * t * y1 + t * t * y2
          ]);
        }
        x = x2;
        y = y2;
      } else if (command !== "Z") {
        throw new Error(`flattenPath: unsupported path command ${command}`);
      }
    }
    return points;
  }
  function nodeOutlinePath({ x, y, pixelWidth, contentHeight, pad }) {
    const right = x + pixelWidth;
    const bottom = y + contentHeight;
    const [outLeft, outRight] = [x - pad, right + pad];
    const [outTop, outBottom] = [y - pad, bottom + pad];
    return [
      `M ${outLeft} ${y} Q ${outLeft} ${outTop} ${x} ${outTop}`,
      `L ${right} ${outTop} Q ${outRight} ${outTop} ${outRight} ${y}`,
      `L ${outRight} ${bottom} Q ${outRight} ${outBottom} ${right} ${outBottom}`,
      `L ${x} ${outBottom} Q ${outLeft} ${outBottom} ${outLeft} ${bottom}`,
      `L ${outLeft} ${y}`
    ].join(" ");
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/mismatches.js
  function readMismatches(layout) {
    const { nodes, nodeMap } = layout;
    const out = [];
    for (const read of layout.tracks) {
      const entries = read.sequenceNew;
      if (read.type !== "read" || entries === void 0) {
        continue;
      }
      let from = 0;
      for (const entry2 of entries) {
        const nodeIndex = nodeMap.get(forward(entry2.nodeName));
        const node = nodeIndex === void 0 ? void 0 : nodes[nodeIndex];
        let pathIndex = from;
        while (pathIndex < read.path.length && read.path[pathIndex].node !== nodeIndex) {
          pathIndex += 1;
        }
        const segment = read.path[pathIndex];
        if (node === void 0 || segment?.y === void 0) {
          continue;
        }
        from = pathIndex + 1;
        for (const edit of entry2.mismatches) {
          const mm = segment.isForward ? edit : mirroredMismatch(edit, node.sequenceLength);
          const span = mm.type === "deletion" ? mm.length : mm.type === "substitution" ? mm.seq?.length : 0;
          if (span === void 0) {
            continue;
          }
          const x = getXCoordinateOfBaseWithinNode(node, mm.pos);
          const xEnd = getXCoordinateOfBaseWithinNode(node, mm.pos + span);
          if (x === null || xEnd === null) {
            continue;
          }
          out.push({
            type: mm.type,
            readId: read.id,
            x,
            xEnd,
            y: segment.y,
            height: read.width,
            nodeY: node.y,
            seq: mm.seq,
            softClip: mm.type === "insertion" && (pathIndex === 0 && edit.pos === (read.firstNodeOffset ?? 0) || pathIndex === read.path.length - 1 && edit.pos === (read.finalNodeCoverLength ?? 0))
          });
        }
      }
    }
    return out;
  }

  // node_modules/.pnpm/@jbrowse+tubemap-core@10.1.0/node_modules/@jbrowse/tubemap-core/esm/readColors.js
  var FORWARD_READ_COLORS = Object.freeze([
    "#fb6a4a",
    "#ef3b2c",
    "#cb181d",
    "#a50f15"
  ]);
  var REVERSE_READ_COLORS = Object.freeze([
    "#6baed6",
    "#4292c6",
    "#2171b5",
    "#08519c"
  ]);
  function readColor(read) {
    const colors = read.is_reverse ? REVERSE_READ_COLORS : FORWARD_READ_COLORS;
    return colors[read.id % colors.length];
  }

  // tools/bridge.js
  function columns(names) {
    const table = {};
    for (const name2 of names) {
      table[name2] = [];
    }
    return table;
  }
  function pushRow(table, row) {
    for (const key in table) {
      table[key].push(row[key] ?? null);
    }
  }
  var rectPoints = (r) => [
    [r.xStart, r.yStart],
    [r.xEnd + 1, r.yStart],
    [r.xEnd + 1, r.yEnd + 1],
    [r.xStart, r.yEnd + 1]
  ];
  function counted(count2, noun) {
    return `${count2.toLocaleString("en-US")} ${noun}${count2 === 1 ? "" : "s"}`;
  }
  var READ_FACET_NOUNS = { read_group: "read group", sample_name: "sample" };
  function facetLabel(facet, panel2) {
    if (facet.field === "sample") {
      if ("reads" in facet) {
        return `Reads \xB7 ${counted(panel2.readCount, "read")}`;
      }
      const name3 = facet.key === null ? "No PanSN sample" : `Sample ${facet.key}`;
      return `${name3} \xB7 ${counted(panel2.haplotypeCount, "haplotype")}`;
    }
    const noun = READ_FACET_NOUNS[facet.field];
    const name2 = facet.key === null ? `No ${noun}` : `${noun.charAt(0).toUpperCase()}${noun.slice(1)} ${facet.key}`;
    return `${name2} \xB7 ${counted(panel2.readCount, "read")}`;
  }
  function pushVertices(table, points, dy) {
    for (const [x, y] of points) {
      table.x.push(x);
      table.y.push(dy(y));
    }
  }
  function trackShapes(layout, steps2, emit) {
    const { rectangles, curves, turns: turns2 } = layout.shapes;
    for (const type of ["haplotype", "read"]) {
      for (const r of rectangles) {
        if (r.type === type) {
          emit(r.id, type, "rectangle", rectPoints(r), r.reverse === true);
        }
      }
      for (const c of curvePaths(curves, type)) {
        emit(c.id, type, "curve", flattenPath(c.path, steps2));
      }
      for (const t of turns2) {
        if (t.type === type) {
          emit(t.id, type, "turn", flattenPath(t.path, steps2));
        }
      }
    }
  }
  function rulerVisits(layout, emit) {
    if (layout.trackForRuler === void 0) {
      return;
    }
    const track = layout.tracks.find((t) => t.name === layout.trackForRuler);
    const steps2 = track.indexSequence;
    let start = track.indexOfFirstBase ?? 0;
    for (let i = 0; i < steps2.length; i += 1) {
      const step2 = track.isCompletelyReverse ? steps2.length - 1 - i : i;
      const node = layout.nodes[Math.abs(steps2[step2])];
      const [left, right] = nodePixelCoordinatesInX(node);
      emit({
        track: track.name,
        node: node.name,
        start,
        length: node.sequenceLength,
        reverse: isForwardIndex(steps2[step2]) === Boolean(track.isCompletelyReverse),
        left,
        right
      });
      start += node.sequenceLength;
    }
  }
  var LAYOUT_CHAR_WIDTH = 8.401;
  var HOLLOW_FONT_SIZE = 12;
  var HOLLOW_LABELLED_FROM_BP = 1e3;
  function hollowLabel(bp, roomPx) {
    return [hollowMarkText(bp), bpReadout(bp)].find(
      (label) => label.length * HOLLOW_FONT_SIZE * 0.6 <= roomPx
    );
  }
  function hollowPixelWidth(bp) {
    return LAYOUT_CHAR_WIDTH * Math.max(
      Math.log2(Math.max(bp, 2)),
      bp >= HOLLOW_LABELLED_FROM_BP ? hollowMarkText(bp).length : 0
    );
  }
  function hollowBoxed(nodes, hollow, width = {}) {
    return nodes.map(
      (node) => !hollow.has(node.name) ? node : "value" in width ? { ...node, merge: false } : { ...node, boxWidth: hollowPixelWidth(node.sequenceLength ?? 0) }
    );
  }
  function nodePlaces(arranged, nodes) {
    const lengthOf = new Map(nodes.map((n) => [n.name, n.sequenceLength ?? n.seq?.length ?? 0]));
    const places = columns(["node", "from", "to"]);
    for (const node of arranged.nodes) {
      if (node?.x !== void 0) {
        const [left, right] = nodePixelCoordinatesInX(node);
        const members = node.members.map((step2) => ({
          node: step2.replace(/^-/, ""),
          turned: step2.startsWith("-")
        }));
        const total = members.reduce((sum, m) => sum + lengthOf.get(m.node), 0);
        let before = 0;
        for (const { node: name2, turned: turned2 } of members) {
          const at2 = (bp) => left + (total === 0 ? 0 : bp / total * (right - left));
          const ends = [at2(before), at2(before + lengthOf.get(name2))];
          const [from, to] = turned2 ? ends.reverse() : ends;
          pushRow(places, { node: name2, from, to });
          before += lengthOf.get(name2);
        }
      }
    }
    return places;
  }
  function keyStatus(walks = []) {
    return walks.length > 0 && walks.every((walk) => walk.status === "failed") ? "failed" : "tooLarge";
  }
  var inR = (path) => path.replaceAll(".", "$").replace(/\[(\d+)\]/g, (_, i) => `[[${Number(i) + 1}]]`);
  function refusalInR({ path, message }) {
    const part = path.slice(0, path.lastIndexOf("."));
    const keys = part === "reads" ? "data, " : "";
    return `\`${inR(path)}\` ${message.replace(`here: ${part} takes `, () => `here: \`${inR(part)}\` takes ${keys}`).replace(/^takes an object/, "takes a named list")}`;
  }
  function checkSpec(spec2) {
    const { problems } = readTubeMapSpec(spec2);
    if (problems) {
      throw new Error(problems.map(refusalInR).join("; "));
    }
  }
  globalThis.tubemapLayout = function(requestJson) {
    const { nodes, tracks, reads, spec: spec2, steps: steps2, abridged, places } = JSON.parse(requestJson);
    checkSpec(spec2);
    const hollow = new Set(
      nodes.filter((node) => node.lengthOnly === true).map((node) => node.name)
    );
    const boxed = hollowBoxed(nodes, hollow, spec2.nodes?.encoding?.width);
    const arranged = layoutTopology(boxed, tracks, reads, spec2);
    if (arranged === void 0) {
      return JSON.stringify(null);
    }
    const faceted = placeFacets(arranged, spec2);
    const stranded = !(spec2.transform ?? []).some((step2) => step2.type === "unstrand");
    const shapes = columns(["panel", "group", "track_id", "type", "shape", "n", "reverse"]);
    const shapeXY = { x: [], y: [] };
    const trackTable = columns([
      "id",
      "name",
      "type",
      "part",
      "source_track_id",
      "count",
      "width",
      "is_reverse",
      "mapping_quality",
      "sample_name",
      "read_group",
      "band_count",
      "band_label",
      "share",
      "read_color"
    ]);
    const nodeTable = columns([
      "panel",
      "name",
      "x",
      "y",
      "pixel_width",
      "content_height",
      "left",
      "right",
      "seq",
      "sequence_length",
      "order",
      "abridged",
      "label"
    ]);
    const outlines = columns(["panel", "group", "name", "n", "abridged"]);
    const outlineXY = { x: [], y: [] };
    const mismatches = columns([
      "panel",
      "read_id",
      "type",
      "x",
      "x_end",
      "y",
      "height",
      "seq",
      "soft_clip"
    ]);
    const panels = columns(["panel", "label", "top", "bottom", "offset_y", "rule_y"]);
    const ruler = columns(["track", "node", "start", "length", "reverse", "left", "right"]);
    rulerVisits(faceted.panels[0].layout, (row) => pushRow(ruler, row));
    let group = 0;
    const seenTracks = /* @__PURE__ */ new Set();
    faceted.panels.forEach((p, i) => {
      const panel2 = i + 1;
      const { layout, offsetY } = p;
      const dy = (y) => y + offsetY;
      trackShapes(layout, steps2, (id, type, shape2, points, reverse2) => {
        group += 1;
        pushRow(shapes, { panel: panel2, group, track_id: id, type, shape: shape2, n: points.length, reverse: reverse2 });
        pushVertices(shapeXY, points, dy);
      });
      for (const t of layout.tracks) {
        if (seenTracks.has(t.id)) {
          continue;
        }
        seenTracks.add(t.id);
        const band = layout.bandMeta.get(t.id);
        const type = t.type ?? "haplotype";
        const share = t.haplotypeShare;
        const isReverse2 = type === "read" && !stranded ? void 0 : t.is_reverse;
        pushRow(trackTable, {
          id: t.id,
          name: t.name ?? "",
          type,
          // a band of haplotypes is laid out as a read and drawn as a tube
          part: type === "haplotype" || share !== void 0 ? "tubes" : "reads",
          source_track_id: t.sourceTrackID,
          count: t.count,
          width: t.width,
          is_reverse: isReverse2,
          mapping_quality: t.mapping_quality,
          sample_name: t.sample_name,
          read_group: t.read_group,
          band_count: band?.count,
          band_label: band?.label,
          share: share === void 0 ? void 0 : share.count / share.total,
          read_color: type === "read" && share === void 0 ? readColor({ ...t, is_reverse: isReverse2 }) : void 0
        });
      }
      layout.nodes.forEach((n) => {
        if (n.x === void 0) {
          return;
        }
        const [left, right] = nodePixelCoordinatesInX(n);
        const abridgedNode = hollow.has(n.name);
        pushRow(nodeTable, {
          panel: panel2,
          name: n.name,
          x: n.x,
          y: dy(n.y),
          pixel_width: n.pixelWidth,
          content_height: n.contentHeight,
          left,
          right,
          seq: n.seq,
          sequence_length: n.sequenceLength,
          order: n.order,
          abridged: abridgedNode,
          label: abridgedNode ? hollowLabel(n.sequenceLength, n.pixelWidth + 10) : void 0
        });
        group += 1;
        const points = flattenPath(nodeOutlinePath(n), steps2);
        pushRow(outlines, { panel: panel2, group, name: n.name, n: points.length, abridged: abridgedNode });
        pushVertices(outlineXY, points, dy);
      });
      for (const m of readMismatches(layout)) {
        pushRow(mismatches, {
          panel: panel2,
          read_id: m.readId,
          type: m.type,
          x: m.x,
          x_end: m.xEnd,
          y: dy(m.y),
          height: m.height,
          seq: m.seq,
          soft_clip: m.softClip
        });
      }
      const top = dy(layout.bounds.minY);
      pushRow(panels, {
        panel: panel2,
        label: p.facet === void 0 ? null : facetLabel(p.facet, p),
        top,
        bottom: dy(layout.bounds.maxY),
        offset_y: offsetY,
        rule_y: top - FACET_LABEL_HEIGHT - FACET_GAP / 2
      });
    });
    return JSON.stringify({
      bounds: faceted.bounds,
      shapes: { ...shapes, ...shapeXY },
      tracks: trackTable,
      nodes: nodeTable,
      outlines: { ...outlines, ...outlineXY },
      mismatches,
      panels,
      ruler,
      ...places ? { places: nodePlaces(arranged, nodes) } : {},
      length_only: hollow.size > 0 ? {
        key: hollowKeyText("print", keyStatus(abridged?.walks)),
        count: abridged === void 0 ? null : hollowCountText(abridged)
      } : null
    });
  };
})();
