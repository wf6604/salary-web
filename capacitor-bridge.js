(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@capacitor/core/dist/index.js
  var ExceptionCode, CapacitorException, getPlatformId, createCapacitor, initCapacitorGlobal, Capacitor, registerPlugin, WebPlugin, encode, decode, CapacitorCookiesPluginWeb, CapacitorCookies, readBlobAsBase64, normalizeHttpHeaders, buildUrlParams, buildRequestInit, CapacitorHttpPluginWeb, CapacitorHttp;
  var init_dist = __esm({
    "node_modules/@capacitor/core/dist/index.js"() {
      (function(ExceptionCode2) {
        ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
        ExceptionCode2["Unavailable"] = "UNAVAILABLE";
      })(ExceptionCode || (ExceptionCode = {}));
      CapacitorException = class extends Error {
        constructor(message, code, data) {
          super(message);
          this.message = message;
          this.code = code;
          this.data = data;
        }
      };
      getPlatformId = (win) => {
        var _a, _b;
        if (win === null || win === void 0 ? void 0 : win.androidBridge) {
          return "android";
        } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
          return "ios";
        } else {
          return "web";
        }
      };
      createCapacitor = (win) => {
        const capCustomPlatform = win.CapacitorCustomPlatform || null;
        const cap = win.Capacitor || {};
        const Plugins = cap.Plugins = cap.Plugins || {};
        const getPlatform = () => {
          return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
        };
        const isNativePlatform = () => getPlatform() !== "web";
        const isPluginAvailable = (pluginName) => {
          const plugin = registeredPlugins.get(pluginName);
          if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
            return true;
          }
          if (getPluginHeader(pluginName)) {
            return true;
          }
          return false;
        };
        const getPluginHeader = (pluginName) => {
          var _a;
          return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
        };
        const handleError = (err) => win.console.error(err);
        const registeredPlugins = /* @__PURE__ */ new Map();
        const registerPlugin2 = (pluginName, jsImplementations = {}) => {
          const registeredPlugin = registeredPlugins.get(pluginName);
          if (registeredPlugin) {
            console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
            return registeredPlugin.proxy;
          }
          const platform = getPlatform();
          const pluginHeader = getPluginHeader(pluginName);
          let jsImplementation;
          const loadPluginImplementation = async () => {
            if (!jsImplementation && platform in jsImplementations) {
              jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
            } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
              jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
            }
            return jsImplementation;
          };
          const createPluginMethod = (impl, prop) => {
            var _a, _b;
            if (pluginHeader) {
              const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
              if (methodHeader) {
                if (methodHeader.rtype === "promise") {
                  return (options) => cap.nativePromise(pluginName, prop.toString(), options);
                } else {
                  return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
                }
              } else if (impl) {
                return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
              }
            } else if (impl) {
              return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
            } else {
              throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
            }
          };
          const createPluginMethodWrapper = (prop) => {
            let remove;
            const wrapper = (...args) => {
              const p = loadPluginImplementation().then((impl) => {
                const fn = createPluginMethod(impl, prop);
                if (fn) {
                  const p2 = fn(...args);
                  remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                  return p2;
                } else {
                  throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
                }
              });
              if (prop === "addListener") {
                p.remove = async () => remove();
              }
              return p;
            };
            wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
            Object.defineProperty(wrapper, "name", {
              value: prop,
              writable: false,
              configurable: false
            });
            return wrapper;
          };
          const addListener = createPluginMethodWrapper("addListener");
          const removeListener = createPluginMethodWrapper("removeListener");
          const addListenerNative = (eventName, callback) => {
            const call = addListener({ eventName }, callback);
            const remove = async () => {
              const callbackId = await call;
              removeListener({
                eventName,
                callbackId
              }, callback);
            };
            const p = new Promise((resolve2) => call.then(() => resolve2({ remove })));
            p.remove = async () => {
              console.warn(`Using addListener() without 'await' is deprecated.`);
              await remove();
            };
            return p;
          };
          const proxy = new Proxy({}, {
            get(_, prop) {
              switch (prop) {
                // https://github.com/facebook/react/issues/20030
                case "$$typeof":
                  return void 0;
                case "toJSON":
                  return () => ({});
                case "addListener":
                  return pluginHeader ? addListenerNative : addListener;
                case "removeListener":
                  return removeListener;
                default:
                  return createPluginMethodWrapper(prop);
              }
            }
          });
          Plugins[pluginName] = proxy;
          registeredPlugins.set(pluginName, {
            name: pluginName,
            proxy,
            platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
          });
          return proxy;
        };
        if (!cap.convertFileSrc) {
          cap.convertFileSrc = (filePath) => filePath;
        }
        cap.getPlatform = getPlatform;
        cap.handleError = handleError;
        cap.isNativePlatform = isNativePlatform;
        cap.isPluginAvailable = isPluginAvailable;
        cap.registerPlugin = registerPlugin2;
        cap.Exception = CapacitorException;
        cap.DEBUG = !!cap.DEBUG;
        cap.isLoggingEnabled = !!cap.isLoggingEnabled;
        return cap;
      };
      initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
      Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      registerPlugin = Capacitor.registerPlugin;
      WebPlugin = class {
        constructor() {
          this.listeners = {};
          this.retainedEventArguments = {};
          this.windowListeners = {};
        }
        addListener(eventName, listenerFunc) {
          let firstListener = false;
          const listeners = this.listeners[eventName];
          if (!listeners) {
            this.listeners[eventName] = [];
            firstListener = true;
          }
          this.listeners[eventName].push(listenerFunc);
          const windowListener = this.windowListeners[eventName];
          if (windowListener && !windowListener.registered) {
            this.addWindowListener(windowListener);
          }
          if (firstListener) {
            this.sendRetainedArgumentsForEvent(eventName);
          }
          const remove = async () => this.removeListener(eventName, listenerFunc);
          const p = Promise.resolve({ remove });
          return p;
        }
        async removeAllListeners() {
          this.listeners = {};
          for (const listener in this.windowListeners) {
            this.removeWindowListener(this.windowListeners[listener]);
          }
          this.windowListeners = {};
        }
        notifyListeners(eventName, data, retainUntilConsumed) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            if (retainUntilConsumed) {
              let args = this.retainedEventArguments[eventName];
              if (!args) {
                args = [];
              }
              args.push(data);
              this.retainedEventArguments[eventName] = args;
            }
            return;
          }
          listeners.forEach((listener) => listener(data));
        }
        hasListeners(eventName) {
          var _a;
          return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
        }
        registerWindowListener(windowEventName, pluginEventName) {
          this.windowListeners[pluginEventName] = {
            registered: false,
            windowEventName,
            pluginEventName,
            handler: (event) => {
              this.notifyListeners(pluginEventName, event);
            }
          };
        }
        unimplemented(msg = "not implemented") {
          return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
        }
        unavailable(msg = "not available") {
          return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
        }
        async removeListener(eventName, listenerFunc) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            return;
          }
          const index = listeners.indexOf(listenerFunc);
          this.listeners[eventName].splice(index, 1);
          if (!this.listeners[eventName].length) {
            this.removeWindowListener(this.windowListeners[eventName]);
          }
        }
        addWindowListener(handle) {
          window.addEventListener(handle.windowEventName, handle.handler);
          handle.registered = true;
        }
        removeWindowListener(handle) {
          if (!handle) {
            return;
          }
          window.removeEventListener(handle.windowEventName, handle.handler);
          handle.registered = false;
        }
        sendRetainedArgumentsForEvent(eventName) {
          const args = this.retainedEventArguments[eventName];
          if (!args) {
            return;
          }
          delete this.retainedEventArguments[eventName];
          args.forEach((arg) => {
            this.notifyListeners(eventName, arg);
          });
        }
      };
      encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
      decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
      CapacitorCookiesPluginWeb = class extends WebPlugin {
        async getCookies() {
          const cookies = document.cookie;
          const cookieMap = {};
          cookies.split(";").forEach((cookie) => {
            if (cookie.length <= 0)
              return;
            let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
            key = decode(key).trim();
            value = decode(value).trim();
            cookieMap[key] = value;
          });
          return cookieMap;
        }
        async setCookie(options) {
          try {
            const encodedKey = encode(options.key);
            const encodedValue = encode(options.value);
            const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
            const path = (options.path || "/").replace("path=", "");
            const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
            document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async deleteCookie(options) {
          try {
            document.cookie = `${options.key}=; Max-Age=0`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearCookies() {
          try {
            const cookies = document.cookie.split(";") || [];
            for (const cookie of cookies) {
              document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
            }
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearAllCookies() {
          try {
            await this.clearCookies();
          } catch (error) {
            return Promise.reject(error);
          }
        }
      };
      CapacitorCookies = registerPlugin("CapacitorCookies", {
        web: () => new CapacitorCookiesPluginWeb()
      });
      readBlobAsBase64 = async (blob) => new Promise((resolve2, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64String = reader.result;
          resolve2(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      });
      normalizeHttpHeaders = (headers = {}) => {
        const originalKeys = Object.keys(headers);
        const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
        const normalized = loweredKeys.reduce((acc, key, index) => {
          acc[key] = headers[originalKeys[index]];
          return acc;
        }, {});
        return normalized;
      };
      buildUrlParams = (params, shouldEncode = true) => {
        if (!params)
          return null;
        const output = Object.entries(params).reduce((accumulator, entry) => {
          const [key, value] = entry;
          let encodedValue;
          let item;
          if (Array.isArray(value)) {
            item = "";
            value.forEach((str) => {
              encodedValue = shouldEncode ? encodeURIComponent(str) : str;
              item += `${key}=${encodedValue}&`;
            });
            item.slice(0, -1);
          } else {
            encodedValue = shouldEncode ? encodeURIComponent(value) : value;
            item = `${key}=${encodedValue}`;
          }
          return `${accumulator}&${item}`;
        }, "");
        return output.substr(1);
      };
      buildRequestInit = (options, extra = {}) => {
        const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
        const headers = normalizeHttpHeaders(options.headers);
        const type = headers["content-type"] || "";
        if (typeof options.data === "string") {
          output.body = options.data;
        } else if (type.includes("application/x-www-form-urlencoded")) {
          const params = new URLSearchParams();
          for (const [key, value] of Object.entries(options.data || {})) {
            params.set(key, value);
          }
          output.body = params.toString();
        } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
          const form = new FormData();
          if (options.data instanceof FormData) {
            options.data.forEach((value, key) => {
              form.append(key, value);
            });
          } else {
            for (const key of Object.keys(options.data)) {
              form.append(key, options.data[key]);
            }
          }
          output.body = form;
          const headers2 = new Headers(output.headers);
          headers2.delete("content-type");
          output.headers = headers2;
        } else if (type.includes("application/json") || typeof options.data === "object") {
          output.body = JSON.stringify(options.data);
        }
        return output;
      };
      CapacitorHttpPluginWeb = class extends WebPlugin {
        /**
         * Perform an Http request given a set of options
         * @param options Options to build the HTTP request
         */
        async request(options) {
          const requestInit = buildRequestInit(options, options.webFetchExtra);
          const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
          const url = urlParams ? `${options.url}?${urlParams}` : options.url;
          const response = await fetch(url, requestInit);
          const contentType = response.headers.get("content-type") || "";
          let { responseType = "text" } = response.ok ? options : {};
          if (contentType.includes("application/json")) {
            responseType = "json";
          }
          let data;
          let blob;
          switch (responseType) {
            case "arraybuffer":
            case "blob":
              blob = await response.blob();
              data = await readBlobAsBase64(blob);
              break;
            case "json":
              data = await response.json();
              break;
            case "document":
            case "text":
            default:
              data = await response.text();
          }
          const headers = {};
          response.headers.forEach((value, key) => {
            headers[key] = value;
          });
          return {
            data,
            headers,
            status: response.status,
            url: response.url
          };
        }
        /**
         * Perform an Http GET request given a set of options
         * @param options Options to build the HTTP request
         */
        async get(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
        }
        /**
         * Perform an Http POST request given a set of options
         * @param options Options to build the HTTP request
         */
        async post(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
        }
        /**
         * Perform an Http PUT request given a set of options
         * @param options Options to build the HTTP request
         */
        async put(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
        }
        /**
         * Perform an Http PATCH request given a set of options
         * @param options Options to build the HTTP request
         */
        async patch(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
        }
        /**
         * Perform an Http DELETE request given a set of options
         * @param options Options to build the HTTP request
         */
        async delete(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
        }
      };
      CapacitorHttp = registerPlugin("CapacitorHttp", {
        web: () => new CapacitorHttpPluginWeb()
      });
    }
  });

  // node_modules/@capacitor/preferences/dist/esm/web.js
  var web_exports = {};
  __export(web_exports, {
    PreferencesWeb: () => PreferencesWeb
  });
  var PreferencesWeb;
  var init_web = __esm({
    "node_modules/@capacitor/preferences/dist/esm/web.js"() {
      init_dist();
      PreferencesWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.group = "CapacitorStorage";
        }
        async configure({ group }) {
          if (typeof group === "string") {
            this.group = group;
          }
        }
        async get(options) {
          const value = this.impl.getItem(this.applyPrefix(options.key));
          return { value };
        }
        async set(options) {
          this.impl.setItem(this.applyPrefix(options.key), options.value);
        }
        async remove(options) {
          this.impl.removeItem(this.applyPrefix(options.key));
        }
        async keys() {
          const keys = this.rawKeys().map((k) => k.substring(this.prefix.length));
          return { keys };
        }
        async clear() {
          for (const key of this.rawKeys()) {
            this.impl.removeItem(key);
          }
        }
        async migrate() {
          var _a;
          const migrated = [];
          const existing = [];
          const oldprefix = "_cap_";
          const keys = Object.keys(this.impl).filter((k) => k.indexOf(oldprefix) === 0);
          for (const oldkey of keys) {
            const key = oldkey.substring(oldprefix.length);
            const value = (_a = this.impl.getItem(oldkey)) !== null && _a !== void 0 ? _a : "";
            const { value: currentValue } = await this.get({ key });
            if (typeof currentValue === "string") {
              existing.push(key);
            } else {
              await this.set({ key, value });
              migrated.push(key);
            }
          }
          return { migrated, existing };
        }
        async removeOld() {
          const oldprefix = "_cap_";
          const keys = Object.keys(this.impl).filter((k) => k.indexOf(oldprefix) === 0);
          for (const oldkey of keys) {
            this.impl.removeItem(oldkey);
          }
        }
        get impl() {
          return window.localStorage;
        }
        get prefix() {
          return this.group === "NativeStorage" ? "" : `${this.group}.`;
        }
        rawKeys() {
          return Object.keys(this.impl).filter((k) => k.indexOf(this.prefix) === 0);
        }
        applyPrefix(key) {
          return this.prefix + key;
        }
      };
    }
  });

  // node_modules/@capacitor/splash-screen/dist/esm/web.js
  var web_exports2 = {};
  __export(web_exports2, {
    SplashScreenWeb: () => SplashScreenWeb
  });
  var SplashScreenWeb;
  var init_web2 = __esm({
    "node_modules/@capacitor/splash-screen/dist/esm/web.js"() {
      init_dist();
      SplashScreenWeb = class extends WebPlugin {
        async show(_options) {
          return void 0;
        }
        async hide(_options) {
          return void 0;
        }
      };
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/definitions.js
  var Directory, Encoding;
  var init_definitions = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/definitions.js"() {
      (function(Directory2) {
        Directory2["Documents"] = "DOCUMENTS";
        Directory2["Data"] = "DATA";
        Directory2["Library"] = "LIBRARY";
        Directory2["Cache"] = "CACHE";
        Directory2["External"] = "EXTERNAL";
        Directory2["ExternalStorage"] = "EXTERNAL_STORAGE";
        Directory2["ExternalCache"] = "EXTERNAL_CACHE";
        Directory2["LibraryNoCloud"] = "LIBRARY_NO_CLOUD";
        Directory2["Temporary"] = "TEMPORARY";
      })(Directory || (Directory = {}));
      (function(Encoding2) {
        Encoding2["UTF8"] = "utf8";
        Encoding2["ASCII"] = "ascii";
        Encoding2["UTF16"] = "utf16";
      })(Encoding || (Encoding = {}));
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/web.js
  var web_exports3 = {};
  __export(web_exports3, {
    FilesystemWeb: () => FilesystemWeb
  });
  function resolve(path) {
    const posix = path.split("/").filter((item) => item !== ".");
    const newPosix = [];
    posix.forEach((item) => {
      if (item === ".." && newPosix.length > 0 && newPosix[newPosix.length - 1] !== "..") {
        newPosix.pop();
      } else {
        newPosix.push(item);
      }
    });
    return newPosix.join("/");
  }
  function isPathParent(parent, children) {
    parent = resolve(parent);
    children = resolve(children);
    const pathsA = parent.split("/");
    const pathsB = children.split("/");
    return parent !== children && pathsA.every((value, index) => value === pathsB[index]);
  }
  var FilesystemWeb;
  var init_web3 = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/web.js"() {
      init_dist();
      init_definitions();
      FilesystemWeb = class _FilesystemWeb extends WebPlugin {
        constructor() {
          super(...arguments);
          this.DB_VERSION = 1;
          this.DB_NAME = "Disc";
          this._writeCmds = ["add", "put", "delete"];
          this.downloadFile = async (options) => {
            var _a, _b;
            const requestInit = buildRequestInit(options, options.webFetchExtra);
            const response = await fetch(options.url, requestInit);
            let blob;
            if (!options.progress)
              blob = await response.blob();
            else if (!(response === null || response === void 0 ? void 0 : response.body))
              blob = new Blob();
            else {
              const reader = response.body.getReader();
              let bytes = 0;
              const chunks = [];
              const contentType = response.headers.get("content-type");
              const contentLength = parseInt(response.headers.get("content-length") || "0", 10);
              while (true) {
                const { done, value } = await reader.read();
                if (done)
                  break;
                chunks.push(value);
                bytes += (value === null || value === void 0 ? void 0 : value.length) || 0;
                const status = {
                  url: options.url,
                  bytes,
                  contentLength
                };
                this.notifyListeners("progress", status);
              }
              const allChunks = new Uint8Array(bytes);
              let position = 0;
              for (const chunk of chunks) {
                if (typeof chunk === "undefined")
                  continue;
                allChunks.set(chunk, position);
                position += chunk.length;
              }
              blob = new Blob([allChunks.buffer], { type: contentType || void 0 });
            }
            const result = await this.writeFile({
              path: options.path,
              directory: (_a = options.directory) !== null && _a !== void 0 ? _a : void 0,
              recursive: (_b = options.recursive) !== null && _b !== void 0 ? _b : false,
              data: blob
            });
            return { path: result.uri, blob };
          };
        }
        readFileInChunks(_options, _callback) {
          throw this.unavailable("Method not implemented.");
        }
        async initDb() {
          if (this._db !== void 0) {
            return this._db;
          }
          if (!("indexedDB" in window)) {
            throw this.unavailable("This browser doesn't support IndexedDB");
          }
          return new Promise((resolve2, reject) => {
            const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
            request.onupgradeneeded = _FilesystemWeb.doUpgrade;
            request.onsuccess = () => {
              this._db = request.result;
              resolve2(request.result);
            };
            request.onerror = () => reject(request.error);
            request.onblocked = () => {
              console.warn("db blocked");
            };
          });
        }
        static doUpgrade(event) {
          const eventTarget = event.target;
          const db = eventTarget.result;
          switch (event.oldVersion) {
            case 0:
            case 1:
            default: {
              if (db.objectStoreNames.contains("FileStorage")) {
                db.deleteObjectStore("FileStorage");
              }
              const store = db.createObjectStore("FileStorage", { keyPath: "path" });
              store.createIndex("by_folder", "folder");
            }
          }
        }
        async dbRequest(cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx = conn.transaction(["FileStorage"], readFlag);
              const store = tx.objectStore("FileStorage");
              const req = store[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        async dbIndexRequest(indexName, cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx = conn.transaction(["FileStorage"], readFlag);
              const store = tx.objectStore("FileStorage");
              const index = store.index(indexName);
              const req = index[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        getPath(directory, uriPath) {
          const cleanedUriPath = uriPath !== void 0 ? uriPath.replace(/^[/]+|[/]+$/g, "") : "";
          let fsPath = "";
          if (directory !== void 0)
            fsPath += "/" + directory;
          if (uriPath !== "")
            fsPath += "/" + cleanedUriPath;
          return fsPath;
        }
        async clear() {
          const conn = await this.initDb();
          const tx = conn.transaction(["FileStorage"], "readwrite");
          const store = tx.objectStore("FileStorage");
          store.clear();
        }
        /**
         * Read a file from disk
         * @param options options for the file read
         * @return a promise that resolves with the read file data result
         */
        async readFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          return { data: entry.content ? entry.content : "" };
        }
        /**
         * Write a file to disk in the specified location on device
         * @param options options for the file write
         * @return a promise that resolves with the file write result
         */
        async writeFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const doRecursive = options.recursive;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: doRecursive
              });
            }
          }
          if (!encoding && !(data instanceof Blob)) {
            data = data.indexOf(",") >= 0 ? data.split(",")[1] : data;
            if (!this.isBase64String(data))
              throw Error("The supplied data is not valid base64 content.");
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data instanceof Blob ? data.size : data.length,
            ctime: now,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
          return {
            uri: pathObj.path
          };
        }
        /**
         * Append to a file on disk in the specified location on device
         * @param options options for the file append
         * @return a promise that resolves with the file write result
         */
        async appendFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const now = Date.now();
          let ctime = now;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: true
              });
            }
          }
          if (!encoding && !this.isBase64String(data))
            throw Error("The supplied data is not valid base64 content.");
          if (occupiedEntry !== void 0) {
            if (occupiedEntry.content instanceof Blob) {
              throw Error("The occupied entry contains a Blob object which cannot be appended to.");
            }
            if (occupiedEntry.content !== void 0 && !encoding) {
              data = btoa(atob(occupiedEntry.content) + atob(data));
            } else {
              data = occupiedEntry.content + data;
            }
            ctime = occupiedEntry.ctime;
          }
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data.length,
            ctime,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Delete a file from disk
         * @param options options for the file delete
         * @return a promise that resolves with the deleted file data result
         */
        async deleteFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          if (entries.length !== 0)
            throw Error("Folder is not empty.");
          await this.dbRequest("delete", [path]);
        }
        /**
         * Create a directory.
         * @param options options for the mkdir
         * @return a promise that resolves with the mkdir result
         */
        async mkdir(options) {
          const path = this.getPath(options.directory, options.path);
          const doRecursive = options.recursive;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const depth = (path.match(/\//g) || []).length;
          const parentEntry = await this.dbRequest("get", [parentPath]);
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (depth === 1)
            throw Error("Cannot create Root directory");
          if (occupiedEntry !== void 0)
            throw Error("Current directory does already exist.");
          if (!doRecursive && depth !== 2 && parentEntry === void 0)
            throw Error("Parent directory must exist");
          if (doRecursive && depth !== 2 && parentEntry === void 0) {
            const parentArgPath = parentPath.substr(parentPath.indexOf("/", 1));
            await this.mkdir({
              path: parentArgPath,
              directory: options.directory,
              recursive: doRecursive
            });
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "directory",
            size: 0,
            ctime: now,
            mtime: now
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Remove a directory
         * @param options the options for the directory remove
         */
        async rmdir(options) {
          const { path, directory, recursive } = options;
          const fullPath = this.getPath(directory, path);
          const entry = await this.dbRequest("get", [fullPath]);
          if (entry === void 0)
            throw Error("Folder does not exist.");
          if (entry.type !== "directory")
            throw Error("Requested path is not a directory");
          const readDirResult = await this.readdir({ path, directory });
          if (readDirResult.files.length !== 0 && !recursive)
            throw Error("Folder is not empty");
          for (const entry2 of readDirResult.files) {
            const entryPath = `${path}/${entry2.name}`;
            const entryObj = await this.stat({ path: entryPath, directory });
            if (entryObj.type === "file") {
              await this.deleteFile({ path: entryPath, directory });
            } else {
              await this.rmdir({ path: entryPath, directory, recursive });
            }
          }
          await this.dbRequest("delete", [fullPath]);
        }
        /**
         * Return a list of files from the directory (not recursive)
         * @param options the options for the readdir operation
         * @return a promise that resolves with the readdir directory listing result
         */
        async readdir(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (options.path !== "" && entry === void 0)
            throw Error("Folder does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          const files = await Promise.all(entries.map(async (e) => {
            let subEntry = await this.dbRequest("get", [e]);
            if (subEntry === void 0) {
              subEntry = await this.dbRequest("get", [e + "/"]);
            }
            return {
              name: e.substring(path.length + 1),
              type: subEntry.type,
              size: subEntry.size,
              ctime: subEntry.ctime,
              mtime: subEntry.mtime,
              uri: subEntry.path
            };
          }));
          return { files };
        }
        /**
         * Return full File URI for a path and directory
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async getUri(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          return {
            uri: (entry === null || entry === void 0 ? void 0 : entry.path) || path
          };
        }
        /**
         * Return data about a file
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async stat(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          if (entry === void 0)
            throw Error("Entry does not exist.");
          return {
            name: entry.path.substring(path.length + 1),
            type: entry.type,
            size: entry.size,
            ctime: entry.ctime,
            mtime: entry.mtime,
            uri: entry.path
          };
        }
        /**
         * Rename a file or directory
         * @param options the options for the rename operation
         * @return a promise that resolves with the rename result
         */
        async rename(options) {
          await this._copy(options, true);
          return;
        }
        /**
         * Copy a file or directory
         * @param options the options for the copy operation
         * @return a promise that resolves with the copy result
         */
        async copy(options) {
          return this._copy(options, false);
        }
        async requestPermissions() {
          return { publicStorage: "granted" };
        }
        async checkPermissions() {
          return { publicStorage: "granted" };
        }
        /**
         * Function that can perform a copy or a rename
         * @param options the options for the rename operation
         * @param doRename whether to perform a rename or copy operation
         * @return a promise that resolves with the result
         */
        async _copy(options, doRename = false) {
          let { toDirectory } = options;
          const { to, from, directory: fromDirectory } = options;
          if (!to || !from) {
            throw Error("Both to and from must be provided");
          }
          if (!toDirectory) {
            toDirectory = fromDirectory;
          }
          const fromPath = this.getPath(fromDirectory, from);
          const toPath = this.getPath(toDirectory, to);
          if (fromPath === toPath) {
            return {
              uri: toPath
            };
          }
          if (isPathParent(fromPath, toPath)) {
            throw Error("To path cannot contain the from path");
          }
          let toObj;
          try {
            toObj = await this.stat({
              path: to,
              directory: toDirectory
            });
          } catch (e) {
            const toPathComponents = to.split("/");
            toPathComponents.pop();
            const toPath2 = toPathComponents.join("/");
            if (toPathComponents.length > 0) {
              const toParentDirectory = await this.stat({
                path: toPath2,
                directory: toDirectory
              });
              if (toParentDirectory.type !== "directory") {
                throw new Error("Parent directory of the to path is a file");
              }
            }
          }
          if (toObj && toObj.type === "directory") {
            throw new Error("Cannot overwrite a directory with a file");
          }
          const fromObj = await this.stat({
            path: from,
            directory: fromDirectory
          });
          const updateTime = async (path, ctime2, mtime) => {
            const fullPath = this.getPath(toDirectory, path);
            const entry = await this.dbRequest("get", [fullPath]);
            entry.ctime = ctime2;
            entry.mtime = mtime;
            await this.dbRequest("put", [entry]);
          };
          const ctime = fromObj.ctime ? fromObj.ctime : Date.now();
          switch (fromObj.type) {
            // The "from" object is a file
            case "file": {
              const file = await this.readFile({
                path: from,
                directory: fromDirectory
              });
              if (doRename) {
                await this.deleteFile({
                  path: from,
                  directory: fromDirectory
                });
              }
              let encoding;
              if (!(file.data instanceof Blob) && !this.isBase64String(file.data)) {
                encoding = Encoding.UTF8;
              }
              const writeResult = await this.writeFile({
                path: to,
                directory: toDirectory,
                data: file.data,
                encoding
              });
              if (doRename) {
                await updateTime(to, ctime, fromObj.mtime);
              }
              return writeResult;
            }
            case "directory": {
              if (toObj) {
                throw Error("Cannot move a directory over an existing object");
              }
              try {
                await this.mkdir({
                  path: to,
                  directory: toDirectory,
                  recursive: false
                });
                if (doRename) {
                  await updateTime(to, ctime, fromObj.mtime);
                }
              } catch (e) {
              }
              const contents = (await this.readdir({
                path: from,
                directory: fromDirectory
              })).files;
              for (const filename of contents) {
                await this._copy({
                  from: `${from}/${filename.name}`,
                  to: `${to}/${filename.name}`,
                  directory: fromDirectory,
                  toDirectory
                }, doRename);
              }
              if (doRename) {
                await this.rmdir({
                  path: from,
                  directory: fromDirectory
                });
              }
            }
          }
          return {
            uri: toPath
          };
        }
        isBase64String(str) {
          try {
            return btoa(atob(str)) == str;
          } catch (err) {
            return false;
          }
        }
      };
      FilesystemWeb._debug = true;
    }
  });

  // node_modules/@capacitor/share/dist/esm/web.js
  var web_exports4 = {};
  __export(web_exports4, {
    ShareWeb: () => ShareWeb
  });
  var ShareWeb;
  var init_web4 = __esm({
    "node_modules/@capacitor/share/dist/esm/web.js"() {
      init_dist();
      ShareWeb = class extends WebPlugin {
        async canShare() {
          if (typeof navigator === "undefined" || !navigator.share) {
            return { value: false };
          } else {
            return { value: true };
          }
        }
        async share(options) {
          if (typeof navigator === "undefined" || !navigator.share) {
            throw this.unavailable("Share API not available in this browser");
          }
          await navigator.share({
            title: options.title,
            text: options.text,
            url: options.url
          });
          return {};
        }
      };
    }
  });

  // node_modules/@capacitor/app/dist/esm/web.js
  var web_exports5 = {};
  __export(web_exports5, {
    AppWeb: () => AppWeb
  });
  var AppWeb;
  var init_web5 = __esm({
    "node_modules/@capacitor/app/dist/esm/web.js"() {
      init_dist();
      AppWeb = class extends WebPlugin {
        constructor() {
          super();
          this.handleVisibilityChange = () => {
            const data = {
              isActive: document.hidden !== true
            };
            this.notifyListeners("appStateChange", data);
            if (document.hidden) {
              this.notifyListeners("pause", null);
            } else {
              this.notifyListeners("resume", null);
            }
          };
          document.addEventListener("visibilitychange", this.handleVisibilityChange, false);
        }
        exitApp() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getInfo() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getLaunchUrl() {
          return { url: "" };
        }
        async getState() {
          return { isActive: document.hidden !== true };
        }
        async minimizeApp() {
          throw this.unimplemented("Not implemented on web.");
        }
        async toggleBackButtonHandler() {
          throw this.unimplemented("Not implemented on web.");
        }
      };
    }
  });

  // node_modules/@capgo/capacitor-native-biometric/dist/esm/definitions.js
  var BiometryType, AuthenticationStrength, BiometricAuthError;
  var init_definitions2 = __esm({
    "node_modules/@capgo/capacitor-native-biometric/dist/esm/definitions.js"() {
      (function(BiometryType2) {
        BiometryType2[BiometryType2["NONE"] = 0] = "NONE";
        BiometryType2[BiometryType2["TOUCH_ID"] = 1] = "TOUCH_ID";
        BiometryType2[BiometryType2["FACE_ID"] = 2] = "FACE_ID";
        BiometryType2[BiometryType2["FINGERPRINT"] = 3] = "FINGERPRINT";
        BiometryType2[BiometryType2["FACE_AUTHENTICATION"] = 4] = "FACE_AUTHENTICATION";
        BiometryType2[BiometryType2["IRIS_AUTHENTICATION"] = 5] = "IRIS_AUTHENTICATION";
        BiometryType2[BiometryType2["MULTIPLE"] = 6] = "MULTIPLE";
      })(BiometryType || (BiometryType = {}));
      (function(AuthenticationStrength2) {
        AuthenticationStrength2[AuthenticationStrength2["NONE"] = 0] = "NONE";
        AuthenticationStrength2[AuthenticationStrength2["STRONG"] = 1] = "STRONG";
        AuthenticationStrength2[AuthenticationStrength2["WEAK"] = 2] = "WEAK";
      })(AuthenticationStrength || (AuthenticationStrength = {}));
      (function(BiometricAuthError2) {
        BiometricAuthError2[BiometricAuthError2["UNKNOWN_ERROR"] = 0] = "UNKNOWN_ERROR";
        BiometricAuthError2[BiometricAuthError2["BIOMETRICS_UNAVAILABLE"] = 1] = "BIOMETRICS_UNAVAILABLE";
        BiometricAuthError2[BiometricAuthError2["USER_LOCKOUT"] = 2] = "USER_LOCKOUT";
        BiometricAuthError2[BiometricAuthError2["BIOMETRICS_NOT_ENROLLED"] = 3] = "BIOMETRICS_NOT_ENROLLED";
        BiometricAuthError2[BiometricAuthError2["USER_TEMPORARY_LOCKOUT"] = 4] = "USER_TEMPORARY_LOCKOUT";
        BiometricAuthError2[BiometricAuthError2["AUTHENTICATION_FAILED"] = 10] = "AUTHENTICATION_FAILED";
        BiometricAuthError2[BiometricAuthError2["APP_CANCEL"] = 11] = "APP_CANCEL";
        BiometricAuthError2[BiometricAuthError2["INVALID_CONTEXT"] = 12] = "INVALID_CONTEXT";
        BiometricAuthError2[BiometricAuthError2["NOT_INTERACTIVE"] = 13] = "NOT_INTERACTIVE";
        BiometricAuthError2[BiometricAuthError2["PASSCODE_NOT_SET"] = 14] = "PASSCODE_NOT_SET";
        BiometricAuthError2[BiometricAuthError2["SYSTEM_CANCEL"] = 15] = "SYSTEM_CANCEL";
        BiometricAuthError2[BiometricAuthError2["USER_CANCEL"] = 16] = "USER_CANCEL";
        BiometricAuthError2[BiometricAuthError2["USER_FALLBACK"] = 17] = "USER_FALLBACK";
      })(BiometricAuthError || (BiometricAuthError = {}));
    }
  });

  // node_modules/@capgo/capacitor-native-biometric/dist/esm/web.js
  var web_exports6 = {};
  __export(web_exports6, {
    NativeBiometricWeb: () => NativeBiometricWeb
  });
  var NativeBiometricWeb;
  var init_web6 = __esm({
    "node_modules/@capgo/capacitor-native-biometric/dist/esm/web.js"() {
      init_dist();
      init_definitions2();
      NativeBiometricWeb = class extends WebPlugin {
        constructor() {
          super();
        }
        isAvailable() {
          return Promise.resolve({
            isAvailable: false,
            authenticationStrength: AuthenticationStrength.NONE,
            biometryType: BiometryType.NONE,
            deviceIsSecure: false,
            strongBiometryIsAvailable: false
          });
        }
        async addListener(_eventName, _listener) {
          return {
            remove: async () => {
            }
          };
        }
        verifyIdentity(_options) {
          console.log("verifyIdentity", _options);
          throw new Error("Biometric authentication is not available on web platform.");
        }
        getCredentials(_options) {
          console.log("getCredentials", _options);
          throw new Error("Credential storage is not available on web platform.");
        }
        setCredentials(_options) {
          console.log("setCredentials", _options);
          throw new Error("Credential storage is not available on web platform.");
        }
        deleteCredentials(_options) {
          console.log("deleteCredentials", _options);
          throw new Error("Credential storage is not available on web platform.");
        }
        isCredentialsSaved(_options) {
          console.log("isCredentialsSaved", _options);
          return Promise.resolve({ isSaved: false });
        }
        async getPluginVersion() {
          return { version: "web" };
        }
      };
    }
  });

  // node_modules/@capacitor/preferences/dist/esm/index.js
  init_dist();
  var Preferences = registerPlugin("Preferences", {
    web: () => Promise.resolve().then(() => (init_web(), web_exports)).then((m) => new m.PreferencesWeb())
  });

  // src/storage-keys.ts
  var storage_keys_exports = {};
  __export(storage_keys_exports, {
    BACKUP_REMIND_KEY: () => BACKUP_REMIND_KEY,
    EMPLOYMENT_KEY: () => EMPLOYMENT_KEY,
    EXTRA_DEDUCT_KEY: () => EXTRA_DEDUCT_KEY,
    FUND_COMPANY_KEY: () => FUND_COMPANY_KEY,
    KEY_PREFIX: () => KEY_PREFIX,
    LAST_BACKUP_KEY: () => LAST_BACKUP_KEY,
    LEGACY_V6_CUR: () => LEGACY_V6_CUR,
    LEGACY_V6_KEY: () => LEGACY_V6_KEY,
    LOCK_DISABLED_KEY: () => LOCK_DISABLED_KEY,
    LOCK_FAIL_KEY: () => LOCK_FAIL_KEY,
    LOCK_INIT_KEY: () => LOCK_INIT_KEY,
    LOCK_KEY: () => LOCK_KEY,
    MIGRATION_KEY: () => MIGRATION_KEY,
    OTHER_INCOME_KEY: () => OTHER_INCOME_KEY,
    OT_DATA_KEY: () => OT_DATA_KEY,
    RECONCILE_KEY: () => RECONCILE_KEY,
    SAVING_GOAL_KEY: () => SAVING_GOAL_KEY,
    SOCIAL_PARAMS_KEY: () => SOCIAL_PARAMS_KEY,
    STORAGE_CURRENT: () => STORAGE_CURRENT,
    STORAGE_PREFIX: () => STORAGE_PREFIX,
    TAX_CALIB_KEY: () => TAX_CALIB_KEY,
    UI_PREFS_KEY: () => UI_PREFS_KEY,
    UPDATE_LAST_CHECK_KEY: () => UPDATE_LAST_CHECK_KEY,
    UPDATE_SKIP_KEY: () => UPDATE_SKIP_KEY,
    WEATHER_CACHE_KEY: () => WEATHER_CACHE_KEY,
    WORK_STATUS_KEY: () => WORK_STATUS_KEY
  });
  var STORAGE_PREFIX = "salary_calc_sz_v7_";
  var STORAGE_CURRENT = "salary_calc_sz_current_ym_v7";
  var LEGACY_V6_KEY = "salary_calc_sz_v6_";
  var LEGACY_V6_CUR = "salary_calc_sz_current_ym_v6";
  var WORK_STATUS_KEY = "salary_calc_sz_work_status_v1";
  var OT_DATA_KEY = "salary_calc_sz_ot_v1";
  var LOCK_KEY = "salary_calc_lock_pwd_v1";
  var LOCK_FAIL_KEY = "salary_calc_lock_fail_v1";
  var LOCK_INIT_KEY = "salary_calc_lock_init_v1";
  var LOCK_DISABLED_KEY = "salary_calc_lock_disabled_v1";
  var SOCIAL_PARAMS_KEY = "salary_calc_sz_social_params_v1";
  var EMPLOYMENT_KEY = "salary_calc_sz_employment_v1";
  var EXTRA_DEDUCT_KEY = "salary_calc_sz_extra_deduct_v1";
  var FUND_COMPANY_KEY = "salary_calc_sz_fund_company_v1";
  var TAX_CALIB_KEY = "salary_calc_tax_calib_v1";
  var WEATHER_CACHE_KEY = "salary_calc_sz_weather_v2";
  var LAST_BACKUP_KEY = "salary_calc_last_backup_v1";
  var BACKUP_REMIND_KEY = "salary_calc_backup_remind_v1";
  var UI_PREFS_KEY = "salary_calc_ui_prefs_v1";
  var RECONCILE_KEY = "salary_calc_reconcile_v1";
  var UPDATE_LAST_CHECK_KEY = "salary_calc_update_last_check_v1";
  var UPDATE_SKIP_KEY = "salary_calc_update_skip_v1";
  var MIGRATION_KEY = "salary_calc_migrated_v1";
  var KEY_PREFIX = "salary_calc";
  var SAVING_GOAL_KEY = "salary_calc_saving_goal_v1";
  var OTHER_INCOME_KEY = "salary_calc_other_income_v1";

  // src/app-store.ts
  var MEMORY = {};
  var DIRTY = {};
  var CRITICAL = {};
  var WRITE_DELAY = 400;
  var flushTimer = null;
  var migrationDone = false;
  async function migrateFromLocalStorage() {
    if (migrationDone) {
      return;
    }
    migrationDone = true;
    try {
      if (typeof localStorage === "undefined" || !localStorage) {
        return;
      }
      if (localStorage.getItem(MIGRATION_KEY)) {
        return;
      }
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.indexOf(KEY_PREFIX) === 0) {
          const value = localStorage.getItem(key);
          if (value !== null) {
            MEMORY[key] = value;
          }
        }
      }
      const keys = Object.keys(MEMORY);
      for (let j = 0; j < keys.length; j++) {
        const k = keys[j];
        try {
          await Preferences.set({ key: k, value: MEMORY[k] });
        } catch (e) {
        }
      }
      await Preferences.set({ key: MIGRATION_KEY, value: "1" });
    } catch (e) {
    }
  }
  async function flush() {
    flushTimer = null;
    const batch = {};
    let queued = 0;
    for (const k in DIRTY) {
      if (Object.prototype.hasOwnProperty.call(DIRTY, k)) {
        batch[k] = DIRTY[k];
        delete DIRTY[k];
        queued++;
      }
    }
    if (queued === 0) {
      return;
    }
    const writes = [];
    const keys = Object.keys(batch);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const v = batch[k];
      writes.push(
        (async () => {
          try {
            if (v === null) {
              await Preferences.remove({ key: k });
            } else {
              await Preferences.set({ key: k, value: v });
            }
          } catch (e) {
          }
        })()
      );
    }
    await Promise.all(writes);
  }
  function scheduleFlush() {
    if (flushTimer) {
      clearTimeout(flushTimer);
    }
    flushTimer = setTimeout(() => {
      flush();
    }, WRITE_DELAY);
  }
  var AppStore = {
    /**
     * Load all existing data into the memory cache and run one-time migration.
     * MUST be awaited before the app bootstraps (see bootstrap in index.html).
     */
    async preload() {
      await migrateFromLocalStorage();
      try {
        const { keys } = await Preferences.keys();
        const all = keys || [];
        for (let i = 0; i < all.length; i++) {
          const k = all[i];
          try {
            const { value } = await Preferences.get({ key: k });
            if (value !== null && value !== void 0) {
              MEMORY[k] = value;
            }
          } catch (e) {
          }
        }
      } catch (e) {
      }
    },
    /** Synchronous read from the memory cache. Returns null when missing. */
    getSync(key) {
      if (Object.prototype.hasOwnProperty.call(MEMORY, key)) {
        return MEMORY[key];
      }
      return null;
    },
    /** Asynchronous read (resolves with the cached value). */
    async get(key) {
      return AppStore.getSync(key);
    },
    /**
     * Write a value. The in-memory cache is updated synchronously.
     *
     * By default persistence is debounced, which is right for high-frequency
     * writes (salary fields, calendar taps). Pass `{ immediate: true }` for data
     * that must survive an immediate process kill — the lock password above all,
     * because the WebView is frozen as soon as the app goes to the background and
     * a pending debounce timer never fires.
     */
    set(key, value, opts) {
      const v = String(value);
      MEMORY[key] = v;
      if (opts && opts.immediate) {
        delete DIRTY[key];
        CRITICAL[key] = true;
        Preferences.set({ key, value: v }).catch(() => {
        });
        return;
      }
      DIRTY[key] = v;
      scheduleFlush();
    },
    /**
     * Persist a value and await the disk write. Unlike `set`, this settles only
     * once Preferences has acknowledged — use it when the caller must know the
     * data is durable (e.g. right after storing the password).
     */
    async setNow(key, value) {
      const v = String(value);
      MEMORY[key] = v;
      delete DIRTY[key];
      CRITICAL[key] = true;
      try {
        await Preferences.set({ key, value: v });
      } catch (e) {
        DIRTY[key] = v;
      }
    },
    /** Remove a value. Updates the cache synchronously and persists on a debounce. */
    remove(key) {
      if (Object.prototype.hasOwnProperty.call(MEMORY, key)) {
        delete MEMORY[key];
      }
      delete CRITICAL[key];
      DIRTY[key] = null;
      scheduleFlush();
    },
    /** Synchronous list of all known keys (from the memory cache). */
    keys() {
      return Object.keys(MEMORY);
    },
    /**
     * Flush any pending writes immediately and await them. Called on app
     * background/pause so nothing is left in the debounce queue when the WebView
     * may be frozen or reclaimed.
     */
    async flushNow() {
      if (flushTimer) {
        clearTimeout(flushTimer);
        flushTimer = null;
      }
      for (const k in CRITICAL) {
        delete CRITICAL[k];
      }
      await flush();
    }
  };

  // src/native-bridge.ts
  init_dist();

  // node_modules/@capacitor/status-bar/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor/status-bar/dist/esm/definitions.js
  var Style;
  (function(Style2) {
    Style2["Dark"] = "DARK";
    Style2["Light"] = "LIGHT";
    Style2["Default"] = "DEFAULT";
  })(Style || (Style = {}));
  var Animation;
  (function(Animation2) {
    Animation2["None"] = "NONE";
    Animation2["Slide"] = "SLIDE";
    Animation2["Fade"] = "FADE";
  })(Animation || (Animation = {}));

  // node_modules/@capacitor/status-bar/dist/esm/index.js
  var StatusBar = registerPlugin("StatusBar");

  // node_modules/@capacitor/splash-screen/dist/esm/index.js
  init_dist();
  var SplashScreen = registerPlugin("SplashScreen", {
    web: () => Promise.resolve().then(() => (init_web2(), web_exports2)).then((m) => new m.SplashScreenWeb())
  });

  // node_modules/@capacitor/filesystem/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor/synapse/dist/synapse.mjs
  function s(t) {
    t.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(e, n) {
          return new Proxy({}, {
            get(w, o) {
              return (c, p, r) => {
                const i = t.Capacitor.Plugins[n];
                if (i === void 0) {
                  r(new Error(`Capacitor plugin ${n} not found`));
                  return;
                }
                if (typeof i[o] != "function") {
                  r(new Error(`Method ${o} not found in Capacitor plugin ${n}`));
                  return;
                }
                (async () => {
                  try {
                    const a = await i[o](c);
                    p(a);
                  } catch (a) {
                    r(a);
                  }
                })();
              };
            }
          });
        }
      }
    );
  }
  function u(t) {
    t.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(e, n) {
          return t.cordova.plugins[n];
        }
      }
    );
  }
  function f(t = false) {
    typeof window > "u" || (window.CapacitorUtils = window.CapacitorUtils || {}, window.Capacitor !== void 0 && !t ? s(window) : window.cordova !== void 0 && u(window));
  }

  // node_modules/@capacitor/filesystem/dist/esm/index.js
  init_definitions();
  var Filesystem = registerPlugin("Filesystem", {
    web: () => Promise.resolve().then(() => (init_web3(), web_exports3)).then((m) => new m.FilesystemWeb())
  });
  f();

  // node_modules/@capacitor/share/dist/esm/index.js
  init_dist();
  var Share = registerPlugin("Share", {
    web: () => Promise.resolve().then(() => (init_web4(), web_exports4)).then((m) => new m.ShareWeb())
  });

  // node_modules/@capacitor/app/dist/esm/index.js
  init_dist();
  var App = registerPlugin("App", {
    web: () => Promise.resolve().then(() => (init_web5(), web_exports5)).then((m) => new m.AppWeb())
  });

  // node_modules/@capgo/capacitor-native-biometric/dist/esm/index.js
  init_dist();
  init_definitions2();
  var NativeBiometric = registerPlugin("NativeBiometric", {
    web: () => Promise.resolve().then(() => (init_web6(), web_exports6)).then((m) => new m.NativeBiometricWeb())
  });

  // src/native-bridge.ts
  function isNative() {
    try {
      return Capacitor.isNativePlatform();
    } catch (e) {
      return false;
    }
  }
  function errText(e) {
    if (!e) {
      return "unknown";
    }
    if (typeof e === "string") {
      return e;
    }
    const anyErr = e;
    return anyErr.message || anyErr.errorMessage || anyErr.code || String(e);
  }
  var lifecycleSubscribers = {
    resume: [],
    pause: []
  };
  var lifecycleListenersReady = false;
  var appActive = true;
  function dispatchResume() {
    const subs = lifecycleSubscribers.resume.slice();
    for (let i = 0; i < subs.length; i++) {
      try {
        subs[i]();
      } catch (e) {
      }
    }
  }
  function dispatchPause() {
    const subs = lifecycleSubscribers.pause.slice();
    for (let i = 0; i < subs.length; i++) {
      try {
        subs[i]();
      } catch (e) {
      }
    }
  }
  function ensureLifecycleListeners() {
    if (lifecycleListenersReady) {
      return;
    }
    lifecycleListenersReady = true;
    try {
      App.addListener("appStateChange", (state) => {
        const nowActive = !!(state && state.isActive);
        if (nowActive === appActive) {
          return;
        }
        appActive = nowActive;
        if (nowActive) {
          dispatchResume();
        } else {
          dispatchPause();
        }
      });
    } catch (e) {
    }
  }
  function markActive() {
    appActive = true;
  }
  function getOwnBiometric() {
    try {
      const reg = Capacitor.Plugins;
      const p = reg && reg.Biometric;
      if (p && typeof p.verifyIdentity === "function" && typeof p.isAvailable === "function") {
        return p;
      }
    } catch (e) {
    }
    return null;
  }
  function classifyBiometricError(err) {
    const anyErr = err;
    const rawCode = anyErr && anyErr.code !== void 0 ? Number(anyErr.code) : NaN;
    const code = Number.isFinite(rawCode) ? rawCode : void 0;
    let reason;
    switch (code) {
      case BiometricAuthError.BIOMETRICS_UNAVAILABLE:
        reason = "unavailable";
        break;
      case BiometricAuthError.BIOMETRICS_NOT_ENROLLED:
        reason = "not_enrolled";
        break;
      case BiometricAuthError.USER_LOCKOUT:
      case BiometricAuthError.USER_TEMPORARY_LOCKOUT:
        reason = "lockout";
        break;
      case BiometricAuthError.AUTHENTICATION_FAILED:
        reason = "failed";
        break;
      case BiometricAuthError.USER_CANCEL:
      case BiometricAuthError.APP_CANCEL:
      case BiometricAuthError.SYSTEM_CANCEL:
      case BiometricAuthError.USER_FALLBACK:
        reason = "cancelled";
        break;
      case BiometricAuthError.PASSCODE_NOT_SET:
        reason = "no_device_credential";
        break;
      default:
        reason = "unknown";
        break;
    }
    return { ok: false, reason, code };
  }
  var AppBridge = {
    /** Whether the app is running natively. */
    isNative() {
      return isNative();
    },
    /**
     * Probe biometric capability without prompting.
     *
     * Returns false on web and whenever the device lacks hardware or an enrolled
     * fingerprint. The lock screen uses this to decide whether to offer the
     * fingerprint button at all — showing a button that always fails is worse
     * than not showing it.
     */
    async isBiometricAvailable() {
      if (!isNative()) {
        return false;
      }
      const own = getOwnBiometric();
      if (own) {
        try {
          const res = await own.isAvailable();
          return !!(res && res.isAvailable);
        } catch (e) {
          return false;
        }
      }
      try {
        const res = await NativeBiometric.isAvailable();
        return !!(res && res.isAvailable);
      } catch (e) {
        return false;
      }
    },
    /** 随应用内主题切换状态栏：浅色主题深色文字 + 蓝色底，深色主题浅色文字 + 深色底。 */
    applyThemeChrome(dark) {
      if (!isNative()) {
        return;
      }
      try {
        StatusBar.setStyle({ style: dark ? Style.Light : Style.Dark });
        StatusBar.setBackgroundColor({ color: dark ? "#0f1218" : "#2f6fed" });
      } catch (e) {
      }
    },
    /** Configure the native status bar (dark content on the primary background). */
    initStatusBar() {
      if (!isNative()) {
        return;
      }
      try {
        StatusBar.setStyle({ style: Style.Dark });
        StatusBar.setBackgroundColor({ color: "#2f6fed" });
      } catch (e) {
      }
    },
    /**
     * Configure the keyboard. On native the @capacitor/keyboard plugin handles
     * resizing automatically (driven by capacitor.config.ts); the web fallback is
     * a no-op.
     */
    initKeyboard() {
    },
    /** Hide the native launch splash screen. Web fallback is a no-op. */
    hideSplash() {
      if (!isNative()) {
        return;
      }
      try {
        SplashScreen.hide();
      } catch (e) {
      }
    },
    /**
     * Share/export a backup file.
     *  - Native: write to the Cache directory, then use the system Share sheet.
     *  - Web: trigger a browser download via a Blob URL.
     *
     * Resolves with a ShareOutcome instead of void so the caller can tell the user
     * the truth. Previously every native failure was swallowed by `catch` and the
     * code fell back to `<a download>`, which Android WebView silently ignores
     * (no DownloadListener is installed) — so the user saw "已导出" and got no file.
     *
     * Three concrete traps fixed here:
     *  1. `encoding` must be `Encoding.UTF8`. Capacitor treats a missing encoding as
     *     base64, so the raw JSON string was being decoded as base64 and threw.
     *  2. The `backup/` parent folder does not exist. `recursive: true` creates it;
     *     without it the write fails with "parent directory missing".
     *  3. The share sheet is optional. Some ROMs ship no target that can accept a
     *     JSON file; the file has still been written, so that is a partial success
     *     and must not be reported as a failure.
     *
     * WHERE the file lands matters as much as whether it lands. Writing to
     * Directory.Cache put the .json in the app's private cache
     * (/data/data/<pkg>/cache/...), which no file manager can see, which the OS
     * deletes under storage pressure, and which disappears on uninstall — so the
     * user could not find their backup in 下载. We now write straight into the
     * public Download folder and only fall back to Cache if that is denied.
     */
    async shareBackupFile(content, filename, mimeType, opts) {
      if (isNative()) {
        let path = "Download/" + filename;
        let directory = Directory.ExternalStorage;
        let location = "download";
        try {
          await Filesystem.writeFile({
            path,
            data: content,
            directory,
            encoding: Encoding.UTF8,
            recursive: true
          });
        } catch (e) {
          path = "backup/" + filename;
          directory = Directory.Cache;
          location = "cache";
          try {
            await Filesystem.writeFile({
              path,
              data: content,
              directory,
              encoding: Encoding.UTF8,
              recursive: true
            });
          } catch (e2) {
            return { ok: false, channel: "native", reason: "write-failed", detail: errText(e2) };
          }
        }
        let uri;
        try {
          const uriResult = await Filesystem.getUri({ path, directory });
          uri = uriResult.uri;
        } catch (e) {
          return { ok: true, channel: "native", location, shared: false, reason: "uri-failed", detail: errText(e) };
        }
        try {
          await Share.share({
            files: [uri],
            dialogTitle: opts && opts.dialogTitle || (location === "download" ? "\u5907\u4EFD\u5DF2\u5B58\u5230\u300C\u4E0B\u8F7D\u300D" : "\u5BFC\u51FA\u85AA\u8D44\u5907\u4EFD"),
            title: opts && opts.title || "\u85AA\u8D44\u8BA1\u7B97\u5668\u5907\u4EFD"
          });
          return { ok: true, channel: "native", location, shared: true, savedPath: path };
        } catch (e) {
          return { ok: true, channel: "native", location, shared: false, reason: "share-dismissed", savedPath: path };
        }
      }
      try {
        const blob = new Blob([content], { type: mimeType || "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 1500);
        return { ok: true, channel: "web", shared: true };
      } catch (e) {
        return { ok: false, channel: "web", reason: "download-failed", detail: errText(e) };
      }
    },
    /**
     * Run the system biometric prompt.
     *
     * `useFallback: false` on purpose: we want the *system* dialog limited to
     * biometrics, and fall back to the app's own password screen rather than the
     * device PIN. That keeps the app's password the single source of truth.
     */
    async authenticateBiometric(reason) {
      if (!isNative()) {
        return { ok: false, reason: "unavailable" };
      }
      const opts = {
        reason: reason || "\u89E3\u9501\u85AA\u8D44\u8BA1\u7B97\u5668",
        title: "\u89E3\u9501\u85AA\u8D44\u8BA1\u7B97\u5668",
        subtitle: "\u8BF7\u9A8C\u8BC1\u6307\u7EB9\u6216\u4EBA\u8138",
        description: "\u9A8C\u8BC1\u901A\u8FC7\u540E\u76F4\u63A5\u8FDB\u5165\uFF0C\u4E5F\u53EF\u4EE5\u6539\u7528\u5BC6\u7801",
        negativeButtonText: "\u6539\u7528\u5BC6\u7801",
        useFallback: false,
        maxAttempts: 3
      };
      try {
        const own = getOwnBiometric();
        if (own) {
          await own.verifyIdentity(opts);
        } else {
          await NativeBiometric.verifyIdentity(opts);
        }
        markActive();
        return { ok: true };
      } catch (err) {
        markActive();
        return classifyBiometricError(err);
      }
    },
    /**
     * Push the already-formatted "this month take-home" strings to the home-screen
     * widget (see android/.../WidgetBridge.java).
     *
     * The page owns all money math; this method only transports strings, so the
     * widget can never disagree with the app about how a number was computed.
     * Silently no-ops in a browser and on any native error — a widget that fails
     * to refresh must never break the salary screen.
     */
    async updateWidget(payload) {
      if (!isNative() || !payload) {
        return;
      }
      try {
        const reg = Capacitor.Plugins;
        const bridge = reg && reg.WidgetBridge;
        if (bridge && typeof bridge.update === "function") {
          await bridge.update(payload);
        }
      } catch (e) {
      }
    },
    /**
     * 桌面长按快捷方式带来的动作（OT / LEAVE / YEAR），没有则返回 null。
     * 原生 Shortcut 插件取一次就清空，网页版恒为 null。
     */
    async getShortcutAction() {
      if (!isNative()) {
        return null;
      }
      try {
        const reg = Capacitor.Plugins;
        const p = reg && reg.Shortcut;
        if (p && typeof p.getLaunchAction === "function") {
          const r = await p.getLaunchAction();
          return r && r.action || null;
        }
      } catch (e) {
      }
      return null;
    },
    /** Clear the widget so it shows its placeholder instead of stale numbers. */
    async clearWidget() {
      if (!isNative()) {
        return;
      }
      try {
        const plugin = Capacitor.Plugins;
        const bridge = plugin && plugin.WidgetBridge;
        if (bridge && typeof bridge.clear === "function") {
          await bridge.clear();
        }
      } catch (e) {
      }
    },
    /**
     * 防截图（FLAG_SECURE）开关。
     *
     * 默认开启：工资数字不该进最近任务缩略图，也不该被后台录屏抓走。但用户
     * 可能就是想截一张工资条发家人，所以做成设置项而不是硬编码。
     * 浏览器里没有窗口 flag 这回事，直接返回当前「假装的状态」。
     */
    async getScreenSecure() {
      if (!isNative()) {
        return true;
      }
      try {
        const reg = Capacitor.Plugins;
        const bridge = reg && reg.Privacy;
        if (bridge && typeof bridge.getScreenSecure === "function") {
          const r = await bridge.getScreenSecure();
          return !!(r && r.enabled);
        }
      } catch (e) {
      }
      return true;
    },
    async setScreenSecure(enabled) {
      if (!isNative()) {
        return;
      }
      try {
        const reg = Capacitor.Plugins;
        const bridge = reg && reg.Privacy;
        if (bridge && typeof bridge.setScreenSecure === "function") {
          await bridge.setScreenSecure({ enabled: !!enabled });
        }
      } catch (e) {
      }
    },
    /**
     * Register a callback invoked when the app resumes / becomes visible.
     *  - Native: listens to Capacitor App appStateChange / resume events.
     *  - Web: listens to the document visibilitychange event.
     */
    onResume(callback) {
      if (!callback) {
        return;
      }
      if (isNative()) {
        lifecycleSubscribers.resume.push(callback);
        ensureLifecycleListeners();
      } else {
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") {
            callback();
          }
        });
      }
    },
    /**
     * Register a callback invoked when the app goes to the background / becomes
     * hidden. This is the last moment the WebView is guaranteed to be running,
     * so pending writes must be flushed here — debounce timers do not fire once
     * Android freezes the process.
     */
    onPause(callback) {
      if (!callback) {
        return;
      }
      if (isNative()) {
        lifecycleSubscribers.pause.push(callback);
        ensureLifecycleListeners();
      } else {
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "hidden") {
            callback();
          }
        });
        window.addEventListener("pagehide", () => {
          callback();
        });
      }
    }
  };

  // src/backup.ts
  function readObject(key) {
    const raw = AppStore.getSync(key);
    if (!raw) return void 0;
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : void 0;
    } catch (e) {
      return void 0;
    }
  }
  function buildData() {
    const current = AppStore.getSync(STORAGE_CURRENT) || "";
    const backup = {
      app: "salarycalc",
      version: 3,
      exportDate: (/* @__PURE__ */ new Date()).toISOString(),
      current,
      months: {},
      otData: {},
      workStatus: {}
    };
    try {
      const keys = AppStore.keys();
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        if (key && key.indexOf(STORAGE_PREFIX) === 0) {
          const ym = key.substring(STORAGE_PREFIX.length);
          const raw = AppStore.getSync(key);
          if (raw) {
            try {
              backup.months[ym] = JSON.parse(raw);
            } catch (e) {
            }
          }
        }
      }
      const otRaw = AppStore.getSync(OT_DATA_KEY);
      if (otRaw) {
        try {
          backup.otData = JSON.parse(otRaw);
        } catch (e) {
        }
      }
      const wsRaw = AppStore.getSync(WORK_STATUS_KEY);
      if (wsRaw) {
        try {
          backup.workStatus = JSON.parse(wsRaw);
        } catch (e) {
        }
      }
      const social = readObject(SOCIAL_PARAMS_KEY);
      if (social) backup.socialParams = social;
      const employment = readObject(EMPLOYMENT_KEY);
      if (employment) backup.employment = employment;
      const extra = readObject(EXTRA_DEDUCT_KEY);
      if (extra) backup.extraDeduct = extra;
      const fundCompany = readObject(FUND_COMPANY_KEY);
      if (fundCompany) backup.fundCompany = fundCompany;
      const taxCalib = readObject(TAX_CALIB_KEY);
      if (taxCalib) backup.taxCalib = taxCalib;
      const savingGoal = readObject(SAVING_GOAL_KEY);
      if (savingGoal) backup.savingGoal = savingGoal;
      const otherIncome = readObject(OTHER_INCOME_KEY);
      if (otherIncome) backup.otherIncome = otherIncome;
    } catch (e) {
    }
    const json = JSON.stringify(backup, null, 2);
    const monthCount = Object.keys(backup.months).length;
    const otCount = Object.keys(backup.otData).length;
    const wsCount = Object.keys(backup.workStatus).length;
    const settingsCount = (backup.socialParams ? 1 : 0) + (backup.employment ? 1 : 0) + (backup.extraDeduct ? 1 : 0) + (backup.fundCompany ? 1 : 0) + (backup.taxCalib ? 1 : 0) + (backup.savingGoal ? 1 : 0) + (backup.otherIncome ? 1 : 0);
    const filename = "salary-backup-" + (current || "data") + ".json";
    return { json, monthCount, otCount, wsCount, settingsCount, filename };
  }
  async function exportData() {
    const payload = buildData();
    let share = null;
    try {
      share = await AppBridge.shareBackupFile(payload.json, payload.filename, "application/json");
    } catch (e) {
      share = { ok: false, channel: "native", reason: "bridge-threw", detail: String(e) };
    }
    return { ...payload, share };
  }
  var SUPPORTED_BACKUP_VERSION = 3;
  var YM_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
  function failResult(reason, version) {
    return {
      ok: false,
      monthCount: 0,
      otCount: 0,
      wsCount: 0,
      removedCount: 0,
      version,
      settingsCount: 0,
      reason
    };
  }
  function applyData(backup) {
    if (!backup || typeof backup !== "object") {
      return failResult("unrecognized", 0);
    }
    if (!backup.months || typeof backup.months !== "object") {
      return failResult("not-object", 0);
    }
    const version = typeof backup.version === "number" && isFinite(backup.version) ? backup.version : 1;
    if (version > SUPPORTED_BACKUP_VERSION) {
      return failResult("version-too-new", version);
    }
    const ymList = Object.keys(backup.months).filter((ym) => YM_RE.test(ym));
    if (ymList.length === 0) {
      return failResult("empty", version);
    }
    let removedCount = 0;
    const existing = AppStore.keys();
    for (let i = 0; i < existing.length; i++) {
      const key = existing[i];
      if (key && key.indexOf(STORAGE_PREFIX) === 0) {
        const existingYm = key.substring(STORAGE_PREFIX.length);
        if (existingYm !== "" && ymList.indexOf(existingYm) === -1) {
          try {
            AppStore.remove(key);
            removedCount++;
          } catch (e) {
          }
        }
      }
    }
    let okCount = 0;
    ymList.forEach((ym) => {
      try {
        AppStore.set(STORAGE_PREFIX + ym, JSON.stringify(backup.months[ym]));
        okCount++;
      } catch (e) {
      }
    });
    let target = "";
    if (typeof backup.current === "string" && YM_RE.test(backup.current)) {
      target = backup.current;
    }
    if (target === "") {
      const sorted = ymList.slice().sort();
      target = sorted[sorted.length - 1];
    }
    if (target !== "") {
      try {
        AppStore.set(STORAGE_CURRENT, target);
      } catch (e) {
      }
    }
    let otCount = 0;
    if (backup.otData && typeof backup.otData === "object") {
      try {
        AppStore.remove(OT_DATA_KEY);
        AppStore.set(OT_DATA_KEY, JSON.stringify(backup.otData));
        otCount = Object.keys(backup.otData).length;
      } catch (e) {
      }
    }
    let wsCount = 0;
    if (backup.workStatus && typeof backup.workStatus === "object") {
      try {
        AppStore.remove(WORK_STATUS_KEY);
        AppStore.set(WORK_STATUS_KEY, JSON.stringify(backup.workStatus));
        wsCount = Object.keys(backup.workStatus).length;
      } catch (e) {
      }
    }
    let settingsCount = 0;
    const settings = [
      [SOCIAL_PARAMS_KEY, backup.socialParams],
      [EMPLOYMENT_KEY, backup.employment],
      [EXTRA_DEDUCT_KEY, backup.extraDeduct],
      [FUND_COMPANY_KEY, backup.fundCompany],
      [TAX_CALIB_KEY, backup.taxCalib],
      [SAVING_GOAL_KEY, backup.savingGoal],
      [OTHER_INCOME_KEY, backup.otherIncome]
    ];
    for (let i = 0; i < settings.length; i++) {
      const [key, value] = settings[i];
      if (!value || typeof value !== "object") continue;
      if (Object.keys(value).length === 0) continue;
      try {
        AppStore.remove(key);
        AppStore.set(key, JSON.stringify(value));
        settingsCount++;
      } catch (e) {
      }
    }
    return {
      ok: true,
      monthCount: okCount,
      otCount,
      wsCount,
      removedCount,
      version,
      settingsCount
    };
  }
  var Backup = { exportData, buildData, applyData };

  // src/pin-hash.ts
  function rotr(x, n) {
    return x >>> n | x << 32 - n;
  }
  var K = new Uint32Array([
    1116352408,
    1899447441,
    3049323471,
    3921009573,
    961987163,
    1508970993,
    2453635748,
    2870763221,
    3624381080,
    310598401,
    607225278,
    1426881987,
    1925078388,
    2162078206,
    2614888103,
    3248222580,
    3835390401,
    4022224774,
    264347078,
    604807628,
    770255983,
    1249150122,
    1555081692,
    1996064986,
    2554220882,
    2821834349,
    2952996808,
    3210313671,
    3336571891,
    3584528711,
    113926993,
    338241895,
    666307205,
    773529912,
    1294757372,
    1396182291,
    1695183700,
    1986661051,
    2177026350,
    2456956037,
    2730485921,
    2820302411,
    3259730800,
    3345764771,
    3516065817,
    3600352804,
    4094571909,
    275423344,
    430227734,
    506948616,
    659060556,
    883997877,
    958139571,
    1322822218,
    1537002063,
    1747873779,
    1955562222,
    2024104815,
    2227730452,
    2361852424,
    2428436474,
    2756734187,
    3204031479,
    3329325298
  ]);
  function sha256Blocks(data, state, w, out) {
    const len = data.length;
    const blocks = len >>> 6;
    for (let b = 0; b < blocks; b++) {
      const off = b << 6;
      for (let i = 0; i < 16; i++) {
        const j = off + (i << 2);
        w[i] = (data[j] << 24 | data[j + 1] << 16 | data[j + 2] << 8 | data[j + 3]) >>> 0;
      }
      for (let i = 16; i < 64; i++) {
        const x = w[i - 15];
        const y = w[i - 2];
        const s0 = (rotr(x, 7) ^ rotr(x, 18) ^ x >>> 3) >>> 0;
        const s1 = (rotr(y, 17) ^ rotr(y, 19) ^ y >>> 10) >>> 0;
        w[i] = w[i - 16] + s0 + w[i - 7] + s1 >>> 0;
      }
      let a = state[0];
      let bb = state[1];
      let c = state[2];
      let d = state[3];
      let e = state[4];
      let f2 = state[5];
      let g = state[6];
      let h = state[7];
      for (let i = 0; i < 64; i++) {
        const S1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
        const ch = (e & f2 ^ ~e & g) >>> 0;
        const t1 = h + S1 + ch + K[i] + w[i] >>> 0;
        const S0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
        const maj = (a & bb ^ a & c ^ bb & c) >>> 0;
        const t2 = S0 + maj >>> 0;
        h = g;
        g = f2;
        f2 = e;
        e = d + t1 >>> 0;
        d = c;
        c = bb;
        bb = a;
        a = t1 + t2 >>> 0;
      }
      state[0] = state[0] + a >>> 0;
      state[1] = state[1] + bb >>> 0;
      state[2] = state[2] + c >>> 0;
      state[3] = state[3] + d >>> 0;
      state[4] = state[4] + e >>> 0;
      state[5] = state[5] + f2 >>> 0;
      state[6] = state[6] + g >>> 0;
      state[7] = state[7] + h >>> 0;
    }
    for (let i = 0; i < 8; i++) {
      out[i << 2] = state[i] >>> 24;
      out[(i << 2) + 1] = state[i] >>> 16 & 255;
      out[(i << 2) + 2] = state[i] >>> 8 & 255;
      out[(i << 2) + 3] = state[i] & 255;
    }
  }
  var IV = new Uint32Array([
    1779033703,
    3144134277,
    1013904242,
    2773480762,
    1359893119,
    2600822924,
    528734635,
    1541459225
  ]);
  function paddedLength(n) {
    return (n + 8 >>> 6) + 1 << 6;
  }
  function sha256(input, out, scratch, state, w) {
    const n = input.length;
    const total = paddedLength(n);
    scratch.fill(0, 0, total);
    scratch.set(input, 0);
    scratch[n] = 128;
    const bitLen = n * 8;
    scratch[total - 4] = bitLen >>> 24 & 255;
    scratch[total - 3] = bitLen >>> 16 & 255;
    scratch[total - 2] = bitLen >>> 8 & 255;
    scratch[total - 1] = bitLen & 255;
    state.set(IV);
    sha256Blocks(scratch.subarray(0, total), state, w, out);
  }
  function hmacSha256(key, msg, out, buf, inner, state, w, scratch) {
    const k = new Uint8Array(64);
    if (key.length > 64) {
      sha256(key, k.subarray(0, 32), scratch, state, w);
    } else {
      k.set(key);
    }
    const ipad = new Uint8Array(64);
    const opad = new Uint8Array(64);
    for (let i = 0; i < 64; i++) {
      ipad[i] = k[i] ^ 54;
      opad[i] = k[i] ^ 92;
    }
    buf.set(ipad, 0);
    buf.set(msg, 64);
    sha256(buf.subarray(0, 64 + msg.length), inner, scratch, state, w);
    buf.set(opad, 0);
    buf.set(inner, 64);
    sha256(buf.subarray(0, 96), out, scratch, state, w);
  }
  var PBKDF2_ITERATIONS = 2e4;
  function pbkdf2Sha256(password, salt, iterations) {
    const msg = new Uint8Array(salt.length + 4);
    msg.set(salt);
    msg[msg.length - 1] = 1;
    const bufLen = 64 + Math.max(msg.length, 32);
    const buf = new Uint8Array(bufLen);
    const inner = new Uint8Array(32);
    const scratch = new Uint8Array(paddedLength(bufLen));
    const state = new Uint32Array(8);
    const w = new Uint32Array(64);
    const u2 = new Uint8Array(32);
    const t = new Uint8Array(32);
    hmacSha256(password, msg, u2, buf, inner, state, w, scratch);
    t.set(u2);
    for (let i = 1; i < iterations; i++) {
      hmacSha256(password, u2, u2, buf, inner, state, w, scratch);
      for (let j = 0; j < 32; j++) {
        t[j] ^= u2[j];
      }
    }
    return t;
  }
  function utf8(s2) {
    const out = [];
    for (let i = 0; i < s2.length; i++) {
      let c = s2.charCodeAt(i);
      if (c < 128) {
        out.push(c);
      } else if (c < 2048) {
        out.push(192 | c >> 6, 128 | c & 63);
      } else if (c >= 55296 && c <= 56319 && i + 1 < s2.length) {
        const c2 = s2.charCodeAt(i + 1);
        if (c2 >= 56320 && c2 <= 57343) {
          c = 65536 + (c - 55296 << 10) + (c2 - 56320);
          i++;
          out.push(
            240 | c >> 18,
            128 | c >> 12 & 63,
            128 | c >> 6 & 63,
            128 | c & 63
          );
        } else {
          out.push(224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63);
        }
      } else {
        out.push(224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63);
      }
    }
    return new Uint8Array(out);
  }
  function toHex(bytes) {
    let s2 = "";
    for (let i = 0; i < bytes.length; i++) {
      s2 += (bytes[i] < 16 ? "0" : "") + bytes[i].toString(16);
    }
    return s2;
  }
  function fromHex(hex) {
    const n = hex.length >> 1;
    const out = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      out[i] = parseInt(hex.substr(i * 2, 2), 16) || 0;
    }
    return out;
  }
  function randomSalt(bytes = 16) {
    const out = new Uint8Array(bytes);
    try {
      const c = globalThis.crypto;
      if (c && typeof c.getRandomValues === "function") {
        c.getRandomValues(out);
        return out;
      }
    } catch (e) {
    }
    for (let i = 0; i < bytes; i++) {
      out[i] = Math.random() * 256 | 0;
    }
    return out;
  }
  var HASH_PREFIX = "v1";
  function isVerifier(stored) {
    if (!stored) {
      return false;
    }
    const parts = stored.split("$");
    if (parts.length !== 4 || parts[0] !== HASH_PREFIX) {
      return false;
    }
    const iterations = parseInt(parts[1], 10);
    if (!iterations || iterations < 1e3 || iterations > 1e6) {
      return false;
    }
    return /^[0-9a-f]{32,128}$/.test(parts[2]) && /^[0-9a-f]{64}$/.test(parts[3]);
  }
  function makeVerifier(password, iterations = PBKDF2_ITERATIONS) {
    const salt = randomSalt(16);
    const hash = pbkdf2Sha256(utf8(password), salt, iterations);
    return `${HASH_PREFIX}$${iterations}$${toHex(salt)}$${toHex(hash)}`;
  }
  function verifyAgainst(password, stored) {
    if (!stored) {
      return null;
    }
    const parts = stored.split("$");
    if (parts.length !== 4 || parts[0] !== HASH_PREFIX) {
      return null;
    }
    const iterations = parseInt(parts[1], 10);
    if (!iterations || iterations < 1e3 || iterations > 1e6) {
      return null;
    }
    if (!/^[0-9a-f]+$/.test(parts[2]) || !/^[0-9a-f]+$/.test(parts[3])) {
      return null;
    }
    const salt = fromHex(parts[2]);
    const expected = fromHex(parts[3]);
    if (expected.length !== 32) {
      return null;
    }
    const actual = pbkdf2Sha256(utf8(password), salt, iterations);
    let diff = 0;
    for (let i = 0; i < 32; i++) {
      diff |= actual[i] ^ expected[i];
    }
    return diff === 0;
  }

  // src/lock.ts
  var $ = (id) => document.getElementById(id);
  var currentIsSetup = false;
  var actionHandler = null;
  var skipHandler = null;
  var uiBound = false;
  var forceSetup = false;
  var unlocked = false;
  var unlockedAt = 0;
  var UNLOCK_GRACE_MS = 1500;
  var FAIL_FREE_ATTEMPTS = 3;
  var LOCKOUT_STEPS_MS = [15e3, 6e4, 3e5, 9e5];
  function readFailState() {
    const raw = AppStore.getSync(LOCK_FAIL_KEY);
    if (!raw) {
      return { n: 0, until: 0 };
    }
    try {
      const o = JSON.parse(raw);
      const n = typeof o.n === "number" && o.n > 0 ? Math.floor(o.n) : 0;
      const until = typeof o.until === "number" && o.until > 0 ? o.until : 0;
      return { n, until };
    } catch (e) {
      return { n: 0, until: 0 };
    }
  }
  function writeFailState(s2) {
    if (s2.n <= 0 && s2.until <= 0) {
      AppStore.set(LOCK_FAIL_KEY, "", { immediate: true });
      return;
    }
    AppStore.set(LOCK_FAIL_KEY, JSON.stringify(s2), { immediate: true });
  }
  function lockoutFor(failures) {
    if (failures <= FAIL_FREE_ATTEMPTS) {
      return 0;
    }
    const step = LOCKOUT_STEPS_MS[Math.min(failures - FAIL_FREE_ATTEMPTS - 1, LOCKOUT_STEPS_MS.length - 1)];
    return step;
  }
  function lockoutMessage(remainingMs) {
    const secs = Math.ceil(remainingMs / 1e3);
    if (secs < 60) {
      return `\u5BC6\u7801\u9519\u8BEF\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7 ${secs} \u79D2\u540E\u518D\u8BD5`;
    }
    const mins = Math.ceil(secs / 60);
    return `\u5BC6\u7801\u9519\u8BEF\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7 ${mins} \u5206\u949F\u540E\u518D\u8BD5`;
  }
  function resolveMode(storedPwd, initMarked, disabled) {
    if (storedPwd) {
      return "unlock";
    }
    if (disabled) {
      return "off";
    }
    return initMarked ? "lost" : "setup";
  }
  async function persistPassword(pwd) {
    try {
      const verifier = makeVerifier(pwd);
      await AppStore.setNow(LOCK_KEY, verifier);
      if (AppStore.getSync(LOCK_KEY) !== verifier) {
        return false;
      }
      await AppStore.setNow(LOCK_INIT_KEY, "1");
      try {
        AppStore.remove(LOCK_DISABLED_KEY);
      } catch (e) {
      }
      writeFailState({ n: 0, until: 0 });
      notifyLockChanged();
      return true;
    } catch (e) {
      return false;
    }
  }
  function migrateLegacyPlaintext() {
    const stored = AppStore.getSync(LOCK_KEY);
    if (!stored || isVerifier(stored)) {
      return;
    }
    AppStore.set(LOCK_KEY, makeVerifier(stored), { immediate: true });
  }
  function notifyLockChanged() {
    try {
      document.dispatchEvent(new CustomEvent("salary-lock-changed"));
    } catch (e) {
    }
  }
  function dismissLockScreen() {
    const ls = $("lockScreen");
    const le = $("lockError");
    if (ls) ls.style.display = "none";
    if (le) le.style.display = "none";
    unlocked = true;
    unlockedAt = Date.now();
  }
  function bindUiOnce() {
    if (uiBound) {
      return;
    }
    const lb = $("lockBtn");
    const li = $("lockInput");
    const li2 = $("lockInput2");
    const bio = $("lockBio");
    const skip = $("lockSkip");
    if (!lb || !li || !li2) {
      return;
    }
    uiBound = true;
    lb.addEventListener("click", () => {
      if (actionHandler) actionHandler();
    });
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (currentIsSetup) li2.focus();
        else if (actionHandler) actionHandler();
      }
    });
    li2.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (actionHandler) actionHandler();
      }
    });
    if (bio) {
      bio.addEventListener("click", doBiometricUnlock);
    }
    if (skip) {
      skip.addEventListener("click", () => {
        if (skipHandler) skipHandler();
      });
    }
  }
  function doBiometricUnlock() {
    const le = $("lockError");
    const li = $("lockInput");
    const lh = $("lockHint");
    AppBridge.authenticateBiometric("\u89E3\u9501\u85AA\u8D44\u8BA1\u7B97\u5668").then((res) => {
      if (res.ok) {
        dismissLockScreen();
        return;
      }
      const reason = res.reason || "unknown";
      let msg = "\u6307\u7EB9/\u9762\u5BB9\u9A8C\u8BC1\u672A\u901A\u8FC7\uFF0C\u8BF7\u6539\u7528\u5BC6\u7801";
      switch (reason) {
        case "cancelled":
          msg = "\u5DF2\u53D6\u6D88\u6307\u7EB9/\u9762\u5BB9\u9A8C\u8BC1\uFF0C\u8BF7\u8F93\u5165\u5BC6\u7801";
          break;
        case "lockout":
          msg = "\u6307\u7EB9/\u9762\u5BB9\u5C1D\u8BD5\u6B21\u6570\u8FC7\u591A\uFF0C\u6682\u65F6\u9501\u5B9A\uFF1B\u8BF7\u5148\u7528\u5BC6\u7801\u89E3\u9501";
          break;
        case "not_enrolled":
          msg = "\u672C\u673A\u5C1A\u672A\u5F55\u5165\u6307\u7EB9\u6216\u9762\u5BB9\uFF0C\u8BF7\u5148\u7528\u5BC6\u7801\u89E3\u9501";
          break;
        case "unavailable":
          msg = "\u672C\u673A\u6307\u7EB9/\u9762\u5BB9\u4E0D\u53EF\u7528\uFF0C\u8BF7\u8F93\u5165\u5BC6\u7801";
          break;
        case "no_device_credential":
          msg = "\u672C\u673A\u672A\u8BBE\u7F6E\u9501\u5C4F\u5BC6\u7801\uFF0C\u65E0\u6CD5\u4F7F\u7528\u6307\u7EB9/\u9762\u5BB9\uFF1B\u8BF7\u7528\u5E94\u7528\u5BC6\u7801\u89E3\u9501";
          break;
        case "failed":
          msg = "\u6307\u7EB9/\u9762\u5BB9\u4E0D\u5339\u914D\uFF0C\u8BF7\u91CD\u8BD5\u6216\u8F93\u5165\u5BC6\u7801";
          break;
        default:
          break;
      }
      if (le) {
        le.textContent = msg;
        le.style.display = "block";
      }
      if (reason === "not_enrolled" || reason === "unavailable" || reason === "no_device_credential") {
        const bio = $("lockBio");
        if (bio) bio.style.display = "none";
        if (lh) lh.textContent = "\u5BC6\u7801\u53EA\u4FDD\u5B58\u5728\u672C\u673A";
      }
      if (li) {
        li.focus();
      }
    }).catch(() => {
      if (le) {
        le.textContent = "\u6307\u7EB9/\u9762\u5BB9\u9A8C\u8BC1\u51FA\u9519\uFF0C\u8BF7\u6539\u7528\u5BC6\u7801";
        le.style.display = "block";
      }
      if (li) {
        li.focus();
      }
    });
  }
  var Lock = {
    /** Initialize the lock screen (setup or unlock) and wire up its controls. */
    init() {
      const ls = $("lockScreen");
      const li = $("lockInput");
      const li2 = $("lockInput2");
      const lb = $("lockBtn");
      const le = $("lockError");
      const lt = $("lockTitle");
      const lic = $("lockIcon");
      const lh = $("lockHint");
      const bio = $("lockBio");
      if (!ls || !li || !li2 || !lb || !le || !lt || !lic || !lh) {
        return;
      }
      unlocked = false;
      migrateLegacyPlaintext();
      const storedPwd = AppStore.getSync(LOCK_KEY);
      const initMarked = AppStore.getSync(LOCK_INIT_KEY) === "1";
      const disabled = AppStore.getSync(LOCK_DISABLED_KEY) === "1";
      let mode = resolveMode(storedPwd, initMarked, disabled);
      if (forceSetup) {
        mode = "setup";
        forceSetup = false;
      }
      if (mode === "off") {
        if (ls) ls.style.display = "none";
        unlocked = true;
        return;
      }
      if (ls) ls.style.display = "flex";
      const isSetup = mode === "setup" || mode === "lost";
      currentIsSetup = isSetup;
      const skip = $("lockSkip");
      if (skip) skip.style.display = isSetup ? "block" : "none";
      if (mode === "setup") {
        lic.textContent = "\u{1F510}";
        lt.textContent = "\u8BBE\u7F6E\u5BC6\u7801";
        li.placeholder = "\u8BBE\u7F6E\u4E00\u4E2A\u5BC6\u7801\uFF08\u5EFA\u8BAE 4\u201312 \u4F4D\uFF09";
        li2.style.display = "block";
        lb.textContent = "\u8BBE\u7F6E\u5E76\u8FDB\u5165";
        lh.textContent = "\u5BC6\u7801\u53EA\u4FDD\u5B58\u5728\u672C\u673A\uFF0C\u5FD8\u4E86\u53EF\u6E05\u7A7A\u5E94\u7528\u6570\u636E\u91CD\u65B0\u8BBE\u7F6E";
      } else if (mode === "lost") {
        lic.textContent = "\u{1F511}";
        lt.textContent = "\u91CD\u65B0\u8BBE\u7F6E\u5BC6\u7801";
        li.placeholder = "\u8BBE\u7F6E\u4E00\u4E2A\u65B0\u5BC6\u7801\uFF08\u5EFA\u8BAE 4\u201312 \u4F4D\uFF09";
        li2.style.display = "block";
        lb.textContent = "\u8BBE\u7F6E\u5E76\u8FDB\u5165";
        lh.textContent = "\u539F\u5BC6\u7801\u8BB0\u5F55\u5DF2\u4E22\u5931\uFF0C\u8BF7\u91CD\u65B0\u8BBE\u7F6E\uFF1B\u6570\u636E\u672A\u53D7\u5F71\u54CD";
      } else {
        lic.textContent = "\u{1F512}";
        lt.textContent = "\u85AA\u8D44\u8BA1\u7B97\u5668";
        li.placeholder = "\u8BF7\u8F93\u5165\u5BC6\u7801";
        li2.style.display = "none";
        lb.textContent = "\u89E3\u9501";
        lh.textContent = "\u5BC6\u7801\u53EA\u4FDD\u5B58\u5728\u672C\u673A";
      }
      if (bio) {
        bio.style.display = "none";
      }
      function showError(msg) {
        le.textContent = msg;
        le.style.display = "block";
      }
      if (bio && mode === "unlock") {
        AppBridge.isBiometricAvailable().then((available) => {
          if (!available) {
            return;
          }
          bio.style.display = "block";
          void doBiometricUnlock();
        }).catch(() => {
        });
      }
      function tryAction() {
        if (le) le.style.display = "none";
        if (isSetup) {
          const p1 = (li.value || "").trim();
          const p2 = (li2.value || "").trim();
          if (!p1) {
            showError("\u5BC6\u7801\u4E0D\u80FD\u4E3A\u7A7A");
            li.focus();
            return;
          }
          if (p1.length < 4) {
            showError("\u5BC6\u7801\u81F3\u5C11 4 \u4F4D");
            li.focus();
            return;
          }
          if (p1 !== p2) {
            showError("\u4E24\u6B21\u8F93\u5165\u7684\u5BC6\u7801\u4E0D\u4E00\u81F4");
            li2.value = "";
            li2.focus();
            return;
          }
          lb.textContent = "\u4FDD\u5B58\u4E2D\u2026";
          persistPassword(p1).then((ok) => {
            lb.textContent = "\u8BBE\u7F6E\u5E76\u8FDB\u5165";
            if (!ok) {
              showError("\u5BC6\u7801\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
              return;
            }
            dismissLockScreen();
            notifyLockChanged();
            AppBridge.isBiometricAvailable().then((available) => {
              if (!available) {
                return;
              }
              const toast2 = document.createElement("div");
              toast2.textContent = "\u{1F446} \u4E0B\u6B21\u53EF\u7528\u6307\u7EB9/\u9762\u5BB9\u89E3\u9501";
              toast2.style.cssText = "position:fixed;left:50%;bottom:40px;transform:translateX(-50%);background:rgba(28,32,40,.92);color:#fff;padding:10px 18px;border-radius:20px;font-size:14px;z-index:99999;box-shadow:0 4px 16px rgba(0,0,0,.24);pointer-events:none;opacity:0;transition:opacity .2s";
              document.body.appendChild(toast2);
              requestAnimationFrame(() => {
                toast2.style.opacity = "1";
              });
              setTimeout(() => {
                toast2.style.opacity = "0";
                setTimeout(() => {
                  if (toast2.parentNode) toast2.parentNode.removeChild(toast2);
                }, 250);
              }, 2400);
            }).catch(() => {
            });
          }).catch(() => {
            lb.textContent = "\u8BBE\u7F6E\u5E76\u8FDB\u5165";
            showError("\u5BC6\u7801\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
          });
        } else {
          const fs = readFailState();
          const now = Date.now();
          if (fs.until > now) {
            showError(lockoutMessage(fs.until - now));
            li.value = "";
            li.focus();
            return;
          }
          const ok = verifyAgainst(li.value, storedPwd);
          if (ok === true) {
            writeFailState({ n: 0, until: 0 });
            dismissLockScreen();
            return;
          }
          if (ok === null) {
            showError("\u5BC6\u7801\u8BB0\u5F55\u5DF2\u635F\u574F\uFF0C\u8BF7\u6E05\u7A7A\u5E94\u7528\u6570\u636E\u540E\u91CD\u65B0\u8BBE\u7F6E");
            li.value = "";
            li.focus();
            return;
          }
          const next = { n: fs.n + 1, until: 0 };
          const wait = lockoutFor(next.n);
          if (wait > 0) {
            next.until = now + wait;
            showError(lockoutMessage(wait));
          } else {
            const left = FAIL_FREE_ATTEMPTS - next.n;
            showError(left > 0 ? `\u5BC6\u7801\u9519\u8BEF\uFF0C\u8FD8\u53EF\u5C1D\u8BD5 ${left} \u6B21` : "\u5BC6\u7801\u9519\u8BEF\uFF0C\u8BF7\u91CD\u8BD5");
          }
          writeFailState(next);
          li.value = "";
          li.focus();
        }
      }
      actionHandler = tryAction;
      skipHandler = () => {
        try {
          AppStore.remove(LOCK_KEY);
          AppStore.remove(LOCK_INIT_KEY);
          AppStore.remove(LOCK_FAIL_KEY);
          AppStore.set(LOCK_DISABLED_KEY, "1", { immediate: true });
        } catch (e) {
        }
        dismissLockScreen();
        notifyLockChanged();
      };
      bindUiOnce();
      setTimeout(() => {
        if (!li || unlocked) {
          return;
        }
        if (ls.style.display === "none") {
          return;
        }
        li.focus();
      }, 300);
    },
    /** Open the lock setup screen (used from settings when password lock is off). */
    showSetup() {
      forceSetup = true;
      this.init();
    },
    /** Turn off the password lock and remember the choice for future launches. */
    disable() {
      try {
        AppStore.remove(LOCK_KEY);
        AppStore.remove(LOCK_INIT_KEY);
        AppStore.remove(LOCK_FAIL_KEY);
        AppStore.set(LOCK_DISABLED_KEY, "1", { immediate: true });
      } catch (e) {
      }
      dismissLockScreen();
      notifyLockChanged();
    },
    /** Whether a password is currently configured. */
    isEnabled() {
      return !!AppStore.getSync(LOCK_KEY);
    },
    /**
     * Re-display the lock screen (e.g. when the app resumes).
     *
     * Skips re-locking when:
     *  - no password is configured (nothing to protect, do not nag), or
     *  - the app was just unlocked, because the biometric prompt's own Activity
     *    closing produces a spurious resume and would otherwise lock the user out
     *    right after a successful fingerprint scan.
     */
    relock() {
      const ls = $("lockScreen");
      const li = $("lockInput");
      if (!ls) {
        return;
      }
      if (!AppStore.getSync(LOCK_KEY)) {
        return;
      }
      if (unlocked && Date.now() - unlockedAt < UNLOCK_GRACE_MS) {
        return;
      }
      unlocked = false;
      ls.style.display = "flex";
      if (li) li.value = "";
      const le = $("lockError");
      if (le) le.style.display = "none";
    }
  };

  // src/lifecycle.ts
  var Lifecycle = {
    init() {
      AppBridge.onResume(() => {
        try {
          const lw = window.loadWeather;
          if (typeof lw === "function") {
            lw(false);
          }
        } catch (e) {
        }
        try {
          Lock.relock();
        } catch (e) {
        }
      });
      AppBridge.onPause(() => {
        AppStore.flushNow().catch(() => {
        });
      });
    }
  };

  // src/update.ts
  init_dist();
  function versionUrls() {
    const t = String(Date.now());
    return [
      "https://wf6604.github.io/salary-web/app/version.json?t=" + t,
      "https://api.github.com/repos/wf6604/salary-web/contents/app/version.json?t=" + t,
      "https://raw.githubusercontent.com/wf6604/salary-web/main/app/version.json?t=" + t
    ];
  }
  var SOURCE_HEADERS = {
    "https://api.github.com/": { Accept: "application/vnd.github.raw+json" }
  };
  function headersFor(url) {
    for (const prefix in SOURCE_HEADERS) {
      if (url.indexOf(prefix) === 0) return SOURCE_HEADERS[prefix];
    }
    return void 0;
  }
  var CHECK_THROTTLE_MS = 6 * 60 * 60 * 1e3;
  var START_DELAY_MS = 4e3;
  var FETCH_TIMEOUT_MS = 8e3;
  var UNLOCK_WAIT_MS = 2 * 60 * 1e3;
  function $2(id) {
    return document.getElementById(id);
  }
  function toast(msg, type) {
    const fn = window.__salaryToast;
    if (typeof fn === "function") {
      fn(msg, type || "");
      return;
    }
    const t = $2("saveTip");
    if (!t) return;
    t.textContent = msg;
    t.classList.remove("warn", "gold", "danger", "purple");
    if (type) t.classList.add(type);
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 1800);
  }
  function getPlugin() {
    try {
      const cap = window.Capacitor;
      const p = cap && cap.Plugins && cap.Plugins.AppUpdater;
      return p && typeof p.getVersion === "function" ? p : null;
    } catch (e) {
      return null;
    }
  }
  function isAndroidApp() {
    try {
      return AppBridge.isNative() && Capacitor.getPlatform() === "android";
    } catch (e) {
      return false;
    }
  }
  function normalize(raw) {
    if (!raw || typeof raw !== "object") return null;
    const o = raw;
    const code = Number(o.versionCode);
    const name = typeof o.versionName === "string" ? o.versionName.trim() : "";
    const sha = typeof o.sha256 === "string" ? o.sha256.trim().toLowerCase() : "";
    const notes = typeof o.notes === "string" ? o.notes : "";
    const size = Number(o.size) || 0;
    let urls = o.apkUrls;
    if (!Array.isArray(urls)) urls = o.apkUrl ? [o.apkUrl] : [];
    const apkUrls = urls.filter((u2) => typeof u2 === "string" && /^https:\/\//.test(u2));
    if (!Number.isFinite(code) || code <= 0 || !name || !/^[0-9a-f]{64}$/.test(sha) || apkUrls.length === 0) {
      return null;
    }
    return { versionCode: Math.floor(code), versionName: name, notes, sha256: sha, size, apkUrls };
  }
  function fetchOne(url) {
    return new Promise((resolve2) => {
      let settled = false;
      const finish = (v) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve2(v);
      };
      const timer = setTimeout(() => finish(null), FETCH_TIMEOUT_MS);
      try {
        const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        const headers = headersFor(url);
        const init = { cache: "no-store", signal: ctrl ? ctrl.signal : void 0 };
        if (headers) init.headers = headers;
        fetch(url, init).then((r) => r.ok ? r.text() : "").then((txt) => {
          if (!txt) return finish(null);
          try {
            finish(normalize(JSON.parse(txt)));
          } catch (e) {
            finish(null);
          }
        }).catch(() => finish(null));
      } catch (e) {
        finish(null);
      }
    });
  }
  async function fetchLatest() {
    const list = await Promise.all(versionUrls().map(fetchOne));
    let best = null;
    for (const it of list) {
      if (it && (!best || it.versionCode > best.versionCode)) best = it;
    }
    return best;
  }
  function formatSize(bytes) {
    if (!bytes || bytes <= 0) return "";
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
    return (bytes / 1024 / 1024).toFixed(1) + " MB";
  }
  function renderNotes(notes) {
    const ul = $2("updNotes");
    if (!ul) return;
    ul.innerHTML = "";
    const lines = notes.split(/\r?\n/);
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      const li = document.createElement("li");
      li.textContent = line.replace(/^[-*•]\s*/, "");
      if (/^[-*•]\s*/.test(line)) {
        ul.appendChild(li);
      } else {
        const p = document.createElement("div");
        p.style.margin = "2px 0 6px";
        p.style.fontWeight = "600";
        p.textContent = line;
        ul.appendChild(p);
      }
    }
  }
  var currentInfo = null;
  var busy = false;
  var dlLastAt = 0;
  var dlLastBytes = 0;
  var dlSpeed = 0;
  var currentSource = 0;
  var totalSources = 0;
  function resetSpeed() {
    dlLastAt = 0;
    dlLastBytes = 0;
    dlSpeed = 0;
  }
  function formatSpeed(bytesPerSec) {
    if (!bytesPerSec || !isFinite(bytesPerSec) || bytesPerSec <= 0) return "";
    if (bytesPerSec >= 1024 * 1024) return (bytesPerSec / 1024 / 1024).toFixed(2) + " MB/s";
    if (bytesPerSec >= 1024) return Math.round(bytesPerSec / 1024) + " KB/s";
    return Math.round(bytesPerSec) + " B/s";
  }
  function updateSwitchButton() {
    const sw = $2("updSwitch");
    if (!sw) return;
    if (!busy || !currentInfo || totalSources <= 1) {
      sw.style.display = "none";
      return;
    }
    const cur = currentSource > 0 ? currentSource : 1;
    const next = cur >= totalSources ? 1 : cur + 1;
    sw.style.display = "";
    sw.textContent = "\u6362\u6E90 \u2192 \u6E90" + next;
    sw.disabled = false;
  }
  function hideSwitchButton() {
    const sw = $2("updSwitch");
    if (sw) sw.style.display = "none";
  }
  function setBusy(on) {
    busy = on;
    const now = $2("updNow");
    const later = $2("updLater");
    if (now) now.disabled = on;
    if (later) later.disabled = on;
    updateSwitchButton();
  }
  function setStatus(text, warn) {
    const st = $2("updStatus");
    if (!st) return;
    st.textContent = text || "";
    st.classList.toggle("warn", !!warn);
  }
  function setProgress(pct) {
    const bar = $2("updBar");
    const wrap = $2("updBarWrap");
    if (!bar || !wrap) return;
    if (pct < 0) {
      wrap.style.display = "none";
      bar.style.width = "0%";
      return;
    }
    wrap.style.display = "block";
    bar.style.width = Math.max(0, Math.min(100, pct)) + "%";
  }
  function onDownloadProgress(d) {
    if (!d || typeof d !== "object") return;
    const stage = d.stage || "";
    const src = Number(d.source) || 0;
    const total = Number(d.sources) || 0;
    if (src > 0) currentSource = src;
    if (total > 0) totalSources = total;
    const srcText = src && total ? "\uFF08\u6E90 " + src + "/" + total + "\uFF09" : "";
    if (stage === "trying") {
      resetSpeed();
      updateSwitchButton();
      setStatus("\u6B63\u5728\u8FDE\u63A5\u4E0B\u8F7D\u6E90" + srcText + "\u2026");
      setProgress(0);
    } else if (stage === "downloading") {
      const received = Number(d.received) || 0;
      const all = Number(d.total) || 0;
      const pct = Number(d.percent);
      const now = Date.now();
      if (dlLastAt > 0 && received >= dlLastBytes) {
        const dt = (now - dlLastAt) / 1e3;
        if (dt >= 0.05) {
          const inst = (received - dlLastBytes) / dt;
          dlSpeed = dlSpeed > 0 ? dlSpeed * 0.65 + inst * 0.35 : inst;
          dlLastAt = now;
          dlLastBytes = received;
        }
      } else {
        dlLastAt = now;
        dlLastBytes = received;
      }
      const speedText = formatSpeed(dlSpeed);
      updateSwitchButton();
      if (pct >= 0 && isFinite(pct)) {
        setProgress(pct);
        setStatus(
          "\u6B63\u5728\u4E0B\u8F7D" + srcText + " " + Math.round(pct) + "%" + (speedText ? " \xB7 " + speedText : "") + (all > 0 ? "\uFF08" + formatSize(received) + " / " + formatSize(all) + "\uFF09" : "")
        );
      } else {
        setStatus("\u6B63\u5728\u4E0B\u8F7D" + srcText + " " + formatSize(received) + (speedText ? " \xB7 " + speedText : "") + "\u2026");
      }
    } else if (stage === "retry") {
      resetSpeed();
      updateSwitchButton();
      setStatus("\u6E90 " + src + "/" + total + " \u4E0B\u8F7D\u6216\u6821\u9A8C\u5931\u8D25\uFF0C\u81EA\u52A8\u6362\u4E0B\u4E00\u4E2A\u6E90\u91CD\u8BD5\u2026");
      setProgress(0);
    } else if (stage === "ready") {
      resetSpeed();
      hideSwitchButton();
      setProgress(100);
      setStatus("\u4E0B\u8F7D\u5B8C\u6210\uFF0C\u6B63\u5728\u6821\u9A8C\u5B89\u88C5\u5305\u2026");
    }
  }
  function closeDialog() {
    const m = $2("updModal");
    if (m) m.classList.remove("show");
    resetSpeed();
    currentSource = 0;
    totalSources = 0;
    setBusy(false);
    hideSwitchButton();
    setStatus("");
    setProgress(-1);
  }
  function showDialog(info, local) {
    currentInfo = info;
    const modal = $2("updModal");
    if (!modal) return;
    const title = $2("updTitle");
    if (title) title.textContent = "\u53D1\u73B0\u65B0\u7248\u672C v" + info.versionName;
    const badge = $2("updVerBadge");
    if (badge) badge.textContent = "\u5F53\u524D v" + local.versionName;
    renderNotes(info.notes || "\u5E38\u89C4\u66F4\u65B0");
    const size = formatSize(info.size);
    resetSpeed();
    currentSource = 0;
    totalSources = info.apkUrls.length;
    hideSwitchButton();
    setStatus(size ? "\u5B89\u88C5\u5305 " + size + "\uFF0C\u70B9\u51FB\u300C\u7ACB\u5373\u66F4\u65B0\u300D\u4E0B\u8F7D\u5E76\u5B89\u88C5" : "\u70B9\u51FB\u300C\u7ACB\u5373\u66F4\u65B0\u300D\u4E0B\u8F7D\u5E76\u5B89\u88C5");
    const now = $2("updNow");
    if (now) now.textContent = "\u7ACB\u5373\u66F4\u65B0";
    setProgress(-1);
    setBusy(false);
    modal.classList.add("show");
  }
  function showWhenUnlocked(info, local) {
    const ls = $2("lockScreen");
    const locked = !!ls && getComputedStyle(ls).display !== "none";
    if (!locked) {
      showDialog(info, local);
      return;
    }
    const started = Date.now();
    const timer = setInterval(() => {
      const el = $2("lockScreen");
      const stillLocked = !!el && getComputedStyle(el).display !== "none";
      if (!stillLocked) {
        clearInterval(timer);
        showDialog(info, local);
      } else if (Date.now() - started > UNLOCK_WAIT_MS) {
        clearInterval(timer);
      }
    }, 1500);
  }
  async function startInstall() {
    if (busy || !currentInfo) return;
    const p = getPlugin();
    if (!p) {
      setStatus("\u5F53\u524D\u7248\u672C\u4E0D\u652F\u6301\u5E94\u7528\u5185\u66F4\u65B0\uFF0C\u8BF7\u5230\u53D1\u5E03\u9875\u4E0B\u8F7D", true);
      return;
    }
    const info = currentInfo;
    resetSpeed();
    currentSource = 1;
    totalSources = info.apkUrls.length;
    setBusy(true);
    updateSwitchButton();
    setProgress(0);
    setStatus("\u6B63\u5728\u4E0B\u8F7D " + (formatSize(info.size) || "\u5B89\u88C5\u5305") + "\u2026");
    try {
      const tag = info.sha256.slice(0, 12);
      const urls = info.apkUrls.map((u2) => u2 + (u2.indexOf("?") >= 0 ? "&" : "?") + "v=" + tag);
      const res = await p.downloadAndInstall({
        urls,
        sha256: info.sha256,
        versionCode: info.versionCode,
        versionName: info.versionName
      });
      if (res && res.ok) {
        setStatus("\u5DF2\u6253\u5F00\u7CFB\u7EDF\u5B89\u88C5\u5668\uFF0C\u6309\u63D0\u793A\u5B8C\u6210\u66F4\u65B0");
        const now = $2("updNow");
        if (now) now.textContent = "\u5B8C\u6210";
        const later = $2("updLater");
        if (later) later.textContent = "\u5173\u95ED";
        setBusy(false);
        return;
      }
      const stage = res && res.stage;
      if (stage === "need-permission") {
        setProgress(100);
        setStatus("\u5B89\u88C5\u5305\u5DF2\u4E0B\u8F7D\u5E76\u6821\u9A8C\u901A\u8FC7\u3002\u9996\u6B21\u66F4\u65B0\u9700\u8981\u5728\u7CFB\u7EDF\u8BBE\u7F6E\u91CC\u5141\u8BB8\u672C\u5E94\u7528\u300C\u5B89\u88C5\u672A\u77E5\u5E94\u7528\u300D\uFF0C\u5F00\u542F\u540E\u8FD4\u56DE\u518D\u70B9\u300C\u7ACB\u5373\u66F4\u65B0\u300D", true);
        try {
          await p.openInstallPermissionSettings();
        } catch (e) {
        }
        setBusy(false);
        return;
      }
      if (stage === "hash-mismatch") {
        setProgress(-1);
        setStatus("\u6240\u6709\u4E0B\u8F7D\u6E90\u90FD\u6821\u9A8C\u5931\u8D25\uFF08\u53EF\u80FD\u88AB\u7BE1\u6539\u6216\u4E0B\u8F7D\u4E0D\u5B8C\u6574\uFF09\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", true);
      } else if (stage === "version-mismatch") {
        setProgress(-1);
        setStatus("\u5B89\u88C5\u5305\u7248\u672C\u4E0E\u66F4\u65B0\u6E05\u5355\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u62E6\u622A\uFF1B\u8BF7\u7A0D\u540E\u91CD\u8BD5\uFF0C\u6216\u5230\u53D1\u5E03\u9875\u624B\u52A8\u4E0B\u8F7D\u65B0\u7248", true);
      } else if (stage === "download-failed") {
        setProgress(-1);
        setStatus("\u4E0B\u8F7D\u5931\u8D25\uFF08\u5DF2\u5C1D\u8BD5\u5168\u90E8\u4E0B\u8F7D\u6E90\uFF09\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5", true);
      } else {
        setProgress(-1);
        setStatus("\u66F4\u65B0\u5931\u8D25\uFF1A" + (res && (res.detail || res.stage) || "unknown"), true);
      }
      setBusy(false);
    } catch (e) {
      setStatus("\u66F4\u65B0\u5931\u8D25\uFF1A" + String((e == null ? void 0 : e.message) || e), true);
      setBusy(false);
    }
  }
  async function check(manual) {
    if (!isAndroidApp()) return;
    const p = getPlugin();
    if (!p) return;
    const now = Date.now();
    if (!manual) {
      const last = parseInt(AppStore.getSync(UPDATE_LAST_CHECK_KEY) || "0", 10) || 0;
      if (now - last < CHECK_THROTTLE_MS) return;
    }
    AppStore.set(UPDATE_LAST_CHECK_KEY, String(now));
    let local;
    try {
      local = await p.getVersion();
    } catch (e) {
      return;
    }
    const latest = await fetchLatest();
    if (!latest) {
      if (manual) toast("\u68C0\u67E5\u66F4\u65B0\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC", "warn");
      return;
    }
    if (latest.versionCode > Number(local.versionCode)) {
      const skip = parseInt(AppStore.getSync(UPDATE_SKIP_KEY) || "0", 10) || 0;
      if (!manual && skip >= latest.versionCode) return;
      showWhenUnlocked(latest, local);
    } else if (manual) {
      toast("\u5DF2\u662F\u6700\u65B0\u7248\u672C v" + local.versionName, "");
    }
  }
  var initialized = false;
  var AppUpdater = {
    /** 初始化：填当前版本、绑按钮、延迟自动检查、回前台节流检查。重复调用无副作用。 */
    init() {
      if (initialized) return;
      if (!isAndroidApp()) return;
      const p = getPlugin();
      if (!p) return;
      initialized = true;
      p.getVersion().then((v) => {
        const el = $2("updVersion");
        if (el) el.textContent = "v" + v.versionName + " (" + v.versionCode + ")";
      }).catch(() => {
      });
      const btn = $2("btnCheckUpdate");
      if (btn) {
        btn.addEventListener("click", () => {
          if (busy) return;
          toast("\u6B63\u5728\u68C0\u67E5\u66F4\u65B0\u2026", "");
          void check(true);
        });
      }
      const later = $2("updLater");
      if (later) {
        later.addEventListener("click", () => {
          if (busy) return;
          if (currentInfo) {
            AppStore.set(UPDATE_SKIP_KEY, String(currentInfo.versionCode));
          }
          closeDialog();
        });
      }
      const now = $2("updNow");
      if (now) {
        now.addEventListener("click", () => {
          if (busy) return;
          void startInstall();
        });
      }
      const sw = $2("updSwitch");
      if (sw) {
        sw.addEventListener("click", () => {
          if (!busy || !currentInfo) return;
          const p2 = getPlugin();
          if (!p2 || typeof p2.switchSource !== "function") {
            toast("\u5F53\u524D\u7248\u672C\u4E0D\u652F\u6301\u624B\u52A8\u6362\u6E90\uFF0C\u8BF7\u5B89\u88C5\u6700\u65B0\u7248\u540E\u518D\u8BD5", "warn");
            return;
          }
          const cur = currentSource > 0 ? currentSource : 1;
          const next = totalSources > 1 && cur >= totalSources ? 1 : cur + 1;
          resetSpeed();
          setStatus("\u6B63\u5728\u5207\u6362\u5230\u6E90 " + next + "\u2026");
          try {
            p2.switchSource().catch(() => {
            });
          } catch (e) {
          }
        });
      }
      try {
        if (typeof p.addListener === "function") {
          const h = p.addListener("downloadProgress", onDownloadProgress);
          if (h && typeof h.then === "function") {
            h.catch(() => {
            });
          }
        }
      } catch (e) {
      }
      setTimeout(() => {
        void check(false);
      }, START_DELAY_MS);
      try {
        AppBridge.onResume(() => {
          void check(false);
        });
      } catch (e) {
      }
    },
    /** 手动检查（供调试 / 以后接快捷方式用）。 */
    checkNow() {
      return check(true);
    },
    /** 当前版本（测试用）。 */
    getVersion() {
      const p = getPlugin();
      return p ? p.getVersion().catch(() => null) : Promise.resolve(null);
    }
  };

  // src/finance.ts
  var finance_exports = {};
  __export(finance_exports, {
    BASE_LIMITS: () => BASE_LIMITS,
    BASIC_DEDUCTION: () => BASIC_DEDUCTION,
    BONUS_BRACKETS: () => BONUS_BRACKETS,
    BONUS_SEPARATE_LAST_YEAR: () => BONUS_SEPARATE_LAST_YEAR,
    CUMULATIVE_BRACKETS: () => CUMULATIVE_BRACKETS,
    DEFAULT_PROFILE: () => DEFAULT_PROFILE,
    DEFAULT_SOCIAL_PARAMS: () => DEFAULT_SOCIAL_PARAMS,
    RATES: () => RATES,
    UNEMPLOY_MIN_NEW: () => UNEMPLOY_MIN_NEW,
    UNEMPLOY_NEW_DATE: () => UNEMPLOY_NEW_DATE,
    bonusMergedTax: () => bonusMergedTax,
    bonusSeparateAllowed: () => bonusSeparateAllowed,
    bonusTax: () => bonusTax,
    bracketOf: () => bracketOf,
    compositionOf: () => compositionOf,
    computeYear: () => computeYear,
    cumulativeTax: () => cumulativeTax,
    effectiveTaxRate: () => effectiveTaxRate,
    monthOverMonth: () => monthOverMonth,
    normalizeTiers: () => normalizeTiers,
    peakMonth: () => peakMonth,
    recomputeInsurance: () => recomputeInsurance,
    resolvePensionMin: () => resolvePensionMin,
    resolveSocialForMonth: () => resolveSocialForMonth,
    resolveUnemployMin: () => resolveUnemployMin,
    round2: () => round2,
    settleYear: () => settleYear,
    toWan: () => toWan,
    trendOf: () => trendOf
  });
  var CUMULATIVE_BRACKETS = [
    { limit: 36e3, rate: 0.03, deduct: 0 },
    { limit: 144e3, rate: 0.1, deduct: 2520 },
    { limit: 3e5, rate: 0.2, deduct: 16920 },
    { limit: 42e4, rate: 0.25, deduct: 31920 },
    { limit: 66e4, rate: 0.3, deduct: 52920 },
    { limit: 96e4, rate: 0.35, deduct: 85920 },
    { limit: Infinity, rate: 0.45, deduct: 181920 }
  ];
  var BONUS_BRACKETS = [
    { limit: 3e3, rate: 0.03, deduct: 0 },
    { limit: 12e3, rate: 0.1, deduct: 210 },
    { limit: 25e3, rate: 0.2, deduct: 1410 },
    { limit: 35e3, rate: 0.25, deduct: 2660 },
    { limit: 55e3, rate: 0.3, deduct: 4410 },
    { limit: 8e4, rate: 0.35, deduct: 7160 },
    { limit: Infinity, rate: 0.45, deduct: 15160 }
  ];
  var BONUS_SEPARATE_LAST_YEAR = 2027;
  function bonusSeparateAllowed(year) {
    return !(year > BONUS_SEPARATE_LAST_YEAR);
  }
  var BASIC_DEDUCTION = 5e3;
  var RATES = { pension: 0.08, medical: 0.02, unemploy: 2e-3 };
  var BASE_LIMITS = {
    pensionMax: 27603,
    medicalMin: 6727,
    medicalMax: 33633,
    unemployMin: 2520,
    unemployMax: 44265
  };
  var UNEMPLOY_MIN_NEW = 2700;
  var UNEMPLOY_NEW_DATE = "2026-09";
  var TIER_KEYS = ["pensionMin", "pensionMax", "medicalMin", "medicalMax", "unemployMin", "unemployMax"];
  var DEFAULT_SOCIAL_PARAMS = {
    pension: RATES.pension,
    medical: RATES.medical,
    unemploy: RATES.unemploy,
    pensionMin: 5521,
    pensionMax: BASE_LIMITS.pensionMax,
    medicalMin: BASE_LIMITS.medicalMin,
    medicalMax: BASE_LIMITS.medicalMax,
    unemployMin: BASE_LIMITS.unemployMin,
    unemployMax: BASE_LIMITS.unemployMax
  };
  function normalizeTiers(raw) {
    var _a;
    if (!Array.isArray(raw)) return [];
    const valid = [];
    for (let i = 0; i < raw.length; i++) {
      const o = raw[i];
      if (!o || typeof o !== "object") continue;
      const from = String((_a = o.from) != null ? _a : "").trim();
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(from)) continue;
      const t = { from };
      for (let k = 0; k < TIER_KEYS.length; k++) {
        const key = TIER_KEYS[k];
        const v = Number(o[key]);
        if (Number.isFinite(v) && v > 0) t[key] = v;
      }
      valid.push(t);
    }
    valid.sort((a, b) => a.from < b.from ? -1 : a.from > b.from ? 1 : 0);
    const merged = [];
    for (let i = 0; i < valid.length; i++) {
      const t = valid[i];
      const last = merged[merged.length - 1];
      if (last && last.from === t.from) {
        for (let k = 0; k < TIER_KEYS.length; k++) {
          const key = TIER_KEYS[k];
          const v = t[key];
          if (typeof v === "number") last[key] = v;
        }
      } else {
        merged.push(t);
      }
    }
    return merged;
  }
  function resolveSocialForMonth(sp, year, month) {
    var _a, _b, _c, _d, _e, _f;
    const tiers = normalizeTiers(sp.tiers);
    if (tiers.length === 0) return sp;
    const ym = `${year}-${month < 10 ? "0" + month : month}`;
    const acc = {};
    let hit = false;
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      if (t.from <= ym) {
        hit = true;
        for (let k = 0; k < TIER_KEYS.length; k++) {
          const key = TIER_KEYS[k];
          const v = t[key];
          if (typeof v === "number") acc[key] = v;
        }
      }
    }
    if (!hit) return sp;
    return {
      ...sp,
      pensionMin: (_a = acc.pensionMin) != null ? _a : sp.pensionMin,
      pensionMax: (_b = acc.pensionMax) != null ? _b : sp.pensionMax,
      medicalMin: (_c = acc.medicalMin) != null ? _c : sp.medicalMin,
      medicalMax: (_d = acc.medicalMax) != null ? _d : sp.medicalMax,
      unemployMin: (_e = acc.unemployMin) != null ? _e : sp.unemployMin,
      unemployMax: (_f = acc.unemployMax) != null ? _f : sp.unemployMax
    };
  }
  function resolvePensionMin(sp, year, month) {
    return resolveSocialForMonth(sp, year, month).pensionMin;
  }
  function mergeSocialParams(p) {
    if (!p) {
      return DEFAULT_SOCIAL_PARAMS;
    }
    const pick = (k) => {
      const v = p[k];
      return typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : DEFAULT_SOCIAL_PARAMS[k];
    };
    return {
      pension: pick("pension"),
      medical: pick("medical"),
      unemploy: pick("unemploy"),
      pensionMin: pick("pensionMin"),
      pensionMax: pick("pensionMax"),
      medicalMin: pick("medicalMin"),
      medicalMax: pick("medicalMax"),
      unemployMin: pick("unemployMin"),
      unemployMax: pick("unemployMax"),
      unemployMinNew: typeof p.unemployMinNew === "number" && Number.isFinite(p.unemployMinNew) && p.unemployMinNew >= 0 ? p.unemployMinNew : void 0,
      unemployNewDate: typeof p.unemployNewDate === "string" ? p.unemployNewDate : void 0,
      tiers: normalizeTiers(p.tiers)
    };
  }
  function bracketOf(taxable) {
    if (taxable <= 0) {
      return { rate: 0, deduct: 0 };
    }
    for (let i = 0; i < CUMULATIVE_BRACKETS.length; i++) {
      if (taxable <= CUMULATIVE_BRACKETS[i].limit) {
        return CUMULATIVE_BRACKETS[i];
      }
    }
    return CUMULATIVE_BRACKETS[CUMULATIVE_BRACKETS.length - 1];
  }
  function cumulativeTax(taxable) {
    if (!(taxable > 0)) {
      return 0;
    }
    const b = bracketOf(taxable);
    return Math.max(0, taxable * b.rate - b.deduct);
  }
  function bonusTax(bonus, year) {
    if (!(bonus > 0)) {
      return 0;
    }
    if (typeof year === "number" && !bonusSeparateAllowed(year)) {
      return 0;
    }
    const monthly = bonus / 12;
    for (let i = 0; i < BONUS_BRACKETS.length; i++) {
      if (monthly <= BONUS_BRACKETS[i].limit) {
        return Math.max(0, bonus * BONUS_BRACKETS[i].rate - BONUS_BRACKETS[i].deduct);
      }
    }
    return 0;
  }
  function bonusMergedTax(taxableWithoutBonus, bonus) {
    return cumulativeTax(taxableWithoutBonus + bonus);
  }
  function clamp(v, min, max) {
    if (!isFinite(v)) {
      return min;
    }
    return v < min ? min : v > max ? max : v;
  }
  var DEFAULT_PROFILE = {
    enabled: false,
    joinMonth: 0,
    leaveMonth: 0,
    newSocialBase: 0,
    newFundBase: 0,
    gapMonths: 0,
    resetWithholding: true
  };
  function computeYear(year, months, profile = DEFAULT_PROFILE, extraDeduct = 0, socialParams, pensionMinFor, taxAdjust) {
    const out = [];
    let cumIncome = 0;
    let cumInsurance = 0;
    let cumWithheld = 0;
    let cumTax = 0;
    let monthsCount = 0;
    let elapsed = 0;
    const gapFrom = profile.enabled && profile.leaveMonth > 0 ? profile.leaveMonth + 1 : 0;
    const gapTo = profile.enabled && profile.joinMonth > 0 ? profile.joinMonth - 1 : 0;
    for (let m = 1; m <= 12; m++) {
      const src = months[m - 1] || emptyMonth(m);
      const inGap = gapFrom > 0 && gapTo >= gapFrom && m >= gapFrom && m <= gapTo;
      const onNewJob = profile.enabled && profile.joinMonth > 0 && m >= profile.joinMonth;
      const socialBase = onNewJob && profile.newSocialBase > 0 ? profile.newSocialBase : src.socialBase;
      const fundBase = onNewJob && profile.newFundBase > 0 ? profile.newFundBase : src.fundBase;
      let insurance = src.insurance;
      if (profile.enabled && inGap) {
        insurance = 0;
      } else if (onNewJob && src.insurancePaid && profile.newSocialBase > 0) {
        const baseSp = mergeSocialParams(socialParams);
        const monthSp = resolveSocialForMonth(baseSp, year, m);
        const pm = pensionMinFor ? pensionMinFor(year, m) : resolvePensionMin(baseSp, year, m);
        const um = resolveUnemployMin(monthSp, year, m);
        insurance = recomputeInsurance(socialBase, fundBase, src.fundRate, pm, monthSp, um);
      }
      const totalIncome2 = src.income + src.bonus;
      const separateBonus = bonusSeparateAllowed(year);
      let salaryTax = 0;
      if (src.hasData) {
        monthsCount++;
        elapsed++;
        cumIncome += src.income + (separateBonus ? 0 : src.bonus);
        cumInsurance += insurance;
        if (profile.enabled && profile.resetWithholding && onNewJob && m === profile.joinMonth) {
          cumIncome = src.income;
          cumInsurance = insurance;
          cumWithheld = 0;
          cumTax = 0;
          elapsed = 1;
        }
        const deductible = BASIC_DEDUCTION * elapsed + extraDeduct * elapsed;
        let taxable = cumIncome - cumInsurance - deductible;
        if (taxable < 0) {
          taxable = 0;
        }
        const due = cumulativeTax(taxable);
        salaryTax = Math.max(0, due - cumWithheld);
        const adj = taxAdjust ? Number(taxAdjust[m] || 0) : 0;
        if (isFinite(adj) && adj !== 0) {
          salaryTax = Math.max(0, salaryTax + adj);
        }
        cumWithheld += salaryTax;
        cumTax = due;
      }
      const bTax = src.hasData ? bonusTax(src.bonus, year) : 0;
      const totalTax2 = salaryTax + bTax;
      const net = totalIncome2 - insurance - src.deductions - totalTax2;
      const deductibleNow = BASIC_DEDUCTION * elapsed + extraDeduct * elapsed;
      let cumTaxable = cumIncome - cumInsurance - deductibleNow;
      if (cumTaxable < 0) {
        cumTaxable = 0;
      }
      out.push({
        ...src,
        ym: year + "-" + pad2(m),
        month: m,
        socialBase,
        fundBase,
        insurance,
        totalIncome: totalIncome2,
        salaryTax,
        totalTax: totalTax2,
        net,
        disposable: net + src.withdraw,
        cumulativeTaxable: cumTaxable,
        cumulativeTaxDue: cumTax,
        cumulativeWithheld: cumWithheld,
        gap: inGap
      });
    }
    let totalIncome = 0;
    let totalBonus = 0;
    let totalInsurance = 0;
    let totalDeductions = 0;
    let totalWithdraw = 0;
    let totalTax = 0;
    let totalSalaryTax = 0;
    let totalBonusTax = 0;
    let totalNet = 0;
    let totalDisposable = 0;
    for (let i = 0; i < out.length; i++) {
      const r = out[i];
      totalIncome += r.income;
      totalBonus += r.bonus;
      totalInsurance += r.insurance;
      totalDeductions += r.deductions;
      totalWithdraw += r.withdraw;
      totalTax += r.totalTax;
      totalSalaryTax += r.salaryTax;
      totalBonusTax += bonusTax(r.bonus, year);
      totalNet += r.net;
      totalDisposable += r.disposable;
    }
    return {
      year,
      months: out,
      monthsCount,
      totalIncome,
      totalBonus,
      totalInsurance,
      totalDeductions,
      totalWithdraw,
      totalTax,
      totalSalaryTax,
      totalBonusTax,
      totalNet,
      totalDisposable,
      finalTaxable: cumulativeTaxableOf(cumIncome, cumInsurance, elapsed, extraDeduct),
      finalCumulativeTax: cumTax
    };
  }
  function cumulativeTaxableOf(income, insurance, elapsed, extra) {
    const t = income - insurance - BASIC_DEDUCTION * elapsed - extra * elapsed;
    return t > 0 ? t : 0;
  }
  function emptyMonth(m) {
    return {
      month: m,
      hasData: false,
      income: 0,
      bonus: 0,
      insurance: 0,
      deductions: 0,
      withdraw: 0,
      fundBalance: 0,
      insurancePaid: false,
      socialBase: 0,
      fundBase: 0,
      fundRate: 5
    };
  }
  function resolveUnemployMin(sp, year, month) {
    const tiers = normalizeTiers(sp.tiers);
    if (tiers.length > 0) {
      const resolved = resolveSocialForMonth(sp, year, month);
      return resolved.unemployMin;
    }
    const newMin = sp.unemployMinNew;
    const date = sp.unemployNewDate;
    if (typeof newMin !== "number" || !Number.isFinite(newMin) || newMin <= 0) return sp.unemployMin;
    if (typeof date !== "string" || !/^\d{4}-\d{2}$/.test(date)) return sp.unemployMin;
    const ym = `${year}-${month < 10 ? "0" + month : month}`;
    return ym >= date ? newMin : sp.unemployMin;
  }
  function recomputeInsurance(socialBase, fundBase, fundRate, pensionMin, params, unemployMin) {
    const sp = mergeSocialParams(params);
    const s2 = socialBase > 0 ? socialBase : 0;
    const f2 = fundBase > 0 ? fundBase : 0;
    const r = (fundRate > 0 ? fundRate : 5) / 100;
    const pMin = typeof pensionMin === "number" && Number.isFinite(pensionMin) && pensionMin > 0 ? pensionMin : sp.pensionMin;
    const uMin = typeof unemployMin === "number" && Number.isFinite(unemployMin) && unemployMin > 0 ? unemployMin : sp.unemployMin;
    return clamp(s2, pMin, sp.pensionMax) * sp.pension + clamp(s2, sp.medicalMin, sp.medicalMax) * sp.medical + clamp(s2, uMin, sp.unemployMax) * sp.unemploy + f2 * r;
  }
  var MONTHS_PER_YEAR = 12;
  function settleYear(year, opts = {}) {
    const extra = opts.extraDeduct || 0;
    const settleMonths = MONTHS_PER_YEAR;
    const basic = BASIC_DEDUCTION * settleMonths;
    const extraTotal = extra * settleMonths;
    const totalIncome = year.totalIncome;
    const totalInsurance = year.totalInsurance;
    const taxableRaw = totalIncome - totalInsurance - basic - extraTotal;
    const taxable = taxableRaw > 0 ? taxableRaw : 0;
    const taxDue = cumulativeTax(taxable);
    const withheld = year.totalSalaryTax;
    const bTax = year.totalBonusTax;
    const refund = withheld - taxDue;
    const separateAllowed = bonusSeparateAllowed(year.year);
    const mergedTax = cumulativeTax(taxable + year.totalBonus);
    const mergedTotal = mergedTax;
    const separateTotal = taxDue + bTax;
    const bonusMergeSaving = separateAllowed ? separateTotal - mergedTotal : 0;
    const lines = [
      { key: "income", label: "\u7EFC\u5408\u6240\u5F97\uFF08\u5DE5\u8D44\uFF09", value: totalIncome, sign: "plain" },
      { key: "insurance", label: "\u51CF\uFF1A\u7D2F\u8BA1\u4E09\u9669\u4E00\u91D1", value: totalInsurance, sign: "minus" },
      { key: "basic", label: "\u51CF\uFF1A\u57FA\u672C\u51CF\u9664\u8D39\u7528\uFF085000 \xD7 " + settleMonths + "\uFF09", value: basic, sign: "minus" }
    ];
    if (extraTotal > 0) {
      lines.push({
        key: "extra",
        label: "\u51CF\uFF1A\u4E13\u9879\u9644\u52A0\u6263\u9664\uFF08" + extra + " \xD7 " + settleMonths + "\uFF09",
        value: extraTotal,
        sign: "minus"
      });
    }
    lines.push({ key: "taxable", label: "\u5E94\u7EB3\u7A0E\u6240\u5F97\u989D", value: taxable, sign: "plain" });
    lines.push({ key: "due", label: "\u5E94\u7EB3\u4E2A\u7A0E\uFF08\u5E74\u5EA6\u53E3\u5F84\uFF09", value: taxDue, sign: "plain" });
    lines.push({ key: "withheld", label: "\u5DF2\u9884\u6263\u4E2A\u7A0E", value: withheld, sign: "plain" });
    const reasons = [];
    if (!separateAllowed) {
      reasons.push(
        year.year + " \u5E74\u8D77\u5168\u5E74\u4E00\u6B21\u6027\u5956\u91D1\u5355\u72EC\u8BA1\u7A0E\u653F\u7B56\u5DF2\u5230\u671F\uFF0C\u5E74\u7EC8\u5956\u5DF2\u5E76\u5165\u7EFC\u5408\u6240\u5F97\u5408\u5E76\u8BA1\u7A0E\u3002"
      );
    }
    const unusedMonths = MONTHS_PER_YEAR - year.monthsCount;
    if (Math.abs(refund) < 1) {
      reasons.push("\u5168\u5E74\u7D2F\u8BA1\u9884\u6263\u4E0E\u5E74\u5EA6\u5E94\u7EB3\u7A0E\u989D\u4E00\u81F4\uFF0C\u65E0\u9700\u8865\u7A0E\uFF0C\u4E5F\u6CA1\u6709\u9000\u7A0E\u3002");
      if (unusedMonths > 0 && year.monthsCount > 0) {
        reasons.push(
          "\u672C\u5E74\u53EA\u5F55\u5165\u4E86 " + year.monthsCount + " \u4E2A\u6708\uFF0C\u4F46\u5E74\u5EA6\u6C47\u7B97\u7684\u57FA\u672C\u51CF\u9664\u8D39\u7528\u6309\u5168\u5E74 " + MONTHS_PER_YEAR * BASIC_DEDUCTION + " \u5143\u8BA1\uFF1B\u6536\u5165\u4E0D\u9AD8\u65F6\u4E24\u8005\u90FD\u62B5\u5230 0\uFF0C\u6240\u4EE5\u6301\u5E73\u3002"
        );
      }
    } else if (refund > 0) {
      reasons.push("\u5E74\u5EA6\u5E94\u7EB3\u7A0E\u989D\u4F4E\u4E8E\u5DF2\u9884\u6263\u7A0E\u989D\uFF0C\u53EF\u4EE5\u9000\u7A0E\u3002");
      if (unusedMonths > 0 && year.monthsCount > 0) {
        reasons.push(
          "\u672C\u5E74\u53EA\u5F55\u5165\u4E86 " + year.monthsCount + " \u4E2A\u6708\uFF08\u5E74\u4E2D\u5165\u804C\uFF09\uFF0C\u9884\u6263\u65F6\u53EA\u4EAB\u53D7\u4E86 " + year.monthsCount * BASIC_DEDUCTION + " \u5143\u51CF\u9664\u8D39\u7528\uFF0C\u6C47\u7B97\u6309\u5168\u5E74 " + MONTHS_PER_YEAR * BASIC_DEDUCTION + " \u5143\u8BA1\uFF0C\u5DEE\u989D " + unusedMonths * BASIC_DEDUCTION + " \u5143\u5F62\u6210\u9000\u7A0E\u3002"
        );
      }
      if (opts.hasJobChange && opts.resetWithholding === false) {
        reasons.push("\u6362\u5DE5\u4F5C\u540E\u7D2F\u8BA1\u9884\u6263\u672A\u91CD\u65B0\u8D77\u7B97\uFF0C\u5BFC\u81F4\u4E0A\u534A\u5E74\u591A\u9884\u6263\u3002");
      }
      if (extraTotal > 0) {
        reasons.push("\u4E13\u9879\u9644\u52A0\u6263\u9664\u5DF2\u8BA1\u5165\u6C47\u7B97\uFF0C\u4F46\u5DE5\u8D44\u672A\u6309\u6708\u62B5\u6263\u3002");
      }
    } else {
      reasons.push("\u5E74\u5EA6\u5E94\u7EB3\u7A0E\u989D\u9AD8\u4E8E\u5DF2\u9884\u6263\u7A0E\u989D\uFF0C\u9700\u8981\u8865\u7A0E\u3002");
      if (opts.gapMonths && opts.gapMonths > 0) {
        reasons.push("\u6709 " + opts.gapMonths + " \u4E2A\u6708\u793E\u4FDD\u65AD\u7F34\uFF0C\u9884\u6263\u65F6\u6263\u4E86\u4F46\u6C47\u7B97\u65F6\u4E0D\u80FD\u6263\u9664\u3002");
      }
      if (opts.hasJobChange) {
        reasons.push("\u6362\u5DE5\u4F5C\u5BFC\u81F4\u7D2F\u8BA1\u6536\u5165\u4E0E\u5DF2\u9884\u6263\u7A0E\u989D\u7684\u5BF9\u5E94\u5173\u7CFB\u88AB\u91CD\u7F6E\uFF0C\u4E24\u5904\u6536\u5165\u5408\u5E76\u540E\u53EF\u80FD\u8DF3\u6863\u3002");
      }
    }
    return {
      totalIncome,
      totalInsurance,
      basicDeduction: basic,
      extraDeduction: extraTotal,
      taxable,
      taxDue,
      withheld,
      bonusTaxDue: bTax,
      bonusWithheld: bTax,
      refund,
      bonusMergeSaving,
      lines,
      reasons
    };
  }
  function trendOf(year) {
    return year.months.map((m) => ({
      month: m.month,
      label: pad2(m.month),
      net: round2(m.net),
      disposable: round2(m.disposable),
      tax: round2(m.totalTax),
      insurance: round2(m.insurance),
      income: round2(m.totalIncome),
      hasData: m.hasData
    }));
  }
  function compositionOf(year) {
    const net = round2(year.totalNet);
    const insurance = round2(year.totalInsurance);
    const tax = round2(year.totalTax);
    const deductions = round2(year.totalDeductions);
    const totalDeduction = round2(insurance + tax + deductions);
    const gross = round2(net + totalDeduction);
    const pct = (v) => gross > 0 ? round2(v / gross * 100) : 0;
    const netPct = pct(net);
    const insurancePct = pct(insurance);
    const taxPct = pct(tax);
    const deductionPct = round2(Math.max(0, 100 - netPct - insurancePct - taxPct));
    return {
      net,
      insurance,
      tax,
      deductions,
      totalDeduction,
      netPct,
      insurancePct,
      taxPct,
      deductionPct
    };
  }
  function effectiveTaxRate(year) {
    const gross = year.totalIncome;
    if (!(gross > 0)) {
      return 0;
    }
    return round2(year.totalSalaryTax / gross * 100);
  }
  function monthOverMonth(points) {
    const res = [];
    for (let i = 0; i < points.length; i++) {
      if (i === 0 || !points[i].hasData || !points[i - 1].hasData) {
        res.push(null);
        continue;
      }
      res.push(round2(points[i].disposable - points[i - 1].disposable));
    }
    return res;
  }
  function peakMonth(points) {
    let best = null;
    for (let i = 0; i < points.length; i++) {
      if (!points[i].hasData) {
        continue;
      }
      if (!best || points[i].disposable > best.disposable) {
        best = points[i];
      }
    }
    return best;
  }
  function round2(v) {
    return Math.round((v + Number.EPSILON) * 100) / 100;
  }
  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }
  function toWan(v) {
    const w = v / 1e4;
    return (Math.abs(w) >= 100 ? w.toFixed(0) : w.toFixed(1)) + "\u4E07";
  }

  // src/index.ts
  function expose(api) {
    for (const name in api) {
      if (Object.prototype.hasOwnProperty.call(api, name)) {
        window[name] = api[name];
      }
    }
  }
  expose({
    AppStore,
    StorageKeys: storage_keys_exports,
    AppBridge,
    Backup,
    Lock,
    Lifecycle,
    AppUpdater,
    Finance: finance_exports
  });
})();
