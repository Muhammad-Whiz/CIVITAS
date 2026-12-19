const RUNTIME_PUBLIC_PATH = "server/chunks/ssr/[turbopack]_runtime.js";
const RELATIVE_ROOT_PATH = "..";
const ASSET_PREFIX = "/_next/";
/**
 * This file contains runtime types and functions that are shared between all
 * TurboPack ECMAScript runtimes.
 *
 * It will be prepended to the runtime code of each runtime.
 */ /* eslint-disable @typescript-eslint/no-unused-vars */ /// <reference path="./runtime-types.d.ts" />
const REEXPORTED_OBJECTS = new WeakMap();
/**
 * Constructs the `__turbopack_context__` object for a module.
 */ function Context(module, exports) {
    this.m = module;
    // We need to store this here instead of accessing it from the module object to:
    // 1. Make it available to factories directly, since we rewrite `this` to
    //    `__turbopack_context__.e` in CJS modules.
    // 2. Support async modules which rewrite `module.exports` to a promise, so we
    //    can still access the original exports object from functions like
    //    `esmExport`
    // Ideally we could find a new approach for async modules and drop this property altogether.
    this.e = exports;
}
const contextPrototype = Context.prototype;
const hasOwnProperty = Object.prototype.hasOwnProperty;
const toStringTag = typeof Symbol !== 'undefined' && Symbol.toStringTag;
function defineProp(obj, name, options) {
    if (!hasOwnProperty.call(obj, name)) Object.defineProperty(obj, name, options);
}
function getOverwrittenModule(moduleCache, id) {
    let module = moduleCache[id];
    if (!module) {
        // This is invoked when a module is merged into another module, thus it wasn't invoked via
        // instantiateModule and the cache entry wasn't created yet.
        module = createModuleObject(id);
        moduleCache[id] = module;
    }
    return module;
}
/**
 * Creates the module object. Only done here to ensure all module objects have the same shape.
 */ function createModuleObject(id) {
    return {
        exports: {},
        error: undefined,
        id,
        namespaceObject: undefined
    };
}
const BindingTag_Value = 0;
/**
 * Adds the getters to the exports object.
 */ function esm(exports, bindings) {
    defineProp(exports, '__esModule', {
        value: true
    });
    if (toStringTag) defineProp(exports, toStringTag, {
        value: 'Module'
    });
    let i = 0;
    while(i < bindings.length){
        const propName = bindings[i++];
        const tagOrFunction = bindings[i++];
        if (typeof tagOrFunction === 'number') {
            if (tagOrFunction === BindingTag_Value) {
                defineProp(exports, propName, {
                    value: bindings[i++],
                    enumerable: true,
                    writable: false
                });
            } else {
                throw new Error(`unexpected tag: ${tagOrFunction}`);
            }
        } else {
            const getterFn = tagOrFunction;
            if (typeof bindings[i] === 'function') {
                const setterFn = bindings[i++];
                defineProp(exports, propName, {
                    get: getterFn,
                    set: setterFn,
                    enumerable: true
                });
            } else {
                defineProp(exports, propName, {
                    get: getterFn,
                    enumerable: true
                });
            }
        }
    }
    Object.seal(exports);
}
/**
 * Makes the module an ESM with exports
 */ function esmExport(bindings, id) {
    let module;
    let exports;
    if (id != null) {
        module = getOverwrittenModule(this.c, id);
        exports = module.exports;
    } else {
        module = this.m;
        exports = this.e;
    }
    module.namespaceObject = exports;
    esm(exports, bindings);
}
contextPrototype.s = esmExport;
function ensureDynamicExports(module, exports) {
    let reexportedObjects = REEXPORTED_OBJECTS.get(module);
    if (!reexportedObjects) {
        REEXPORTED_OBJECTS.set(module, reexportedObjects = []);
        module.exports = module.namespaceObject = new Proxy(exports, {
            get (target, prop) {
                if (hasOwnProperty.call(target, prop) || prop === 'default' || prop === '__esModule') {
                    return Reflect.get(target, prop);
                }
                for (const obj of reexportedObjects){
                    const value = Reflect.get(obj, prop);
                    if (value !== undefined) return value;
                }
                return undefined;
            },
            ownKeys (target) {
                const keys = Reflect.ownKeys(target);
                for (const obj of reexportedObjects){
                    for (const key of Reflect.ownKeys(obj)){
                        if (key !== 'default' && !keys.includes(key)) keys.push(key);
                    }
                }
                return keys;
            }
        });
    }
    return reexportedObjects;
}
/**
 * Dynamically exports properties from an object
 */ function dynamicExport(object, id) {
    let module;
    let exports;
    if (id != null) {
        module = getOverwrittenModule(this.c, id);
        exports = module.exports;
    } else {
        module = this.m;
        exports = this.e;
    }
    const reexportedObjects = ensureDynamicExports(module, exports);
    if (typeof object === 'object' && object !== null) {
        reexportedObjects.push(object);
    }
}
contextPrototype.j = dynamicExport;
function exportValue(value, id) {
    let module;
    if (id != null) {
        module = getOverwrittenModule(this.c, id);
    } else {
        module = this.m;
    }
    module.exports = value;
}
contextPrototype.v = exportValue;
function exportNamespace(namespace, id) {
    let module;
    if (id != null) {
        module = getOverwrittenModule(this.c, id);
    } else {
        module = this.m;
    }
    module.exports = module.namespaceObject = namespace;
}
contextPrototype.n = exportNamespace;
function createGetter(obj, key) {
    return ()=>obj[key];
}
/**
 * @returns prototype of the object
 */ const getProto = Object.getPrototypeOf ? (obj)=>Object.getPrototypeOf(obj) : (obj)=>obj.__proto__;
/** Prototypes that are not expanded for exports */ const LEAF_PROTOTYPES = [
    null,
    getProto({}),
    getProto([]),
    getProto(getProto)
];
/**
 * @param raw
 * @param ns
 * @param allowExportDefault
 *   * `false`: will have the raw module as default export
 *   * `true`: will have the default property as default export
 */ function interopEsm(raw, ns, allowExportDefault) {
    const bindings = [];
    let defaultLocation = -1;
    for(let current = raw; (typeof current === 'object' || typeof current === 'function') && !LEAF_PROTOTYPES.includes(current); current = getProto(current)){
        for (const key of Object.getOwnPropertyNames(current)){
            bindings.push(key, createGetter(raw, key));
            if (defaultLocation === -1 && key === 'default') {
                defaultLocation = bindings.length - 1;
            }
        }
    }
    // this is not really correct
    // we should set the `default` getter if the imported module is a `.cjs file`
    if (!(allowExportDefault && defaultLocation >= 0)) {
        // Replace the binding with one for the namespace itself in order to preserve iteration order.
        if (defaultLocation >= 0) {
            // Replace the getter with the value
            bindings.splice(defaultLocation, 1, BindingTag_Value, raw);
        } else {
            bindings.push('default', BindingTag_Value, raw);
        }
    }
    esm(ns, bindings);
    return ns;
}
function createNS(raw) {
    if (typeof raw === 'function') {
        return function(...args) {
            return raw.apply(this, args);
        };
    } else {
        return Object.create(null);
    }
}
function esmImport(id) {
    const module = getOrInstantiateModuleFromParent(id, this.m);
    // any ES module has to have `module.namespaceObject` defined.
    if (module.namespaceObject) return module.namespaceObject;
    // only ESM can be an async module, so we don't need to worry about exports being a promise here.
    const raw = module.exports;
    return module.namespaceObject = interopEsm(raw, createNS(raw), raw && raw.__esModule);
}
contextPrototype.i = esmImport;
function asyncLoader(moduleId) {
    const loader = this.r(moduleId);
    return loader(esmImport.bind(this));
}
contextPrototype.A = asyncLoader;
// Add a simple runtime require so that environments without one can still pass
// `typeof require` CommonJS checks so that exports are correctly registered.
const runtimeRequire = // @ts-ignore
typeof require === 'function' ? require : function require1() {
    throw new Error('Unexpected use of runtime require');
};
contextPrototype.t = runtimeRequire;
function commonJsRequire(id) {
    return getOrInstantiateModuleFromParent(id, this.m).exports;
}
contextPrototype.r = commonJsRequire;
/**
 * Remove fragments and query parameters since they are never part of the context map keys
 *
 * This matches how we parse patterns at resolving time.  Arguably we should only do this for
 * strings passed to `import` but the resolve does it for `import` and `require` and so we do
 * here as well.
 */ function parseRequest(request) {
    // Per the URI spec fragments can contain `?` characters, so we should trim it off first
    // https://datatracker.ietf.org/doc/html/rfc3986#section-3.5
    const hashIndex = request.indexOf('#');
    if (hashIndex !== -1) {
        request = request.substring(0, hashIndex);
    }
    const queryIndex = request.indexOf('?');
    if (queryIndex !== -1) {
        request = request.substring(0, queryIndex);
    }
    return request;
}
/**
 * `require.context` and require/import expression runtime.
 */ function moduleContext(map) {
    function moduleContext(id) {
        id = parseRequest(id);
        if (hasOwnProperty.call(map, id)) {
            return map[id].module();
        }
        const e = new Error(`Cannot find module '${id}'`);
        e.code = 'MODULE_NOT_FOUND';
        throw e;
    }
    moduleContext.keys = ()=>{
        return Object.keys(map);
    };
    moduleContext.resolve = (id)=>{
        id = parseRequest(id);
        if (hasOwnProperty.call(map, id)) {
            return map[id].id();
        }
        const e = new Error(`Cannot find module '${id}'`);
        e.code = 'MODULE_NOT_FOUND';
        throw e;
    };
    moduleContext.import = async (id)=>{
        return await moduleContext(id);
    };
    return moduleContext;
}
contextPrototype.f = moduleContext;
/**
 * Returns the path of a chunk defined by its data.
 */ function getChunkPath(chunkData) {
    return typeof chunkData === 'string' ? chunkData : chunkData.path;
}
function isPromise(maybePromise) {
    return maybePromise != null && typeof maybePromise === 'object' && 'then' in maybePromise && typeof maybePromise.then === 'function';
}
function isAsyncModuleExt(obj) {
    return turbopackQueues in obj;
}
function createPromise() {
    let resolve;
    let reject;
    const promise = new Promise((res, rej)=>{
        reject = rej;
        resolve = res;
    });
    return {
        promise,
        resolve: resolve,
        reject: reject
    };
}
// Load the CompressedmoduleFactories of a chunk into the `moduleFactories` Map.
// The CompressedModuleFactories format is
// - 1 or more module ids
// - a module factory function
// So walking this is a little complex but the flat structure is also fast to
// traverse, we can use `typeof` operators to distinguish the two cases.
function installCompressedModuleFactories(chunkModules, offset, moduleFactories, newModuleId) {
    let i = offset;
    while(i < chunkModules.length){
        let moduleId = chunkModules[i];
        let end = i + 1;
        // Find our factory function
        while(end < chunkModules.length && typeof chunkModules[end] !== 'function'){
            end++;
        }
        if (end === chunkModules.length) {
            throw new Error('malformed chunk format, expected a factory function');
        }
        // Each chunk item has a 'primary id' and optional additional ids. If the primary id is already
        // present we know all the additional ids are also present, so we don't need to check.
        if (!moduleFactories.has(moduleId)) {
            const moduleFactoryFn = chunkModules[end];
            applyModuleFactoryName(moduleFactoryFn);
            newModuleId?.(moduleId);
            for(; i < end; i++){
                moduleId = chunkModules[i];
                moduleFactories.set(moduleId, moduleFactoryFn);
            }
        }
        i = end + 1; // end is pointing at the last factory advance to the next id or the end of the array.
    }
}
// everything below is adapted from webpack
// https://github.com/webpack/webpack/blob/6be4065ade1e252c1d8dcba4af0f43e32af1bdc1/lib/runtime/AsyncModuleRuntimeModule.js#L13
const turbopackQueues = Symbol('turbopack queues');
const turbopackExports = Symbol('turbopack exports');
const turbopackError = Symbol('turbopack error');
function resolveQueue(queue) {
    if (queue && queue.status !== 1) {
        queue.status = 1;
        queue.forEach((fn)=>fn.queueCount--);
        queue.forEach((fn)=>fn.queueCount-- ? fn.queueCount++ : fn());
    }
}
function wrapDeps(deps) {
    return deps.map((dep)=>{
        if (dep !== null && typeof dep === 'object') {
            if (isAsyncModuleExt(dep)) return dep;
            if (isPromise(dep)) {
                const queue = Object.assign([], {
                    status: 0
                });
                const obj = {
                    [turbopackExports]: {},
                    [turbopackQueues]: (fn)=>fn(queue)
                };
                dep.then((res)=>{
                    obj[turbopackExports] = res;
                    resolveQueue(queue);
                }, (err)=>{
                    obj[turbopackError] = err;
                    resolveQueue(queue);
                });
                return obj;
            }
        }
        return {
            [turbopackExports]: dep,
            [turbopackQueues]: ()=>{}
        };
    });
}
function asyncModule(body, hasAwait) {
    const module = this.m;
    const queue = hasAwait ? Object.assign([], {
        status: -1
    }) : undefined;
    const depQueues = new Set();
    const { resolve, reject, promise: rawPromise } = createPromise();
    const promise = Object.assign(rawPromise, {
        [turbopackExports]: module.exports,
        [turbopackQueues]: (fn)=>{
            queue && fn(queue);
            depQueues.forEach(fn);
            promise['catch'](()=>{});
        }
    });
    const attributes = {
        get () {
            return promise;
        },
        set (v) {
            // Calling `esmExport` leads to this.
            if (v !== promise) {
                promise[turbopackExports] = v;
            }
        }
    };
    Object.defineProperty(module, 'exports', attributes);
    Object.defineProperty(module, 'namespaceObject', attributes);
    function handleAsyncDependencies(deps) {
        const currentDeps = wrapDeps(deps);
        const getResult = ()=>currentDeps.map((d)=>{
                if (d[turbopackError]) throw d[turbopackError];
                return d[turbopackExports];
            });
        const { promise, resolve } = createPromise();
        const fn = Object.assign(()=>resolve(getResult), {
            queueCount: 0
        });
        function fnQueue(q) {
            if (q !== queue && !depQueues.has(q)) {
                depQueues.add(q);
                if (q && q.status === 0) {
                    fn.queueCount++;
                    q.push(fn);
                }
            }
        }
        currentDeps.map((dep)=>dep[turbopackQueues](fnQueue));
        return fn.queueCount ? promise : getResult();
    }
    function asyncResult(err) {
        if (err) {
            reject(promise[turbopackError] = err);
        } else {
            resolve(promise[turbopackExports]);
        }
        resolveQueue(queue);
    }
    body(handleAsyncDependencies, asyncResult);
    if (queue && queue.status === -1) {
        queue.status = 0;
    }
}
contextPrototype.a = asyncModule;
/**
 * A pseudo "fake" URL object to resolve to its relative path.
 *
 * When UrlRewriteBehavior is set to relative, calls to the `new URL()` will construct url without base using this
 * runtime function to generate context-agnostic urls between different rendering context, i.e ssr / client to avoid
 * hydration mismatch.
 *
 * This is based on webpack's existing implementation:
 * https://github.com/webpack/webpack/blob/87660921808566ef3b8796f8df61bd79fc026108/lib/runtime/RelativeUrlRuntimeModule.js
 */ const relativeURL = function relativeURL(inputUrl) {
    const realUrl = new URL(inputUrl, 'x:/');
    const values = {};
    for(const key in realUrl)values[key] = realUrl[key];
    values.href = inputUrl;
    values.pathname = inputUrl.replace(/[?#].*/, '');
    values.origin = values.protocol = '';
    values.toString = values.toJSON = (..._args)=>inputUrl;
    for(const key in values)Object.defineProperty(this, key, {
        enumerable: true,
        configurable: true,
        value: values[key]
    });
};
relativeURL.prototype = URL.prototype;
contextPrototype.U = relativeURL;
/**
 * Utility function to ensure all variants of an enum are handled.
 */ function invariant(never, computeMessage) {
    throw new Error(`Invariant: ${computeMessage(never)}`);
}
/**
 * A stub function to make `require` available but non-functional in ESM.
 */ function requireStub(_moduleId) {
    throw new Error('dynamic usage of require is not supported');
}
contextPrototype.z = requireStub;
// Make `globalThis` available to the module in a way that cannot be shadowed by a local variable.
contextPrototype.g = globalThis;
function applyModuleFactoryName(factory) {
    // Give the module factory a nice name to improve stack traces.
    Object.defineProperty(factory, 'name', {
        value: 'module evaluation'
    });
}
/// <reference path="../shared/runtime-utils.ts" />
/// A 'base' utilities to support runtime can have externals.
/// Currently this is for node.js / edge runtime both.
/// If a fn requires node.js specific behavior, it should be placed in `node-external-utils` instead.
async function externalImport(id) {
    let raw;
    try {
        switch (id) {
  case "next/dist/compiled/@vercel/og/index.node.js":
    raw = await import("next/dist/compiled/@vercel/og/index.edge.js");
    break;
  default:
    raw = await import(id);
};
    } catch (err) {
        // TODO(alexkirsz) This can happen when a client-side module tries to load
        // an external module we don't provide a shim for (e.g. querystring, url).
        // For now, we fail semi-silently, but in the future this should be a
        // compilation error.
        throw new Error(`Failed to load external module ${id}: ${err}`);
    }
    if (raw && raw.__esModule && raw.default && 'default' in raw.default) {
        return interopEsm(raw.default, createNS(raw), true);
    }
    return raw;
}
contextPrototype.y = externalImport;
function externalRequire(id, thunk, esm = false) {
    let raw;
    try {
        raw = thunk();
    } catch (err) {
        // TODO(alexkirsz) This can happen when a client-side module tries to load
        // an external module we don't provide a shim for (e.g. querystring, url).
        // For now, we fail semi-silently, but in the future this should be a
        // compilation error.
        throw new Error(`Failed to load external module ${id}: ${err}`);
    }
    if (!esm || raw.__esModule) {
        return raw;
    }
    return interopEsm(raw, createNS(raw), true);
}
externalRequire.resolve = (id, options)=>{
    return require.resolve(id, options);
};
contextPrototype.x = externalRequire;
/* eslint-disable @typescript-eslint/no-unused-vars */ const path = require('path');
const relativePathToRuntimeRoot = path.relative(RUNTIME_PUBLIC_PATH, '.');
// Compute the relative path to the `distDir`.
const relativePathToDistRoot = path.join(relativePathToRuntimeRoot, RELATIVE_ROOT_PATH);
const RUNTIME_ROOT = path.resolve(__filename, relativePathToRuntimeRoot);
// Compute the absolute path to the root, by stripping distDir from the absolute path to this file.
const ABSOLUTE_ROOT = path.resolve(__filename, relativePathToDistRoot);
/**
 * Returns an absolute path to the given module path.
 * Module path should be relative, either path to a file or a directory.
 *
 * This fn allows to calculate an absolute path for some global static values, such as
 * `__dirname` or `import.meta.url` that Turbopack will not embeds in compile time.
 * See ImportMetaBinding::code_generation for the usage.
 */ function resolveAbsolutePath(modulePath) {
    if (modulePath) {
        return path.join(ABSOLUTE_ROOT, modulePath);
    }
    return ABSOLUTE_ROOT;
}
Context.prototype.P = resolveAbsolutePath;
/* eslint-disable @typescript-eslint/no-unused-vars */ /// <reference path="../shared/runtime-utils.ts" />
function readWebAssemblyAsResponse(path) {
    const { createReadStream } = require('fs');
    const { Readable } = require('stream');
    const stream = createReadStream(path);
    // @ts-ignore unfortunately there's a slight type mismatch with the stream.
    return new Response(Readable.toWeb(stream), {
        headers: {
            'content-type': 'application/wasm'
        }
    });
}
async function compileWebAssemblyFromPath(path) {
    const response = readWebAssemblyAsResponse(path);
    return await WebAssembly.compileStreaming(response);
}
async function instantiateWebAssemblyFromPath(path, importsObj) {
    const response = readWebAssemblyAsResponse(path);
    const { instance } = await WebAssembly.instantiateStreaming(response, importsObj);
    return instance.exports;
}
/* eslint-disable @typescript-eslint/no-unused-vars */ /// <reference path="../shared/runtime-utils.ts" />
/// <reference path="../shared-node/base-externals-utils.ts" />
/// <reference path="../shared-node/node-externals-utils.ts" />
/// <reference path="../shared-node/node-wasm-utils.ts" />
var SourceType = /*#__PURE__*/ function(SourceType) {
    /**
   * The module was instantiated because it was included in an evaluated chunk's
   * runtime.
   * SourceData is a ChunkPath.
   */ SourceType[SourceType["Runtime"] = 0] = "Runtime";
    /**
   * The module was instantiated because a parent module imported it.
   * SourceData is a ModuleId.
   */ SourceType[SourceType["Parent"] = 1] = "Parent";
    return SourceType;
}(SourceType || {});
process.env.TURBOPACK = '1';
const nodeContextPrototype = Context.prototype;
const url = require('url');
const moduleFactories = new Map();
nodeContextPrototype.M = moduleFactories;
const moduleCache = Object.create(null);
nodeContextPrototype.c = moduleCache;
/**
 * Returns an absolute path to the given module's id.
 */ function resolvePathFromModule(moduleId) {
    const exported = this.r(moduleId);
    const exportedPath = exported?.default ?? exported;
    if (typeof exportedPath !== 'string') {
        return exported;
    }
    const strippedAssetPrefix = exportedPath.slice(ASSET_PREFIX.length);
    const resolved = path.resolve(RUNTIME_ROOT, strippedAssetPrefix);
    return url.pathToFileURL(resolved).href;
}
nodeContextPrototype.R = resolvePathFromModule;
function loadRuntimeChunk(sourcePath, chunkData) {
    if (typeof chunkData === 'string') {
        loadRuntimeChunkPath(sourcePath, chunkData);
    } else {
        loadRuntimeChunkPath(sourcePath, chunkData.path);
    }
}
const loadedChunks = new Set();
const unsupportedLoadChunk = Promise.resolve(undefined);
const loadedChunk = Promise.resolve(undefined);
const chunkCache = new Map();
function clearChunkCache() {
    chunkCache.clear();
}
function loadRuntimeChunkPath(sourcePath, chunkPath) {
    if (!isJs(chunkPath)) {
        // We only support loading JS chunks in Node.js.
        // This branch can be hit when trying to load a CSS chunk.
        return;
    }
    if (loadedChunks.has(chunkPath)) {
        return;
    }
    try {
        const resolved = path.resolve(RUNTIME_ROOT, chunkPath);
        const chunkModules = requireChunk(chunkPath);
        installCompressedModuleFactories(chunkModules, 0, moduleFactories);
        loadedChunks.add(chunkPath);
    } catch (cause) {
        let errorMessage = `Failed to load chunk ${chunkPath}`;
        if (sourcePath) {
            errorMessage += ` from runtime for chunk ${sourcePath}`;
        }
        const error = new Error(errorMessage, {
            cause
        });
        error.name = 'ChunkLoadError';
        throw error;
    }
}
function loadChunkAsync(chunkData) {
    const chunkPath = typeof chunkData === 'string' ? chunkData : chunkData.path;
    if (!isJs(chunkPath)) {
        // We only support loading JS chunks in Node.js.
        // This branch can be hit when trying to load a CSS chunk.
        return unsupportedLoadChunk;
    }
    let entry = chunkCache.get(chunkPath);
    if (entry === undefined) {
        try {
            // resolve to an absolute path to simplify `require` handling
            const resolved = path.resolve(RUNTIME_ROOT, chunkPath);
            // TODO: consider switching to `import()` to enable concurrent chunk loading and async file io
            // However this is incompatible with hot reloading (since `import` doesn't use the require cache)
            const chunkModules = requireChunk(chunkPath);
            installCompressedModuleFactories(chunkModules, 0, moduleFactories);
            entry = loadedChunk;
        } catch (cause) {
            const errorMessage = `Failed to load chunk ${chunkPath} from module ${this.m.id}`;
            const error = new Error(errorMessage, {
                cause
            });
            error.name = 'ChunkLoadError';
            // Cache the failure promise, future requests will also get this same rejection
            entry = Promise.reject(error);
        }
        chunkCache.set(chunkPath, entry);
    }
    // TODO: Return an instrumented Promise that React can use instead of relying on referential equality.
    return entry;
}
contextPrototype.l = loadChunkAsync;
function loadChunkAsyncByUrl(chunkUrl) {
    const path1 = url.fileURLToPath(new URL(chunkUrl, RUNTIME_ROOT));
    return loadChunkAsync.call(this, path1);
}
contextPrototype.L = loadChunkAsyncByUrl;
async function loadWebAssembly(chunkPath, _edgeModule, imports) {
  const mod = await loadWasmChunk(chunkPath);
  const { exports } = await WebAssembly.instantiate(mod, imports);
  return exports;
}
contextPrototype.w = loadWebAssembly;
function loadWebAssemblyModule(chunkPath, _edgeModule) {
  return loadWasmChunk(chunkPath);
}
contextPrototype.u = loadWebAssemblyModule;
function getWorkerBlobURL(_chunks) {
    throw new Error('Worker blobs are not implemented yet for Node.js');
}
nodeContextPrototype.b = getWorkerBlobURL;
function instantiateModule(id, sourceType, sourceData) {
    const moduleFactory = moduleFactories.get(id);
    if (typeof moduleFactory !== 'function') {
        // This can happen if modules incorrectly handle HMR disposes/updates,
        // e.g. when they keep a `setTimeout` around which still executes old code
        // and contains e.g. a `require("something")` call.
        let instantiationReason;
        switch(sourceType){
            case 0:
                instantiationReason = `as a runtime entry of chunk ${sourceData}`;
                break;
            case 1:
                instantiationReason = `because it was required from module ${sourceData}`;
                break;
            default:
                invariant(sourceType, (sourceType)=>`Unknown source type: ${sourceType}`);
        }
        throw new Error(`Module ${id} was instantiated ${instantiationReason}, but the module factory is not available.`);
    }
    const module1 = createModuleObject(id);
    const exports = module1.exports;
    moduleCache[id] = module1;
    const context = new Context(module1, exports);
    // NOTE(alexkirsz) This can fail when the module encounters a runtime error.
    try {
        moduleFactory(context, module1, exports);
    } catch (error) {
        module1.error = error;
        throw error;
    }
    module1.loaded = true;
    if (module1.namespaceObject && module1.exports !== module1.namespaceObject) {
        // in case of a circular dependency: cjs1 -> esm2 -> cjs1
        interopEsm(module1.exports, module1.namespaceObject);
    }
    return module1;
}
/**
 * Retrieves a module from the cache, or instantiate it if it is not cached.
 */ // @ts-ignore
function getOrInstantiateModuleFromParent(id, sourceModule) {
    const module1 = moduleCache[id];
    if (module1) {
        if (module1.error) {
            throw module1.error;
        }
        return module1;
    }
    return instantiateModule(id, 1, sourceModule.id);
}
/**
 * Instantiates a runtime module.
 */ function instantiateRuntimeModule(chunkPath, moduleId) {
    return instantiateModule(moduleId, 0, chunkPath);
}
/**
 * Retrieves a module from the cache, or instantiate it as a runtime module if it is not cached.
 */ // @ts-ignore TypeScript doesn't separate this module space from the browser runtime
function getOrInstantiateRuntimeModule(chunkPath, moduleId) {
    const module1 = moduleCache[moduleId];
    if (module1) {
        if (module1.error) {
            throw module1.error;
        }
        return module1;
    }
    return instantiateRuntimeModule(chunkPath, moduleId);
}
const regexJsUrl = /\.js(?:\?[^#]*)?(?:#.*)?$/;
/**
 * Checks if a given path/URL ends with .js, optionally followed by ?query or #fragment.
 */ function isJs(chunkUrlOrPath) {
    return regexJsUrl.test(chunkUrlOrPath);
}
module.exports = (sourcePath)=>({
        m: (id)=>getOrInstantiateRuntimeModule(sourcePath, id),
        c: (chunkData)=>loadRuntimeChunk(sourcePath, chunkData)
    });


//# sourceMappingURL=%5Bturbopack%5D_runtime.js.map

  function requireChunk(chunkPath) {
    switch(chunkPath) {
      case "server/chunks/ssr/[externals]__713837fb._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[externals]__713837fb._.js");
      case "server/chunks/ssr/[root-of-the-server]__117b0fc9._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__117b0fc9._.js");
      case "server/chunks/ssr/[root-of-the-server]__2a176908._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__2a176908._.js");
      case "server/chunks/ssr/[root-of-the-server]__c7e2e2c2._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__c7e2e2c2._.js");
      case "server/chunks/ssr/[root-of-the-server]__cb4ef864._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__cb4ef864._.js");
      case "server/chunks/ssr/[root-of-the-server]__ccbb39aa._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__ccbb39aa._.js");
      case "server/chunks/ssr/[turbopack]_runtime.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[turbopack]_runtime.js");
      case "server/chunks/ssr/_0adbbeb3._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_0adbbeb3._.js");
      case "server/chunks/ssr/_a8f4a094._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_a8f4a094._.js");
      case "server/chunks/ssr/_e0f8c3b8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_e0f8c3b8._.js");
      case "server/chunks/ssr/_e1a037e4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_e1a037e4._.js");
      case "server/chunks/ssr/_eab5eeee._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_eab5eeee._.js");
      case "server/chunks/ssr/_next-internal_server_app__not-found_page_actions_554ec2bf.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app__not-found_page_actions_554ec2bf.js");
      case "server/chunks/ssr/node_modules_9d274f27._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_9d274f27._.js");
      case "server/chunks/ssr/node_modules_@opennextjs_cloudflare_dist_api_index_5dea73e3.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_@opennextjs_cloudflare_dist_api_index_5dea73e3.js");
      case "server/chunks/ssr/node_modules_@radix-ui_72186734._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_@radix-ui_72186734._.js");
      case "server/chunks/ssr/node_modules_ac02866a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_ac02866a._.js");
      case "server/chunks/ssr/node_modules_c255c8e3._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_c255c8e3._.js");
      case "server/chunks/ssr/node_modules_lenis_dist_lenis_mjs_03fd5d20._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_lenis_dist_lenis_mjs_03fd5d20._.js");
      case "server/chunks/ssr/node_modules_next_920e7746._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_920e7746._.js");
      case "server/chunks/ssr/node_modules_next_dist_174ae28d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_174ae28d._.js");
      case "server/chunks/ssr/node_modules_next_dist_3bd4d890._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_3bd4d890._.js");
      case "server/chunks/ssr/node_modules_next_dist_4b9a0874._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_4b9a0874._.js");
      case "server/chunks/ssr/node_modules_next_dist_c52c49e7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_c52c49e7._.js");
      case "server/chunks/ssr/node_modules_next_dist_client_components_2fffaa3a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_client_components_2fffaa3a._.js");
      case "server/chunks/ssr/node_modules_next_dist_compiled_@opentelemetry_api_index_d03d2993.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_compiled_@opentelemetry_api_index_d03d2993.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_9bea2a37._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_9bea2a37._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_c2b0e9d0.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_c2b0e9d0.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_eedfc1fd._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_eedfc1fd._.js");
      case "server/chunks/ssr/src_app_error_tsx_ef715cc8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_error_tsx_ef715cc8._.js");
      case "server/chunks/ssr/src_app_global-error_tsx_aa661ba4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_global-error_tsx_aa661ba4._.js");
      case "server/chunks/ssr/src_components_4e6a23cf._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_4e6a23cf._.js");
      case "server/chunks/ssr/src_lib_content_ts_c6eb1cd5._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_lib_content_ts_c6eb1cd5._.js");
      case "server/chunks/ssr/src_lib_db_ts_93eaadfd._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_lib_db_ts_93eaadfd._.js");
      case "server/chunks/ssr/src_lib_utils_ts_095f128f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_lib_utils_ts_095f128f._.js");
      case "server/chunks/ssr/[root-of-the-server]__3f8add5b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__3f8add5b._.js");
      case "server/chunks/ssr/[root-of-the-server]__e26171c8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__e26171c8._.js");
      case "server/chunks/ssr/[root-of-the-server]__f62d412e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__f62d412e._.js");
      case "server/chunks/ssr/_next-internal_server_app__global-error_page_actions_75761787.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app__global-error_page_actions_75761787.js");
      case "server/chunks/ssr/node_modules_next_dist_03ec2107._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_03ec2107._.js");
      case "server/chunks/ssr/[root-of-the-server]__263638bc._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__263638bc._.js");
      case "server/chunks/ssr/_0a3b373a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_0a3b373a._.js");
      case "server/chunks/ssr/_f6544c61._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_f6544c61._.js");
      case "server/chunks/ssr/_next-internal_server_app_about_page_actions_6fff35e4.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_about_page_actions_6fff35e4.js");
      case "server/chunks/ssr/node_modules_next_dist_client_components_builtin_unauthorized_15817684.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_client_components_builtin_unauthorized_15817684.js");
      case "server/chunks/ssr/src_app_about_layout_tsx_798242e8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_about_layout_tsx_798242e8._.js");
      case "server/chunks/ssr/src_app_about_page_tsx_7012f683._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_about_page_tsx_7012f683._.js");
      case "server/chunks/ssr/src_components_site_8a2631f4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_site_8a2631f4._.js");
      case "server/chunks/ssr/[root-of-the-server]__2f32b0d0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__2f32b0d0._.js");
      case "server/chunks/ssr/_26745958._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_26745958._.js");
      case "server/chunks/ssr/_aefc99ce._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_aefc99ce._.js");
      case "server/chunks/ssr/_c0b9e7e1._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_c0b9e7e1._.js");
      case "server/chunks/ssr/_next-internal_server_app_academics_[slug]_page_actions_42aa41d2.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_academics_[slug]_page_actions_42aa41d2.js");
      case "server/chunks/ssr/src_app_academics_[slug]_page_tsx_4575d6f4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_academics_[slug]_page_tsx_4575d6f4._.js");
      case "server/chunks/ssr/src_app_academics_layout_tsx_c4d955f5._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_academics_layout_tsx_c4d955f5._.js");
      case "server/chunks/ssr/src_ca04b2cc._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_ca04b2cc._.js");
      case "server/chunks/ssr/[root-of-the-server]__07c68b3a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__07c68b3a._.js");
      case "server/chunks/ssr/_57d56299._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_57d56299._.js");
      case "server/chunks/ssr/_9453c57d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_9453c57d._.js");
      case "server/chunks/ssr/_next-internal_server_app_academics_allied-health_page_actions_5997e49a.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_academics_allied-health_page_actions_5997e49a.js");
      case "server/chunks/ssr/[root-of-the-server]__21bad321._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__21bad321._.js");
      case "server/chunks/ssr/_afc7b675._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_afc7b675._.js");
      case "server/chunks/ssr/_next-internal_server_app_academics_faculty_page_actions_748a2b47.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_academics_faculty_page_actions_748a2b47.js");
      case "server/chunks/ssr/[root-of-the-server]__b02d39b7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__b02d39b7._.js");
      case "server/chunks/ssr/_de7c326a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_de7c326a._.js");
      case "server/chunks/ssr/_next-internal_server_app_academics_nursing_page_actions_b12c8fb1.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_academics_nursing_page_actions_b12c8fb1.js");
      case "server/chunks/ssr/[root-of-the-server]__4459239f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__4459239f._.js");
      case "server/chunks/ssr/_16e9f463._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_16e9f463._.js");
      case "server/chunks/ssr/_c2c5a150._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_c2c5a150._.js");
      case "server/chunks/ssr/_next-internal_server_app_academics_page_actions_4aed8f4a.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_academics_page_actions_4aed8f4a.js");
      case "server/chunks/ssr/[root-of-the-server]__e6fa4ff1._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__e6fa4ff1._.js");
      case "server/chunks/ssr/[root-of-the-server]__f7fb36a4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__f7fb36a4._.js");
      case "server/chunks/ssr/_5fb54152._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_5fb54152._.js");
      case "server/chunks/ssr/_6332f99f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_6332f99f._.js");
      case "server/chunks/ssr/_6bf77478._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_6bf77478._.js");
      case "server/chunks/ssr/_b504623b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_b504623b._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_analytics_page_actions_52214b35.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_analytics_page_actions_52214b35.js");
      case "server/chunks/ssr/node_modules_74ea7071._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_74ea7071._.js");
      case "server/chunks/ssr/node_modules_@radix-ui_react-popper_dist_index_mjs_0d6fc757._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_@radix-ui_react-popper_dist_index_mjs_0d6fc757._.js");
      case "server/chunks/ssr/node_modules_e7273c5c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_e7273c5c._.js");
      case "server/chunks/ssr/src_app_admin_loading_tsx_6acbaeff._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_admin_loading_tsx_6acbaeff._.js");
      case "server/chunks/ssr/src_components_0d0b8600._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_0d0b8600._.js");
      case "server/chunks/ssr/src_components_ui_dropdown-menu_tsx_ee1d84ca._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_ui_dropdown-menu_tsx_ee1d84ca._.js");
      case "server/chunks/ssr/src_components_ui_tooltip_tsx_53b3054e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_ui_tooltip_tsx_53b3054e._.js");
      case "server/chunks/ssr/src_lib_utils_ts_493a4678._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_lib_utils_ts_493a4678._.js");
      case "server/chunks/ssr/[root-of-the-server]__09fa232d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__09fa232d._.js");
      case "server/chunks/ssr/_9a9bad03._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_9a9bad03._.js");
      case "server/chunks/ssr/_eaf71565._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_eaf71565._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_announcements_page_actions_493a205e.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_announcements_page_actions_493a205e.js");
      case "server/chunks/ssr/src_components_ui_select_tsx_4c0f64d8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_ui_select_tsx_4c0f64d8._.js");
      case "server/chunks/ssr/[root-of-the-server]__7b15aeb2._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__7b15aeb2._.js");
      case "server/chunks/ssr/_39dd9bbf._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_39dd9bbf._.js");
      case "server/chunks/ssr/_9039ba9e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_9039ba9e._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_applications_page_actions_0e768892.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_applications_page_actions_0e768892.js");
      case "server/chunks/ssr/src_app_admin_applications_applications-manager_tsx_0d55372c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_admin_applications_applications-manager_tsx_0d55372c._.js");
      case "server/chunks/ssr/[root-of-the-server]__4f0c3d3e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__4f0c3d3e._.js");
      case "server/chunks/ssr/_7ceb2095._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_7ceb2095._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_audit_page_actions_7dd7964d.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_audit_page_actions_7dd7964d.js");
      case "server/chunks/ssr/src_f3492eb4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_f3492eb4._.js");
      case "server/chunks/ssr/[root-of-the-server]__7bae2fc8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__7bae2fc8._.js");
      case "server/chunks/ssr/_8bda774e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_8bda774e._.js");
      case "server/chunks/ssr/_a6a0cfb3._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_a6a0cfb3._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_campaign_page_actions_0ecd32fc.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_campaign_page_actions_0ecd32fc.js");
      case "server/chunks/ssr/[root-of-the-server]__4055c8b5._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__4055c8b5._.js");
      case "server/chunks/ssr/_6b01f76d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_6b01f76d._.js");
      case "server/chunks/ssr/_f20310ee._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_f20310ee._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_documents_page_actions_bb3f5546.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_documents_page_actions_bb3f5546.js");
      case "server/chunks/ssr/src_app_admin_documents_documents-manager_tsx_14b2a16d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_admin_documents_documents-manager_tsx_14b2a16d._.js");
      case "server/chunks/ssr/[root-of-the-server]__9aee9ce7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__9aee9ce7._.js");
      case "server/chunks/ssr/_6a5bb5cd._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_6a5bb5cd._.js");
      case "server/chunks/ssr/_e325746f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_e325746f._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_events_page_actions_b938081b.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_events_page_actions_b938081b.js");
      case "server/chunks/ssr/src_app_admin_events_events-manager_tsx_eb240cd8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_admin_events_events-manager_tsx_eb240cd8._.js");
      case "server/chunks/ssr/[root-of-the-server]__910e9ac0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__910e9ac0._.js");
      case "server/chunks/ssr/_18c29cf9._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_18c29cf9._.js");
      case "server/chunks/ssr/_b1754dec._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_b1754dec._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_faculty_[id]_page_actions_02e17901.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_faculty_[id]_page_actions_02e17901.js");
      case "server/chunks/ssr/[root-of-the-server]__4f92b910._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__4f92b910._.js");
      case "server/chunks/ssr/_10c9859d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_10c9859d._.js");
      case "server/chunks/ssr/_c02f8e2d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_c02f8e2d._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_faculty_page_actions_12b58259.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_faculty_page_actions_12b58259.js");
      case "server/chunks/ssr/[root-of-the-server]__53a04432._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__53a04432._.js");
      case "server/chunks/ssr/_667316bf._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_667316bf._.js");
      case "server/chunks/ssr/_b3ee5988._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_b3ee5988._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_inquiries_page_actions_c7ddc3a8.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_inquiries_page_actions_c7ddc3a8.js");
      case "server/chunks/ssr/src_app_admin_inquiries_inquiries-manager_tsx_29112feb._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_admin_inquiries_inquiries-manager_tsx_29112feb._.js");
      case "server/chunks/ssr/[root-of-the-server]__c057bd21._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__c057bd21._.js");
      case "server/chunks/ssr/_50a9a616._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_50a9a616._.js");
      case "server/chunks/ssr/_5658e461._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_5658e461._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_login_page_actions_0700d525.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_login_page_actions_0700d525.js");
      case "server/chunks/ssr/src_app_admin_login_loading_tsx_5ae40d63._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_admin_login_loading_tsx_5ae40d63._.js");
      case "server/chunks/ssr/[root-of-the-server]__17928aef._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__17928aef._.js");
      case "server/chunks/ssr/_e5b3fbac._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_e5b3fbac._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_page_actions_c7bd1b4f.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_page_actions_c7bd1b4f.js");
      case "server/chunks/ssr/src_app_admin_page_tsx_49eb08c8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_admin_page_tsx_49eb08c8._.js");
      case "server/chunks/ssr/src_components_26f17e99._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_26f17e99._.js");
      case "server/chunks/ssr/[root-of-the-server]__d19bdcfb._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__d19bdcfb._.js");
      case "server/chunks/ssr/_6fca13a2._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_6fca13a2._.js");
      case "server/chunks/ssr/_ef695210._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_ef695210._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_recognition_page_actions_19ca9c35.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_recognition_page_actions_19ca9c35.js");
      case "server/chunks/ssr/[root-of-the-server]__7352373b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__7352373b._.js");
      case "server/chunks/ssr/_316bed49._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_316bed49._.js");
      case "server/chunks/ssr/_f486bbeb._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_f486bbeb._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_settings_page_actions_d95b6266.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_settings_page_actions_d95b6266.js");
      case "server/chunks/ssr/[root-of-the-server]__47b71396._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__47b71396._.js");
      case "server/chunks/ssr/_1803bdac._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_1803bdac._.js");
      case "server/chunks/ssr/_e4b4776b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_e4b4776b._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_students_page_actions_f9ff7e19.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_students_page_actions_f9ff7e19.js");
      case "server/chunks/ssr/[root-of-the-server]__587071dd._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__587071dd._.js");
      case "server/chunks/ssr/_368a5b58._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_368a5b58._.js");
      case "server/chunks/ssr/_ef606be9._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_ef606be9._.js");
      case "server/chunks/ssr/_next-internal_server_app_admin_vouchers_page_actions_2a845caa.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admin_vouchers_page_actions_2a845caa.js");
      case "server/chunks/ssr/src_app_admin_vouchers_vouchers-manager_tsx_5a4ad5d0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_admin_vouchers_vouchers-manager_tsx_5a4ad5d0._.js");
      case "server/chunks/ssr/[root-of-the-server]__d3bb7591._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__d3bb7591._.js");
      case "server/chunks/ssr/_1a4e5e1a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_1a4e5e1a._.js");
      case "server/chunks/ssr/_834b6840._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_834b6840._.js");
      case "server/chunks/ssr/_next-internal_server_app_admissions_fee-structure_page_actions_f685d1f2.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admissions_fee-structure_page_actions_f685d1f2.js");
      case "server/chunks/ssr/src_app_admissions_fee-structure_layout_tsx_658a1407._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_admissions_fee-structure_layout_tsx_658a1407._.js");
      case "server/chunks/ssr/src_app_admissions_layout_tsx_2a9e6fc0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_admissions_layout_tsx_2a9e6fc0._.js");
      case "server/chunks/ssr/[root-of-the-server]__44a42d20._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__44a42d20._.js");
      case "server/chunks/ssr/_b0128661._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_b0128661._.js");
      case "server/chunks/ssr/_d5e32d82._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_d5e32d82._.js");
      case "server/chunks/ssr/_next-internal_server_app_admissions_page_actions_10d87f78.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_admissions_page_actions_10d87f78.js");
      case "server/chunks/ssr/src_app_admissions_page_tsx_35a85746._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_admissions_page_tsx_35a85746._.js");
      case "server/chunks/[externals]__713837fb._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[externals]__713837fb._.js");
      case "server/chunks/[root-of-the-server]__0ffdad90._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__0ffdad90._.js");
      case "server/chunks/[root-of-the-server]__f408c708._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__f408c708._.js");
      case "server/chunks/[turbopack]_runtime.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[turbopack]_runtime.js");
      case "server/chunks/_3adbf0dd._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_3adbf0dd._.js");
      case "server/chunks/_abe093c1._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_abe093c1._.js");
      case "server/chunks/_next-internal_server_app_api_admin_announcements_[id]_route_actions_981c9208.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_announcements_[id]_route_actions_981c9208.js");
      case "server/chunks/node_modules_@opennextjs_cloudflare_dist_api_index_629624d0.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/node_modules_@opennextjs_cloudflare_dist_api_index_629624d0.js");
      case "server/chunks/node_modules_zod_v4_classic_external_fa90cebf.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/node_modules_zod_v4_classic_external_fa90cebf.js");
      case "server/chunks/src_lib_db_ts_86d9618b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/src_lib_db_ts_86d9618b._.js");
      case "server/chunks/_f1714f2f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_f1714f2f._.js");
      case "server/chunks/_next-internal_server_app_api_admin_announcements_route_actions_0c93eaf2.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_announcements_route_actions_0c93eaf2.js");
      case "server/chunks/_192a7912._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_192a7912._.js");
      case "server/chunks/_next-internal_server_app_api_admin_applications_[id]_route_actions_3d2815d3.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_applications_[id]_route_actions_3d2815d3.js");
      case "server/chunks/_21c80c58._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_21c80c58._.js");
      case "server/chunks/_next-internal_server_app_api_admin_applications_route_actions_0a7e65b8.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_applications_route_actions_0a7e65b8.js");
      case "server/chunks/_9575953e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_9575953e._.js");
      case "server/chunks/_next-internal_server_app_api_admin_assignments_[id]_route_actions_5e7e742c.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_assignments_[id]_route_actions_5e7e742c.js");
      case "server/chunks/_2638b2d2._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_2638b2d2._.js");
      case "server/chunks/_next-internal_server_app_api_admin_assignments_route_actions_ecce9a63.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_assignments_route_actions_ecce9a63.js");
      case "server/chunks/_c56dcc99._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_c56dcc99._.js");
      case "server/chunks/_next-internal_server_app_api_admin_campaign_route_actions_744fb595.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_campaign_route_actions_744fb595.js");
      case "server/chunks/_536eb706._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_536eb706._.js");
      case "server/chunks/_next-internal_server_app_api_admin_documents_[id]_route_actions_c45ae2ef.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_documents_[id]_route_actions_c45ae2ef.js");
      case "server/chunks/_8e28074c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_8e28074c._.js");
      case "server/chunks/_next-internal_server_app_api_admin_documents_route_actions_2d1b9787.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_documents_route_actions_2d1b9787.js");
      case "server/chunks/_e15ab597._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_e15ab597._.js");
      case "server/chunks/_next-internal_server_app_api_admin_events_[id]_route_actions_daf28005.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_events_[id]_route_actions_daf28005.js");
      case "server/chunks/_24ac9d16._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_24ac9d16._.js");
      case "server/chunks/_next-internal_server_app_api_admin_events_route_actions_0d7d26c3.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_events_route_actions_0d7d26c3.js");
      case "server/chunks/_5d753162._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_5d753162._.js");
      case "server/chunks/_next-internal_server_app_api_admin_faculty_[id]_route_actions_efd5b8ac.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_faculty_[id]_route_actions_efd5b8ac.js");
      case "server/chunks/_0362df9b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_0362df9b._.js");
      case "server/chunks/_next-internal_server_app_api_admin_faculty_route_actions_bd27f354.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_faculty_route_actions_bd27f354.js");
      case "server/chunks/_39184374._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_39184374._.js");
      case "server/chunks/_next-internal_server_app_api_admin_frontdesk_[id]_route_actions_0099907f.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_frontdesk_[id]_route_actions_0099907f.js");
      case "server/chunks/_6b24f091._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_6b24f091._.js");
      case "server/chunks/_next-internal_server_app_api_admin_frontdesk_route_actions_acee21ab.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_frontdesk_route_actions_acee21ab.js");
      case "server/chunks/_86f526e8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_86f526e8._.js");
      case "server/chunks/_next-internal_server_app_api_admin_hostel_[id]_route_actions_52509536.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_hostel_[id]_route_actions_52509536.js");
      case "server/chunks/_9b4a09d3._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_9b4a09d3._.js");
      case "server/chunks/_next-internal_server_app_api_admin_hostel_route_actions_32b526a5.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_hostel_route_actions_32b526a5.js");
      case "server/chunks/_197807ce._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_197807ce._.js");
      case "server/chunks/_next-internal_server_app_api_admin_inquiries_[id]_route_actions_59649b64.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_inquiries_[id]_route_actions_59649b64.js");
      case "server/chunks/[root-of-the-server]__ff64b453._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__ff64b453._.js");
      case "server/chunks/_next-internal_server_app_api_admin_inquiries_route_actions_3b76b140.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_inquiries_route_actions_3b76b140.js");
      case "server/chunks/node_modules_@opennextjs_cloudflare_dist_api_index_c49760be.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/node_modules_@opennextjs_cloudflare_dist_api_index_c49760be.js");
      case "server/chunks/_37874bfc._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_37874bfc._.js");
      case "server/chunks/_next-internal_server_app_api_admin_integrations_route_actions_9ae1510c.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_integrations_route_actions_9ae1510c.js");
      case "server/chunks/[root-of-the-server]__1481b2b8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__1481b2b8._.js");
      case "server/chunks/ce889_server_app_api_admin_integrations_webhook-ping_route_actions_f5ca9dfd.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ce889_server_app_api_admin_integrations_webhook-ping_route_actions_f5ca9dfd.js");
      case "server/chunks/_9d8e5c80._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_9d8e5c80._.js");
      case "server/chunks/_next-internal_server_app_api_admin_inventory_[id]_route_actions_c0af6a26.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_inventory_[id]_route_actions_c0af6a26.js");
      case "server/chunks/_8f49d6da._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_8f49d6da._.js");
      case "server/chunks/_next-internal_server_app_api_admin_inventory_route_actions_9f87b0e5.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_inventory_route_actions_9f87b0e5.js");
      case "server/chunks/_98892640._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_98892640._.js");
      case "server/chunks/_next-internal_server_app_api_admin_leaves_[id]_route_actions_86543b5c.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_leaves_[id]_route_actions_86543b5c.js");
      case "server/chunks/_d9fba82f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_d9fba82f._.js");
      case "server/chunks/_next-internal_server_app_api_admin_leaves_route_actions_1726dded.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_leaves_route_actions_1726dded.js");
      case "server/chunks/_f62bd589._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_f62bd589._.js");
      case "server/chunks/_next-internal_server_app_api_admin_lms_[id]_route_actions_0eda8584.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_lms_[id]_route_actions_0eda8584.js");
      case "server/chunks/_ef87a96f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_ef87a96f._.js");
      case "server/chunks/_next-internal_server_app_api_admin_lms_route_actions_5832a707.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_lms_route_actions_5832a707.js");
      case "server/chunks/_ac07a0a0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_ac07a0a0._.js");
      case "server/chunks/_next-internal_server_app_api_admin_media_[id]_route_actions_81f2f49f.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_media_[id]_route_actions_81f2f49f.js");
      case "server/chunks/_3a08e7dd._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_3a08e7dd._.js");
      case "server/chunks/_next-internal_server_app_api_admin_media_route_actions_698c0b98.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_media_route_actions_698c0b98.js");
      case "server/chunks/_78414e70._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_78414e70._.js");
      case "server/chunks/_next-internal_server_app_api_admin_parent-portal_[id]_route_actions_1afc6997.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_parent-portal_[id]_route_actions_1afc6997.js");
      case "server/chunks/_6beb02e2._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_6beb02e2._.js");
      case "server/chunks/_next-internal_server_app_api_admin_parent-portal_route_actions_6d7ab277.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_parent-portal_route_actions_6d7ab277.js");
      case "server/chunks/_ffec8030._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_ffec8030._.js");
      case "server/chunks/_next-internal_server_app_api_admin_recognition_[id]_route_actions_ba620129.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_recognition_[id]_route_actions_ba620129.js");
      case "server/chunks/[root-of-the-server]__72008822._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__72008822._.js");
      case "server/chunks/_next-internal_server_app_api_admin_recognition_route_actions_f7098e10.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_recognition_route_actions_f7098e10.js");
      case "server/chunks/_2fedd359._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_2fedd359._.js");
      case "server/chunks/_next-internal_server_app_api_admin_requests_route_actions_94cc1def.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_requests_route_actions_94cc1def.js");
      case "server/chunks/_3835dcea._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_3835dcea._.js");
      case "server/chunks/_next-internal_server_app_api_admin_scholarships_[id]_route_actions_a1504a85.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_scholarships_[id]_route_actions_a1504a85.js");
      case "server/chunks/_8bee9d15._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_8bee9d15._.js");
      case "server/chunks/_next-internal_server_app_api_admin_scholarships_route_actions_9bd4195c.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_scholarships_route_actions_9bd4195c.js");
      case "server/chunks/_b486f73c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_b486f73c._.js");
      case "server/chunks/_next-internal_server_app_api_admin_seasonal_route_actions_81f99d1d.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_seasonal_route_actions_81f99d1d.js");
      case "server/chunks/_c25112ca._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_c25112ca._.js");
      case "server/chunks/_next-internal_server_app_api_admin_settings_route_actions_fd998405.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_settings_route_actions_fd998405.js");
      case "server/chunks/[root-of-the-server]__59d31f26._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__59d31f26._.js");
      case "server/chunks/_next-internal_server_app_api_admin_sms_env-status_route_actions_c933b04b.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_sms_env-status_route_actions_c933b04b.js");
      case "server/chunks/_304b5849._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_304b5849._.js");
      case "server/chunks/_next-internal_server_app_api_admin_sms_send_route_actions_9ff1ebd4.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_sms_send_route_actions_9ff1ebd4.js");
      case "server/chunks/_82b81e38._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_82b81e38._.js");
      case "server/chunks/ce889_server_app_api_admin_staff_[id]_impersonate_route_actions_a52ba143.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ce889_server_app_api_admin_staff_[id]_impersonate_route_actions_a52ba143.js");
      case "server/chunks/_a453e467._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_a453e467._.js");
      case "server/chunks/ce889_server_app_api_admin_staff_[id]_reset-password_route_actions_d5a08206.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ce889_server_app_api_admin_staff_[id]_reset-password_route_actions_d5a08206.js");
      case "server/chunks/_04ae18c1._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_04ae18c1._.js");
      case "server/chunks/_next-internal_server_app_api_admin_staff_[id]_route_actions_f7e67710.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_staff_[id]_route_actions_f7e67710.js");
      case "server/chunks/_a47fcadf._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_a47fcadf._.js");
      case "server/chunks/_next-internal_server_app_api_admin_staff_route_actions_3a70f115.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_staff_route_actions_3a70f115.js");
      case "server/chunks/_01919be1._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_01919be1._.js");
      case "server/chunks/ce889_server_app_api_admin_students_[id]_impersonate_route_actions_bbfd90ee.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ce889_server_app_api_admin_students_[id]_impersonate_route_actions_bbfd90ee.js");
      case "server/chunks/_c805e17b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_c805e17b._.js");
      case "server/chunks/ce889_server_app_api_admin_students_[id]_reset-password_route_actions_3ba76e7c.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ce889_server_app_api_admin_students_[id]_reset-password_route_actions_3ba76e7c.js");
      case "server/chunks/_ae8dad0d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_ae8dad0d._.js");
      case "server/chunks/_next-internal_server_app_api_admin_students_[id]_route_actions_66afcddf.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_students_[id]_route_actions_66afcddf.js");
      case "server/chunks/node_modules_next_dist_esm_build_templates_app-route_92c124c2.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/node_modules_next_dist_esm_build_templates_app-route_92c124c2.js");
      case "server/chunks/_15980304._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_15980304._.js");
      case "server/chunks/_next-internal_server_app_api_admin_students_route_actions_98cc7dc3.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_students_route_actions_98cc7dc3.js");
      case "server/chunks/node_modules_next_dist_esm_build_templates_app-route_00cf361d.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/node_modules_next_dist_esm_build_templates_app-route_00cf361d.js");
      case "server/chunks/_5f94b496._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_5f94b496._.js");
      case "server/chunks/_next-internal_server_app_api_admin_transport_[id]_route_actions_7a8f2285.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_transport_[id]_route_actions_7a8f2285.js");
      case "server/chunks/_3b634b1f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_3b634b1f._.js");
      case "server/chunks/_next-internal_server_app_api_admin_transport_route_actions_5d22b49d.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_transport_route_actions_5d22b49d.js");
      case "server/chunks/_bf88701c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_bf88701c._.js");
      case "server/chunks/_next-internal_server_app_api_admin_vouchers_[id]_route_actions_1f1124a8.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_vouchers_[id]_route_actions_1f1124a8.js");
      case "server/chunks/_bd069d2f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_bd069d2f._.js");
      case "server/chunks/_next-internal_server_app_api_admin_vouchers_route_actions_b9055760.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_admin_vouchers_route_actions_b9055760.js");
      case "server/chunks/[root-of-the-server]__35c1905e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__35c1905e._.js");
      case "server/chunks/_next-internal_server_app_api_announcements_route_actions_d83e3901.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_announcements_route_actions_d83e3901.js");
      case "server/chunks/[root-of-the-server]__073aab5b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__073aab5b._.js");
      case "server/chunks/_24701484._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_24701484._.js");
      case "server/chunks/_next-internal_server_app_api_apply_route_actions_986f73c1.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_apply_route_actions_986f73c1.js");
      case "server/chunks/_30997075._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_30997075._.js");
      case "server/chunks/_next-internal_server_app_api_auth_change-password_route_actions_2c23f77f.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_auth_change-password_route_actions_2c23f77f.js");
      case "server/chunks/_75eb5e3a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_75eb5e3a._.js");
      case "server/chunks/_next-internal_server_app_api_auth_forgot-password_route_actions_ada86dd3.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_auth_forgot-password_route_actions_ada86dd3.js");
      case "server/chunks/_563add0c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_563add0c._.js");
      case "server/chunks/_next-internal_server_app_api_auth_login_route_actions_d02a8f19.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_auth_login_route_actions_d02a8f19.js");
      case "server/chunks/_9c6a74e8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_9c6a74e8._.js");
      case "server/chunks/_next-internal_server_app_api_auth_magic_route_actions_e3a2e70e.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_auth_magic_route_actions_e3a2e70e.js");
      case "server/chunks/_66d3d325._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_66d3d325._.js");
      case "server/chunks/_next-internal_server_app_api_auth_reset-password_route_actions_727e7a95.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_auth_reset-password_route_actions_727e7a95.js");
      case "server/chunks/_f35f1ed4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_f35f1ed4._.js");
      case "server/chunks/_next-internal_server_app_api_auth_session_route_actions_7d838b51.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_auth_session_route_actions_7d838b51.js");
      case "server/chunks/_1b4f9b18._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_1b4f9b18._.js");
      case "server/chunks/_next-internal_server_app_api_auth_stop-impersonation_route_actions_4463a531.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_auth_stop-impersonation_route_actions_4463a531.js");
      case "server/chunks/[root-of-the-server]__5d9b6d94._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__5d9b6d94._.js");
      case "server/chunks/_next-internal_server_app_api_campaign_route_actions_0365a13e.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_campaign_route_actions_0365a13e.js");
      case "server/chunks/_bec0fc96._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_bec0fc96._.js");
      case "server/chunks/_next-internal_server_app_api_careers_route_actions_b7a031e1.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_careers_route_actions_b7a031e1.js");
      case "server/chunks/[root-of-the-server]__123ae74b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__123ae74b._.js");
      case "server/chunks/_d445af76._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_d445af76._.js");
      case "server/chunks/_next-internal_server_app_api_cms_ai_test-generation_route_actions_a5bbd754.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_cms_ai_test-generation_route_actions_a5bbd754.js");
      case "server/chunks/_5b4ea0cf._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_5b4ea0cf._.js");
      case "server/chunks/_62606790._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_62606790._.js");
      case "server/chunks/_next-internal_server_app_api_cms_homepage-sections_route_actions_e2c82633.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_cms_homepage-sections_route_actions_e2c82633.js");
      case "server/chunks/_7591362b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_7591362b._.js");
      case "server/chunks/_next-internal_server_app_api_cms_nav-items_route_actions_a1d61c6f.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_cms_nav-items_route_actions_a1d61c6f.js");
      case "server/chunks/[root-of-the-server]__377ccde3._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__377ccde3._.js");
      case "server/chunks/[root-of-the-server]__d3c15f6d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__d3c15f6d._.js");
      case "server/chunks/_6b239698._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_6b239698._.js");
      case "server/chunks/_next-internal_server_app_api_cms_pdf_certificate_route_actions_f48a3869.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_cms_pdf_certificate_route_actions_f48a3869.js");
      case "server/chunks/[root-of-the-server]__e3de8782._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__e3de8782._.js");
      case "server/chunks/_next-internal_server_app_api_cms_pdf_dmc_route_actions_46776f15.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_cms_pdf_dmc_route_actions_46776f15.js");
      case "server/chunks/[root-of-the-server]__aa341f67._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__aa341f67._.js");
      case "server/chunks/_next-internal_server_app_api_cms_pdf_salary-slip_route_actions_e9acedc6.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_cms_pdf_salary-slip_route_actions_e9acedc6.js");
      case "server/chunks/_aa4504eb._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_aa4504eb._.js");
      case "server/chunks/_next-internal_server_app_api_contact_route_actions_0bce5875.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_contact_route_actions_0bce5875.js");
      case "server/chunks/[root-of-the-server]__ada33d0c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__ada33d0c._.js");
      case "server/chunks/_next-internal_server_app_api_cron_daily_route_actions_fd2ffcbb.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_cron_daily_route_actions_fd2ffcbb.js");
      case "server/chunks/_12477c1b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_12477c1b._.js");
      case "server/chunks/ce889_server_app_api_exam-controller_marks_action_route_actions_5cf20278.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ce889_server_app_api_exam-controller_marks_action_route_actions_5cf20278.js");
      case "server/chunks/[root-of-the-server]__d8daa098._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__d8daa098._.js");
      case "server/chunks/_next-internal_server_app_api_exam-controller_marks_route_actions_6999e2f5.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_exam-controller_marks_route_actions_6999e2f5.js");
      case "server/chunks/_51b6efca._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_51b6efca._.js");
      case "server/chunks/ce889_server_app_api_exam-controller_schedule_[id]_route_actions_61070e8f.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ce889_server_app_api_exam-controller_schedule_[id]_route_actions_61070e8f.js");
      case "server/chunks/_18ed4bee._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_18ed4bee._.js");
      case "server/chunks/_next-internal_server_app_api_exam-controller_schedule_route_actions_eb6cf37e.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_exam-controller_schedule_route_actions_eb6cf37e.js");
      case "server/chunks/[root-of-the-server]__0df5d16e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__0df5d16e._.js");
      case "server/chunks/[root-of-the-server]__fc074418._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__fc074418._.js");
      case "server/chunks/_c5479883._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_c5479883._.js");
      case "server/chunks/ce889_server_app_api_integrations_webhook_[provider]_route_actions_ec7c0247.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ce889_server_app_api_integrations_webhook_[provider]_route_actions_ec7c0247.js");
      case "server/chunks/[root-of-the-server]__50674924._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__50674924._.js");
      case "server/chunks/_next-internal_server_app_api_media_[id]_route_actions_5f2f9623.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_media_[id]_route_actions_5f2f9623.js");
      case "server/chunks/_4e2a77d0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_4e2a77d0._.js");
      case "server/chunks/_next-internal_server_app_api_newsletter_route_actions_6a24bbd0.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_newsletter_route_actions_6a24bbd0.js");
      case "server/chunks/[root-of-the-server]__ac482b6a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__ac482b6a._.js");
      case "server/chunks/ce889_server_app_api_portal_fees_voucher_[voucherNo]_route_actions_d12d1c95.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ce889_server_app_api_portal_fees_voucher_[voucherNo]_route_actions_d12d1c95.js");
      case "server/chunks/[root-of-the-server]__eba64abf._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__eba64abf._.js");
      case "server/chunks/_next-internal_server_app_api_portal_me_route_actions_abe31610.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_portal_me_route_actions_abe31610.js");
      case "server/chunks/[root-of-the-server]__073ff5af._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__073ff5af._.js");
      case "server/chunks/_next-internal_server_app_api_portal_reports_[kind]_route_actions_c7acfe55.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_portal_reports_[kind]_route_actions_c7acfe55.js");
      case "server/chunks/_41f59c5c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_41f59c5c._.js");
      case "server/chunks/_next-internal_server_app_api_portal_requests_route_actions_cbb8a603.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_portal_requests_route_actions_cbb8a603.js");
      case "server/chunks/_5f99f408._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_5f99f408._.js");
      case "server/chunks/_next-internal_server_app_api_principal_leaves_[id]_route_actions_1dd6ad0d.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_principal_leaves_[id]_route_actions_1dd6ad0d.js");
      case "server/chunks/[root-of-the-server]__91039655._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__91039655._.js");
      case "server/chunks/_next-internal_server_app_api_principal_leaves_route_actions_11203b05.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_principal_leaves_route_actions_11203b05.js");
      case "server/chunks/[root-of-the-server]__97d50c9b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__97d50c9b._.js");
      case "server/chunks/_next-internal_server_app_api_route_actions_dcc5d538.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_route_actions_dcc5d538.js");
      case "server/chunks/[root-of-the-server]__1d5508fb._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__1d5508fb._.js");
      case "server/chunks/_next-internal_server_app_api_seasonal_route_actions_9e485749.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_seasonal_route_actions_9e485749.js");
      case "server/chunks/[root-of-the-server]__8210f8eb._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__8210f8eb._.js");
      case "server/chunks/_next-internal_server_app_api_settings_route_actions_a476013b.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_settings_route_actions_a476013b.js");
      case "server/chunks/[root-of-the-server]__7cb2f7d2._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__7cb2f7d2._.js");
      case "server/chunks/_next-internal_server_app_api_teacher_attendance_route_actions_5e180fe3.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_teacher_attendance_route_actions_5e180fe3.js");
      case "server/chunks/[root-of-the-server]__87354e35._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__87354e35._.js");
      case "server/chunks/_next-internal_server_app_api_teacher_courses_route_actions_c7d86042.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_teacher_courses_route_actions_c7d86042.js");
      case "server/chunks/[root-of-the-server]__2c009a2b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__2c009a2b._.js");
      case "server/chunks/_next-internal_server_app_api_teacher_marks_route_actions_b73c584a.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_teacher_marks_route_actions_b73c584a.js");
      case "server/chunks/[root-of-the-server]__2ff18494._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__2ff18494._.js");
      case "server/chunks/_next-internal_server_app_api_teacher_notifications_route_actions_f8424982.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_teacher_notifications_route_actions_f8424982.js");
      case "server/chunks/ssr/[root-of-the-server]__304af7f7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__304af7f7._.js");
      case "server/chunks/ssr/_c4964a00._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_c4964a00._.js");
      case "server/chunks/ssr/_ffc7d886._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_ffc7d886._.js");
      case "server/chunks/ssr/_next-internal_server_app_apply_page_actions_a7796fdf.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_apply_page_actions_a7796fdf.js");
      case "server/chunks/ssr/node_modules_7f682f29._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_7f682f29._.js");
      case "server/chunks/ssr/node_modules_@hookform_resolvers_zod_dist_zod_mjs_d73d49ed._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_@hookform_resolvers_zod_dist_zod_mjs_d73d49ed._.js");
      case "server/chunks/ssr/node_modules_zod_v4_classic_external_8fb9b31d.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_zod_v4_classic_external_8fb9b31d.js");
      case "server/chunks/ssr/src_app_apply_layout_tsx_654a0f93._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_apply_layout_tsx_654a0f93._.js");
      case "server/chunks/ssr/src_app_apply_page_tsx_5d35493d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_apply_page_tsx_5d35493d._.js");
      case "server/chunks/ssr/src_components_site_47255ace._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_site_47255ace._.js");
      case "server/chunks/ssr/[root-of-the-server]__21efe946._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__21efe946._.js");
      case "server/chunks/ssr/_2a7dc59e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_2a7dc59e._.js");
      case "server/chunks/ssr/_e7a0e7aa._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_e7a0e7aa._.js");
      case "server/chunks/ssr/_next-internal_server_app_campus-life_page_actions_1ac61bcc.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_campus-life_page_actions_1ac61bcc.js");
      case "server/chunks/ssr/src_app_campus-life_layout_tsx_18809b14._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_campus-life_layout_tsx_18809b14._.js");
      case "server/chunks/ssr/[root-of-the-server]__8c846da2._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__8c846da2._.js");
      case "server/chunks/ssr/_2b167388._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_2b167388._.js");
      case "server/chunks/ssr/_5db66b13._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_5db66b13._.js");
      case "server/chunks/ssr/_next-internal_server_app_careers_page_actions_e098a5cb.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_careers_page_actions_e098a5cb.js");
      case "server/chunks/ssr/src_app_careers_layout_tsx_7350e07d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_careers_layout_tsx_7350e07d._.js");
      case "server/chunks/ssr/src_app_careers_page_tsx_4329ce4e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_careers_page_tsx_4329ce4e._.js");
      case "server/chunks/ssr/[root-of-the-server]__53fd59cb._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__53fd59cb._.js");
      case "server/chunks/ssr/[root-of-the-server]__8b163d87._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__8b163d87._.js");
      case "server/chunks/ssr/_0b9a7969._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_0b9a7969._.js");
      case "server/chunks/ssr/_19e7cf0b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_19e7cf0b._.js");
      case "server/chunks/ssr/_92f845aa._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_92f845aa._.js");
      case "server/chunks/ssr/_9b5240e1._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_9b5240e1._.js");
      case "server/chunks/ssr/_f877d51f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_f877d51f._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_admissions_page_actions_5bdfc97a.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_admissions_page_actions_5bdfc97a.js");
      case "server/chunks/ssr/src_app_cms_admissions_loading_tsx_f001e549._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_admissions_loading_tsx_f001e549._.js");
      case "server/chunks/ssr/src_app_cms_error_tsx_7a881242._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_error_tsx_7a881242._.js");
      case "server/chunks/ssr/src_app_cms_loading_tsx_5c89faf5._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_loading_tsx_5c89faf5._.js");
      case "server/chunks/ssr/src_app_cms_not-found_tsx_2a3ee303._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_not-found_tsx_2a3ee303._.js");
      case "server/chunks/ssr/src_app_cms_not-found_tsx_93a7b144._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_not-found_tsx_93a7b144._.js");
      case "server/chunks/ssr/src_components_cms_cms-shell_tsx_434b49fa._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_cms_cms-shell_tsx_434b49fa._.js");
      case "server/chunks/ssr/[root-of-the-server]__baa2b982._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__baa2b982._.js");
      case "server/chunks/ssr/_b35221db._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_b35221db._.js");
      case "server/chunks/ssr/_bfdc343f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_bfdc343f._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_ai-exam_page_actions_1b20d0b9.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_ai-exam_page_actions_1b20d0b9.js");
      case "server/chunks/ssr/src_app_cms_ai-exam_loading_tsx_836f1e7e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_ai-exam_loading_tsx_836f1e7e._.js");
      case "server/chunks/ssr/[root-of-the-server]__b01d28f8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__b01d28f8._.js");
      case "server/chunks/ssr/_734401ec._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_734401ec._.js");
      case "server/chunks/ssr/_a0ca80b5._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_a0ca80b5._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_announcements_page_actions_4eb6d0b3.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_announcements_page_actions_4eb6d0b3.js");
      case "server/chunks/ssr/src_app_cms_announcements_loading_tsx_66229f36._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_announcements_loading_tsx_66229f36._.js");
      case "server/chunks/ssr/[root-of-the-server]__364815c3._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__364815c3._.js");
      case "server/chunks/ssr/_1ec08263._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_1ec08263._.js");
      case "server/chunks/ssr/_f7c6d2f5._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_f7c6d2f5._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_assignments_page_actions_fcf412ed.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_assignments_page_actions_fcf412ed.js");
      case "server/chunks/ssr/node_modules_sonner_dist_index_mjs_1addfdea._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_sonner_dist_index_mjs_1addfdea._.js");
      case "server/chunks/ssr/src_app_cms_assignments_loading_tsx_f7513344._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_assignments_loading_tsx_f7513344._.js");
      case "server/chunks/ssr/src_components_f6f2d938._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_f6f2d938._.js");
      case "server/chunks/ssr/[root-of-the-server]__178ff042._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__178ff042._.js");
      case "server/chunks/ssr/_61fc5832._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_61fc5832._.js");
      case "server/chunks/ssr/_b34f3ec5._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_b34f3ec5._.js");
      case "server/chunks/ssr/_dd83df18._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_dd83df18._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_attendance_page_actions_53cc12f1.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_attendance_page_actions_53cc12f1.js");
      case "server/chunks/ssr/node_modules_3265ee88._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_3265ee88._.js");
      case "server/chunks/ssr/src_app_cms_attendance_loading_tsx_d53c3f96._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_attendance_loading_tsx_d53c3f96._.js");
      case "server/chunks/ssr/src_components_cms_cms-attendance-panel_tsx_f9682e55._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_cms_cms-attendance-panel_tsx_f9682e55._.js");
      case "server/chunks/ssr/[root-of-the-server]__ff0532e4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__ff0532e4._.js");
      case "server/chunks/ssr/_282cda95._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_282cda95._.js");
      case "server/chunks/ssr/_f61008c7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_f61008c7._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_certificates_page_actions_4b3e42ec.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_certificates_page_actions_4b3e42ec.js");
      case "server/chunks/ssr/src_app_cms_certificates_loading_tsx_326d080e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_certificates_loading_tsx_326d080e._.js");
      case "server/chunks/ssr/[root-of-the-server]__c55095c7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__c55095c7._.js");
      case "server/chunks/ssr/_3191c76e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_3191c76e._.js");
      case "server/chunks/ssr/_bb51380f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_bb51380f._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_change-password_page_actions_ce6d1e3b.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_change-password_page_actions_ce6d1e3b.js");
      case "server/chunks/ssr/src_app_cms_change-password_loading_tsx_9a5b6db0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_change-password_loading_tsx_9a5b6db0._.js");
      case "server/chunks/ssr/[root-of-the-server]__fd3f9650._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__fd3f9650._.js");
      case "server/chunks/ssr/_065b77f4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_065b77f4._.js");
      case "server/chunks/ssr/_79f321b6._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_79f321b6._.js");
      case "server/chunks/ssr/_da730c8a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_da730c8a._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_dashboard_page_actions_97b3aea7.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_dashboard_page_actions_97b3aea7.js");
      case "server/chunks/ssr/node_modules_framer-motion_dist_es_animation_animate_index_mjs_8954bba6._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_framer-motion_dist_es_animation_animate_index_mjs_8954bba6._.js");
      case "server/chunks/ssr/src_app_cms_dashboard_error_tsx_b2265aa7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_dashboard_error_tsx_b2265aa7._.js");
      case "server/chunks/ssr/src_app_cms_dashboard_loading_tsx_2d0a1ecf._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_dashboard_loading_tsx_2d0a1ecf._.js");
      case "server/chunks/ssr/src_fd25690e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_fd25690e._.js");
      case "server/chunks/ssr/[root-of-the-server]__a8e6cd06._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__a8e6cd06._.js");
      case "server/chunks/ssr/_2d820a6c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_2d820a6c._.js");
      case "server/chunks/ssr/_bcc02071._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_bcc02071._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_dmc_page_actions_8052f824.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_dmc_page_actions_8052f824.js");
      case "server/chunks/ssr/src_app_cms_dmc_loading_tsx_1227b83d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_dmc_loading_tsx_1227b83d._.js");
      case "server/chunks/ssr/[root-of-the-server]__d5628d51._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__d5628d51._.js");
      case "server/chunks/ssr/_844a1d6a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_844a1d6a._.js");
      case "server/chunks/ssr/_846abd82._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_846abd82._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_exams_page_actions_a3fa6984.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_exams_page_actions_a3fa6984.js");
      case "server/chunks/ssr/src_app_cms_exams_loading_tsx_1952d8a8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_exams_loading_tsx_1952d8a8._.js");
      case "server/chunks/ssr/[root-of-the-server]__17343bcc._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__17343bcc._.js");
      case "server/chunks/ssr/_466492fd._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_466492fd._.js");
      case "server/chunks/ssr/_d50adfa4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_d50adfa4._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_fees_page_actions_9ae7b0c0.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_fees_page_actions_9ae7b0c0.js");
      case "server/chunks/ssr/src_app_cms_fees_loading_tsx_709e2515._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_fees_loading_tsx_709e2515._.js");
      case "server/chunks/ssr/[root-of-the-server]__9b66f159._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__9b66f159._.js");
      case "server/chunks/ssr/_e1cbc3b9._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_e1cbc3b9._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_frontdesk_page_actions_7016539b.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_frontdesk_page_actions_7016539b.js");
      case "server/chunks/ssr/src_app_cms_frontdesk_loading_tsx_2230258e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_frontdesk_loading_tsx_2230258e._.js");
      case "server/chunks/ssr/[root-of-the-server]__50fb9e82._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__50fb9e82._.js");
      case "server/chunks/ssr/_469d30d4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_469d30d4._.js");
      case "server/chunks/ssr/_f2aab44a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_f2aab44a._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_health_page_actions_93fd4f27.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_health_page_actions_93fd4f27.js");
      case "server/chunks/ssr/src_components_ui_scroll-area_tsx_3edfbcee._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_ui_scroll-area_tsx_3edfbcee._.js");
      case "server/chunks/ssr/[root-of-the-server]__e35982f9._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__e35982f9._.js");
      case "server/chunks/ssr/_349c02f8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_349c02f8._.js");
      case "server/chunks/ssr/_ef2acf50._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_ef2acf50._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_homepage_page_actions_4a794659.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_homepage_page_actions_4a794659.js");
      case "server/chunks/ssr/[root-of-the-server]__5c1d1bf3._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__5c1d1bf3._.js");
      case "server/chunks/ssr/_370b34f6._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_370b34f6._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_hostel_page_actions_5bc6ff1d.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_hostel_page_actions_5bc6ff1d.js");
      case "server/chunks/ssr/src_app_cms_hostel_loading_tsx_7e7a2692._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_hostel_loading_tsx_7e7a2692._.js");
      case "server/chunks/ssr/[root-of-the-server]__e8cadf01._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__e8cadf01._.js");
      case "server/chunks/ssr/_5f51fd97._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_5f51fd97._.js");
      case "server/chunks/ssr/_c2ebf88b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_c2ebf88b._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_integrations_page_actions_4d4d9e6e.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_integrations_page_actions_4d4d9e6e.js");
      case "server/chunks/ssr/src_components_cms_cms-integrations-panel_tsx_791ecc47._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_cms_cms-integrations-panel_tsx_791ecc47._.js");
      case "server/chunks/ssr/[root-of-the-server]__89d0ad00._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__89d0ad00._.js");
      case "server/chunks/ssr/_a149eb9b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_a149eb9b._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_inventory_page_actions_4c19397d.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_inventory_page_actions_4c19397d.js");
      case "server/chunks/ssr/src_app_cms_inventory_loading_tsx_669c3f82._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_inventory_loading_tsx_669c3f82._.js");
      case "server/chunks/ssr/[root-of-the-server]__b3548dc4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__b3548dc4._.js");
      case "server/chunks/ssr/_429d28ff._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_429d28ff._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_leaves_page_actions_4e7355ec.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_leaves_page_actions_4e7355ec.js");
      case "server/chunks/ssr/src_app_cms_leaves_loading_tsx_eb65667f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_leaves_loading_tsx_eb65667f._.js");
      case "server/chunks/ssr/[root-of-the-server]__7f91bcec._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__7f91bcec._.js");
      case "server/chunks/ssr/_40140484._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_40140484._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_lms_page_actions_744fea3d.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_lms_page_actions_744fea3d.js");
      case "server/chunks/ssr/src_app_cms_lms_loading_tsx_2e50d8be._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_lms_loading_tsx_2e50d8be._.js");
      case "server/chunks/ssr/[root-of-the-server]__fdfbb7f9._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__fdfbb7f9._.js");
      case "server/chunks/ssr/_4d0dd1df._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_4d0dd1df._.js");
      case "server/chunks/ssr/_9c6ba487._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_9c6ba487._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_media_page_actions_a004f503.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_media_page_actions_a004f503.js");
      case "server/chunks/ssr/[root-of-the-server]__48d22512._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__48d22512._.js");
      case "server/chunks/ssr/_28a81264._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_28a81264._.js");
      case "server/chunks/ssr/_6a288de5._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_6a288de5._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_navigation_page_actions_9e438c9c.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_navigation_page_actions_9e438c9c.js");
      case "server/chunks/ssr/[root-of-the-server]__285a8fc4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__285a8fc4._.js");
      case "server/chunks/ssr/_171e2180._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_171e2180._.js");
      case "server/chunks/ssr/_ecadf1d5._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_ecadf1d5._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_page_actions_f8cc36f8.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_page_actions_f8cc36f8.js");
      case "server/chunks/ssr/[root-of-the-server]__d6bc1551._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__d6bc1551._.js");
      case "server/chunks/ssr/_f25bca11._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_f25bca11._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_parent-portal_page_actions_8c5817d8.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_parent-portal_page_actions_8c5817d8.js");
      case "server/chunks/ssr/src_app_cms_parent-portal_loading_tsx_821eb5a2._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_parent-portal_loading_tsx_821eb5a2._.js");
      case "server/chunks/ssr/[root-of-the-server]__a7252968._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__a7252968._.js");
      case "server/chunks/ssr/_3e265f12._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_3e265f12._.js");
      case "server/chunks/ssr/_cab0ad91._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_cab0ad91._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_reports_page_actions_13c92903.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_reports_page_actions_13c92903.js");
      case "server/chunks/ssr/src_app_cms_reports_loading_tsx_8888bb88._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_reports_loading_tsx_8888bb88._.js");
      case "server/chunks/ssr/[root-of-the-server]__ce0c866e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__ce0c866e._.js");
      case "server/chunks/ssr/_0cf38e6d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_0cf38e6d._.js");
      case "server/chunks/ssr/_8f3d83dd._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_8f3d83dd._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_requests_page_actions_31a76330.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_requests_page_actions_31a76330.js");
      case "server/chunks/ssr/[root-of-the-server]__721ba498._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__721ba498._.js");
      case "server/chunks/ssr/_748eb30f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_748eb30f._.js");
      case "server/chunks/ssr/_b56f265c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_b56f265c._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_salary-slips_page_actions_c92d6eec.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_salary-slips_page_actions_c92d6eec.js");
      case "server/chunks/ssr/src_app_cms_salary-slips_loading_tsx_fccf6364._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_salary-slips_loading_tsx_fccf6364._.js");
      case "server/chunks/ssr/[root-of-the-server]__1edc80d8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1edc80d8._.js");
      case "server/chunks/ssr/_a4e14fe5._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_a4e14fe5._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_scholarships_page_actions_b969d27a.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_scholarships_page_actions_b969d27a.js");
      case "server/chunks/ssr/src_app_cms_scholarships_loading_tsx_9f3a4c6b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_scholarships_loading_tsx_9f3a4c6b._.js");
      case "server/chunks/ssr/[root-of-the-server]__3f71e250._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__3f71e250._.js");
      case "server/chunks/ssr/_82bc1b3e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_82bc1b3e._.js");
      case "server/chunks/ssr/_bab58748._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_bab58748._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_seasonal_page_actions_2fb5ab11.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_seasonal_page_actions_2fb5ab11.js");
      case "server/chunks/ssr/[root-of-the-server]__ca1f7eff._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__ca1f7eff._.js");
      case "server/chunks/ssr/_1842bf9a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_1842bf9a._.js");
      case "server/chunks/ssr/_7ce69297._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_7ce69297._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_settings_page_actions_c4c67a39.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_settings_page_actions_c4c67a39.js");
      case "server/chunks/ssr/src_app_cms_settings_loading_tsx_4a9e63c7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_settings_loading_tsx_4a9e63c7._.js");
      case "server/chunks/ssr/src_components_cms_cms-settings-panel_tsx_a42879d4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_cms_cms-settings-panel_tsx_a42879d4._.js");
      case "server/chunks/ssr/[root-of-the-server]__33439c67._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__33439c67._.js");
      case "server/chunks/ssr/_4c1b23b0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_4c1b23b0._.js");
      case "server/chunks/ssr/_9a90c72c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_9a90c72c._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_sms_page_actions_6ddbb619.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_sms_page_actions_6ddbb619.js");
      case "server/chunks/ssr/src_app_cms_sms_loading_tsx_7917cdbf._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_sms_loading_tsx_7917cdbf._.js");
      case "server/chunks/ssr/src_components_cms_122257d9._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_cms_122257d9._.js");
      case "server/chunks/ssr/[root-of-the-server]__d294f450._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__d294f450._.js");
      case "server/chunks/ssr/_21a7b860._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_21a7b860._.js");
      case "server/chunks/ssr/_aac5f7e0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_aac5f7e0._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_staff_[id]_page_actions_da4286f5.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_staff_[id]_page_actions_da4286f5.js");
      case "server/chunks/ssr/src_app_cms_staff_[id]_loading_tsx_c23f7d15._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_staff_[id]_loading_tsx_c23f7d15._.js");
      case "server/chunks/ssr/src_app_cms_staff_loading_tsx_3cafc2be._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_staff_loading_tsx_3cafc2be._.js");
      case "server/chunks/ssr/[root-of-the-server]__c567102a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__c567102a._.js");
      case "server/chunks/ssr/_1e2ad0ea._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_1e2ad0ea._.js");
      case "server/chunks/ssr/_55487442._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_55487442._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_staff_new_page_actions_298ea247.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_staff_new_page_actions_298ea247.js");
      case "server/chunks/ssr/src_app_cms_staff_new_loading_tsx_43234538._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_staff_new_loading_tsx_43234538._.js");
      case "server/chunks/ssr/[root-of-the-server]__faa8dc3b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__faa8dc3b._.js");
      case "server/chunks/ssr/_62e1f795._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_62e1f795._.js");
      case "server/chunks/ssr/_68b6748c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_68b6748c._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_staff_page_actions_91d1402f.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_staff_page_actions_91d1402f.js");
      case "server/chunks/ssr/[root-of-the-server]__407f2d7b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__407f2d7b._.js");
      case "server/chunks/ssr/_3124b0a9._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_3124b0a9._.js");
      case "server/chunks/ssr/_ee80da09._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_ee80da09._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_students_[id]_page_actions_94e18794.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_students_[id]_page_actions_94e18794.js");
      case "server/chunks/ssr/src_app_cms_students_[id]_loading_tsx_7808d744._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_students_[id]_loading_tsx_7808d744._.js");
      case "server/chunks/ssr/src_app_cms_students_loading_tsx_afcc152b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_students_loading_tsx_afcc152b._.js");
      case "server/chunks/ssr/src_e706a267._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_e706a267._.js");
      case "server/chunks/ssr/[root-of-the-server]__02248e73._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__02248e73._.js");
      case "server/chunks/ssr/_09803a6e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_09803a6e._.js");
      case "server/chunks/ssr/_eca1897e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_eca1897e._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_students_new_page_actions_dd68a14c.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_students_new_page_actions_dd68a14c.js");
      case "server/chunks/ssr/src_app_cms_students_new_loading_tsx_0e5a9eff._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_students_new_loading_tsx_0e5a9eff._.js");
      case "server/chunks/ssr/[root-of-the-server]__a1c15807._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__a1c15807._.js");
      case "server/chunks/ssr/_0149c14a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_0149c14a._.js");
      case "server/chunks/ssr/_3bd0ab2e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_3bd0ab2e._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_students_page_actions_4223ab54.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_students_page_actions_4223ab54.js");
      case "server/chunks/ssr/src_components_cms_cms-students-table_tsx_007178d6._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_cms_cms-students-table_tsx_007178d6._.js");
      case "server/chunks/ssr/[root-of-the-server]__f6cfae46._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__f6cfae46._.js");
      case "server/chunks/ssr/_8b433f4c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_8b433f4c._.js");
      case "server/chunks/ssr/_ff50f267._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_ff50f267._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_timetable_page_actions_9cbea2ef.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_timetable_page_actions_9cbea2ef.js");
      case "server/chunks/ssr/src_app_cms_timetable_loading_tsx_4252643d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_timetable_loading_tsx_4252643d._.js");
      case "server/chunks/ssr/[root-of-the-server]__ebfe9ae0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__ebfe9ae0._.js");
      case "server/chunks/ssr/_51f14d20._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_51f14d20._.js");
      case "server/chunks/ssr/_next-internal_server_app_cms_transport_page_actions_23b06a1a.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cms_transport_page_actions_23b06a1a.js");
      case "server/chunks/ssr/src_app_cms_transport_loading_tsx_751c5922._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cms_transport_loading_tsx_751c5922._.js");
      case "server/chunks/ssr/[root-of-the-server]__257042ac._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__257042ac._.js");
      case "server/chunks/ssr/_32fecc40._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_32fecc40._.js");
      case "server/chunks/ssr/_d490c09c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_d490c09c._.js");
      case "server/chunks/ssr/_next-internal_server_app_contact_page_actions_44e32ac3.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_contact_page_actions_44e32ac3.js");
      case "server/chunks/ssr/src_app_contact_layout_tsx_e0aa5d95._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_contact_layout_tsx_e0aa5d95._.js");
      case "server/chunks/ssr/[root-of-the-server]__1113e85e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1113e85e._.js");
      case "server/chunks/ssr/_1f9dbf29._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_1f9dbf29._.js");
      case "server/chunks/ssr/_next-internal_server_app_developer_page_actions_fb4a95c4.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_developer_page_actions_fb4a95c4.js");
      case "server/chunks/ssr/[root-of-the-server]__ac30c517._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__ac30c517._.js");
      case "server/chunks/ssr/[root-of-the-server]__cb6990c8._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__cb6990c8._.js");
      case "server/chunks/ssr/_309d4721._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_309d4721._.js");
      case "server/chunks/ssr/_710afa32._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_710afa32._.js");
      case "server/chunks/ssr/_844ee6e4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_844ee6e4._.js");
      case "server/chunks/ssr/_aeecb6a7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_aeecb6a7._.js");
      case "server/chunks/ssr/_next-internal_server_app_exam-controller_marks_page_actions_c6fd3610.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_exam-controller_marks_page_actions_c6fd3610.js");
      case "server/chunks/ssr/src_app_exam-controller_loading_tsx_e794c56d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_exam-controller_loading_tsx_e794c56d._.js");
      case "server/chunks/ssr/src_app_exam-controller_marks_marks-manager_tsx_4613cd64._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_exam-controller_marks_marks-manager_tsx_4613cd64._.js");
      case "server/chunks/ssr/[root-of-the-server]__3bf35221._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__3bf35221._.js");
      case "server/chunks/ssr/_a3c3dd54._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_a3c3dd54._.js");
      case "server/chunks/ssr/_next-internal_server_app_exam-controller_page_actions_99f5bf77.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_exam-controller_page_actions_99f5bf77.js");
      case "server/chunks/ssr/[root-of-the-server]__518f6621._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__518f6621._.js");
      case "server/chunks/ssr/_56f44c43._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_56f44c43._.js");
      case "server/chunks/ssr/_8e1113c4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_8e1113c4._.js");
      case "server/chunks/ssr/_next-internal_server_app_exam-controller_schedule_page_actions_04da1a60.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_exam-controller_schedule_page_actions_04da1a60.js");
      case "server/chunks/ssr/src_app_exam-controller_schedule_schedule-manager_tsx_33f91e19._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_exam-controller_schedule_schedule-manager_tsx_33f91e19._.js");
      case "server/chunks/ssr/[root-of-the-server]__7641444d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__7641444d._.js");
      case "server/chunks/ssr/_aabd6657._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_aabd6657._.js");
      case "server/chunks/ssr/_cd2b221c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_cd2b221c._.js");
      case "server/chunks/ssr/_next-internal_server_app_news_[slug]_page_actions_83d2b327.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_news_[slug]_page_actions_83d2b327.js");
      case "server/chunks/ssr/src_8041ac47._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_8041ac47._.js");
      case "server/chunks/ssr/src_app_news_[slug]_not-found_tsx_4b3bc03c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_news_[slug]_not-found_tsx_4b3bc03c._.js");
      case "server/chunks/ssr/src_app_news_layout_tsx_de287bc2._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_news_layout_tsx_de287bc2._.js");
      case "server/chunks/ssr/[root-of-the-server]__672b70fd._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__672b70fd._.js");
      case "server/chunks/ssr/_782a471d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_782a471d._.js");
      case "server/chunks/ssr/_fc8076fe._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_fc8076fe._.js");
      case "server/chunks/ssr/_next-internal_server_app_news_page_actions_884ddb1a.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_news_page_actions_884ddb1a.js");
      case "server/chunks/ssr/[root-of-the-server]__cefee2f9._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__cefee2f9._.js");
      case "server/chunks/ssr/_3f65153e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_3f65153e._.js");
      case "server/chunks/ssr/_bd32d9c4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_bd32d9c4._.js");
      case "server/chunks/ssr/_next-internal_server_app_page_actions_39d4fc33.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_page_actions_39d4fc33.js");
      case "server/chunks/ssr/src_components_site_home-content_tsx_3922b5bb._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_site_home-content_tsx_3922b5bb._.js");
      case "server/chunks/ssr/[root-of-the-server]__7b0194b0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__7b0194b0._.js");
      case "server/chunks/ssr/[root-of-the-server]__fb80f498._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__fb80f498._.js");
      case "server/chunks/ssr/_2ef987c7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_2ef987c7._.js");
      case "server/chunks/ssr/_5fdf83d0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_5fdf83d0._.js");
      case "server/chunks/ssr/_c1d891d6._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_c1d891d6._.js");
      case "server/chunks/ssr/_next-internal_server_app_portal_announcements_page_actions_3a16dc20.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_portal_announcements_page_actions_3a16dc20.js");
      case "server/chunks/ssr/src_components_portal_portal-shell_tsx_d2fccebf._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_portal_portal-shell_tsx_d2fccebf._.js");
      case "server/chunks/ssr/src_components_portal_sections_tsx_d70cdd0c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_portal_sections_tsx_d70cdd0c._.js");
      case "server/chunks/ssr/[root-of-the-server]__ef87e8ad._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__ef87e8ad._.js");
      case "server/chunks/ssr/_c5ce2f16._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_c5ce2f16._.js");
      case "server/chunks/ssr/_next-internal_server_app_portal_calendar_page_actions_47000bdc.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_portal_calendar_page_actions_47000bdc.js");
      case "server/chunks/ssr/[root-of-the-server]__12916069._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__12916069._.js");
      case "server/chunks/ssr/_02350d83._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_02350d83._.js");
      case "server/chunks/ssr/_6d5b5130._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_6d5b5130._.js");
      case "server/chunks/ssr/_next-internal_server_app_portal_change-password_page_actions_12b652b0.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_portal_change-password_page_actions_12b652b0.js");
      case "server/chunks/ssr/[root-of-the-server]__45d58184._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__45d58184._.js");
      case "server/chunks/ssr/_ffc45f53._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_ffc45f53._.js");
      case "server/chunks/ssr/_next-internal_server_app_portal_courses_page_actions_d2f7b0da.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_portal_courses_page_actions_d2f7b0da.js");
      case "server/chunks/ssr/[root-of-the-server]__5fd8bad5._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__5fd8bad5._.js");
      case "server/chunks/ssr/_3c8d5da6._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_3c8d5da6._.js");
      case "server/chunks/ssr/_669ce4c9._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_669ce4c9._.js");
      case "server/chunks/ssr/_next-internal_server_app_portal_dashboard_page_actions_afc88678.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_portal_dashboard_page_actions_afc88678.js");
      case "server/chunks/ssr/[root-of-the-server]__df885455._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__df885455._.js");
      case "server/chunks/ssr/_8392edf2._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_8392edf2._.js");
      case "server/chunks/ssr/_b57427f7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_b57427f7._.js");
      case "server/chunks/ssr/_next-internal_server_app_portal_documents_page_actions_ba2de5da.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_portal_documents_page_actions_ba2de5da.js");
      case "server/chunks/ssr/[root-of-the-server]__5ef2b942._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__5ef2b942._.js");
      case "server/chunks/ssr/_21dde503._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_21dde503._.js");
      case "server/chunks/ssr/_next-internal_server_app_portal_fees_page_actions_bb1740aa.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_portal_fees_page_actions_bb1740aa.js");
      case "server/chunks/ssr/[root-of-the-server]__bcedb7bc._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__bcedb7bc._.js");
      case "server/chunks/ssr/[root-of-the-server]__f822df6e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__f822df6e._.js");
      case "server/chunks/ssr/_755cc7a0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_755cc7a0._.js");
      case "server/chunks/ssr/_e6909217._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_e6909217._.js");
      case "server/chunks/ssr/_next-internal_server_app_portal_fees_voucher_[voucherNo]_page_actions_10e7280a.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_portal_fees_voucher_[voucherNo]_page_actions_10e7280a.js");
      case "server/chunks/ssr/[root-of-the-server]__75a8fa50._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__75a8fa50._.js");
      case "server/chunks/ssr/_b4450cad._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_b4450cad._.js");
      case "server/chunks/ssr/_cc49abae._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_cc49abae._.js");
      case "server/chunks/ssr/_next-internal_server_app_portal_page_actions_245a7fa2.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_portal_page_actions_245a7fa2.js");
      case "server/chunks/ssr/[root-of-the-server]__23d2cea1._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__23d2cea1._.js");
      case "server/chunks/ssr/_20fde730._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_20fde730._.js");
      case "server/chunks/ssr/_next-internal_server_app_portal_profile_page_actions_a449618e.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_portal_profile_page_actions_a449618e.js");
      case "server/chunks/ssr/[root-of-the-server]__eb35c4e2._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__eb35c4e2._.js");
      case "server/chunks/ssr/_e5eadca7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_e5eadca7._.js");
      case "server/chunks/ssr/_f105461c._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_f105461c._.js");
      case "server/chunks/ssr/_next-internal_server_app_portal_requests_page_actions_f24abe59.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_portal_requests_page_actions_f24abe59.js");
      case "server/chunks/ssr/[root-of-the-server]__0b19abe7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0b19abe7._.js");
      case "server/chunks/ssr/[root-of-the-server]__da324646._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__da324646._.js");
      case "server/chunks/ssr/_1b94b941._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_1b94b941._.js");
      case "server/chunks/ssr/_efe1ec51._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_efe1ec51._.js");
      case "server/chunks/ssr/_next-internal_server_app_principal_approvals_page_actions_7405c046.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_principal_approvals_page_actions_7405c046.js");
      case "server/chunks/ssr/src_app_principal_loading_tsx_a72427b7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_principal_loading_tsx_a72427b7._.js");
      case "server/chunks/ssr/[root-of-the-server]__820a8b92._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__820a8b92._.js");
      case "server/chunks/ssr/_f4d8eae7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_f4d8eae7._.js");
      case "server/chunks/ssr/_next-internal_server_app_principal_page_actions_07016476.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_principal_page_actions_07016476.js");
      case "server/chunks/ssr/[root-of-the-server]__68ffa40e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__68ffa40e._.js");
      case "server/chunks/ssr/_aa7ca3b1._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_aa7ca3b1._.js");
      case "server/chunks/ssr/_next-internal_server_app_principal_reports_page_actions_4189e35c.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_principal_reports_page_actions_4189e35c.js");
      case "server/chunks/ssr/src_app_principal_reports_page_tsx_fe166091._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_principal_reports_page_tsx_fe166091._.js");
      case "server/chunks/ssr/src_components_ui_table_tsx_9b3c7edb._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_ui_table_tsx_9b3c7edb._.js");
      case "server/chunks/ssr/[root-of-the-server]__d529b542._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__d529b542._.js");
      case "server/chunks/ssr/_9d47590f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_9d47590f._.js");
      case "server/chunks/ssr/_next-internal_server_app_qec_page_actions_4b29b128.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_qec_page_actions_4b29b128.js");
      case "server/chunks/ssr/node_modules_lucide-react_dist_esm_icons_10b9001e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_lucide-react_dist_esm_icons_10b9001e._.js");
      case "server/chunks/ssr/src_app_qec_layout_tsx_9608b608._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_qec_layout_tsx_9608b608._.js");
      case "server/chunks/ssr/src_app_qec_page_tsx_e7bf5292._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_qec_page_tsx_e7bf5292._.js");
      case "server/chunks/ssr/[root-of-the-server]__4cd50916._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__4cd50916._.js");
      case "server/chunks/ssr/_dc362653._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_dc362653._.js");
      case "server/chunks/ssr/_next-internal_server_app_recognition_page_actions_71b587c8.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_recognition_page_actions_71b587c8.js");
      case "server/chunks/ssr/src_app_recognition_page_tsx_ce539ed3._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_recognition_page_tsx_ce539ed3._.js");
      case "server/chunks/ssr/src_components_site_39c50295._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_site_39c50295._.js");
      case "server/chunks/[root-of-the-server]__8f9c212b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__8f9c212b._.js");
      case "server/chunks/_next-internal_server_app_robots_txt_route_actions_9118e90f.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_robots_txt_route_actions_9118e90f.js");
      case "server/chunks/ssr/[root-of-the-server]__1889cf46._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1889cf46._.js");
      case "server/chunks/ssr/[root-of-the-server]__22aae061._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__22aae061._.js");
      case "server/chunks/ssr/_8a45c02a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_8a45c02a._.js");
      case "server/chunks/ssr/_bad66d9a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_bad66d9a._.js");
      case "server/chunks/ssr/_next-internal_server_app_school_about_page_actions_27c6ea26.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_school_about_page_actions_27c6ea26.js");
      case "server/chunks/ssr/src_15055666._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_15055666._.js");
      case "server/chunks/ssr/[root-of-the-server]__4af76ff7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__4af76ff7._.js");
      case "server/chunks/ssr/_09db6486._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_09db6486._.js");
      case "server/chunks/ssr/_cc3b1b79._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_cc3b1b79._.js");
      case "server/chunks/ssr/ce889_server_app_school_academics_higher-secondary_page_actions_f801357b.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/ce889_server_app_school_academics_higher-secondary_page_actions_f801357b.js");
      case "server/chunks/ssr/[root-of-the-server]__cf848a08._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__cf848a08._.js");
      case "server/chunks/ssr/_9647c6cf._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_9647c6cf._.js");
      case "server/chunks/ssr/_next-internal_server_app_school_academics_middle_page_actions_238d9e6a.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_school_academics_middle_page_actions_238d9e6a.js");
      case "server/chunks/ssr/[root-of-the-server]__de314910._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__de314910._.js");
      case "server/chunks/ssr/_4d424a2f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_4d424a2f._.js");
      case "server/chunks/ssr/_next-internal_server_app_school_academics_page_actions_73c75f6f.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_school_academics_page_actions_73c75f6f.js");
      case "server/chunks/ssr/src_80c44f0e._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_80c44f0e._.js");
      case "server/chunks/ssr/[root-of-the-server]__09d59eec._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__09d59eec._.js");
      case "server/chunks/ssr/_d1c02ea9._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_d1c02ea9._.js");
      case "server/chunks/ssr/_next-internal_server_app_school_academics_secondary_page_actions_b0d74bb7.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_school_academics_secondary_page_actions_b0d74bb7.js");
      case "server/chunks/ssr/[root-of-the-server]__6aa92623._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__6aa92623._.js");
      case "server/chunks/ssr/_3ca15f6f._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_3ca15f6f._.js");
      case "server/chunks/ssr/_7a20f243._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_7a20f243._.js");
      case "server/chunks/ssr/_next-internal_server_app_school_admissions_page_actions_4db68aeb.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_school_admissions_page_actions_4db68aeb.js");
      case "server/chunks/ssr/src_app_school_admissions_page_tsx_4ad88f37._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_school_admissions_page_tsx_4ad88f37._.js");
      case "server/chunks/ssr/[root-of-the-server]__818e9e28._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__818e9e28._.js");
      case "server/chunks/ssr/_140f749b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_140f749b._.js");
      case "server/chunks/ssr/_cb5af946._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_cb5af946._.js");
      case "server/chunks/ssr/_next-internal_server_app_school_contact_page_actions_d3ecf5e0.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_school_contact_page_actions_d3ecf5e0.js");
      case "server/chunks/ssr/[root-of-the-server]__e42ed070._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__e42ed070._.js");
      case "server/chunks/ssr/_692eb1b0._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_692eb1b0._.js");
      case "server/chunks/ssr/_fc5df41a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_fc5df41a._.js");
      case "server/chunks/ssr/_next-internal_server_app_school_page_actions_c2352dc4.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_school_page_actions_c2352dc4.js");
      case "server/chunks/ssr/src_app_school_page_tsx_861b98d6._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_school_page_tsx_861b98d6._.js");
      case "server/chunks/[root-of-the-server]__8a255c71._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__8a255c71._.js");
      case "server/chunks/_next-internal_server_app_sitemap_xml_route_actions_12658ace.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_sitemap_xml_route_actions_12658ace.js");
      case "server/chunks/ssr/[root-of-the-server]__12204fcf._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__12204fcf._.js");
      case "server/chunks/ssr/[root-of-the-server]__1837b1bb._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1837b1bb._.js");
      case "server/chunks/ssr/_cae6f2e7._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_cae6f2e7._.js");
      case "server/chunks/ssr/_cbd5bb74._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_cbd5bb74._.js");
      case "server/chunks/ssr/_df1c67c1._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_df1c67c1._.js");
      case "server/chunks/ssr/_next-internal_server_app_teacher_attendance_page_actions_ca1741c2.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_teacher_attendance_page_actions_ca1741c2.js");
      case "server/chunks/ssr/src_components_teacher_attendance-client_tsx_adc98fac._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_teacher_attendance-client_tsx_adc98fac._.js");
      case "server/chunks/ssr/[root-of-the-server]__9ebd4f58._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__9ebd4f58._.js");
      case "server/chunks/ssr/_eb6b7b8d._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_eb6b7b8d._.js");
      case "server/chunks/ssr/_efd9a2e6._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_efd9a2e6._.js");
      case "server/chunks/ssr/_next-internal_server_app_teacher_marks_page_actions_75cae718.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_teacher_marks_page_actions_75cae718.js");
      case "server/chunks/ssr/src_components_teacher_marks-client_tsx_22b922f6._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_teacher_marks-client_tsx_22b922f6._.js");
      case "server/chunks/ssr/[root-of-the-server]__a40c5a31._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__a40c5a31._.js");
      case "server/chunks/ssr/_70729a68._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_70729a68._.js");
      case "server/chunks/ssr/_a9af99dd._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_a9af99dd._.js");
      case "server/chunks/ssr/_next-internal_server_app_teacher_notifications_page_actions_94d616e7.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_teacher_notifications_page_actions_94d616e7.js");
      case "server/chunks/ssr/[root-of-the-server]__43dd417b._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__43dd417b._.js");
      case "server/chunks/ssr/_a82809aa._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_a82809aa._.js");
      case "server/chunks/ssr/_next-internal_server_app_teacher_page_actions_e899d86c.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_teacher_page_actions_e899d86c.js");
      case "server/chunks/ssr/[root-of-the-server]__e5c867b4._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__e5c867b4._.js");
      case "server/chunks/ssr/_a91dea19._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_a91dea19._.js");
      case "server/chunks/ssr/_next-internal_server_app_teacher_subjects_page_actions_af9255b4.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_teacher_subjects_page_actions_af9255b4.js");
      case "server/chunks/ssr/[root-of-the-server]__f59c5114._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__f59c5114._.js");
      case "server/chunks/ssr/_500b8e6a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_500b8e6a._.js");
      case "server/chunks/ssr/_7ff45066._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_7ff45066._.js");
      case "server/chunks/ssr/_next-internal_server_app_welfare_page_actions_84bbf115.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_welfare_page_actions_84bbf115.js");
      case "server/chunks/ssr/src_83289b8a._.js": return require("/home/z/my-project/.open-next/server-functions/default/.next/server/chunks/ssr/src_83289b8a._.js");
      default:
        throw new Error(`Not found ${chunkPath}`);
    }
  }


  async function loadWasmChunk(chunkPath) {
    switch (chunkPath) {
      case "/home/z/my-project/.open-next/server-functions/default/node_modules/.prisma/client/query_engine_bg.wasm": return (await import("/home/z/my-project/.open-next/server-functions/default/node_modules/.prisma/client/query_engine_bg.wasm")).default;
      default:
        throw new Error(`Unknown wasm chunk: ${chunkPath}`);
    }
  }
