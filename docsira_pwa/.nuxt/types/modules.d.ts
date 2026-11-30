import { NuxtModule, ModuleDependencyMeta } from '@nuxt/schema'
declare module '@nuxt/schema' {
  interface ModuleDependencies {
    ["pinia"]?: ModuleDependencyMeta<typeof import("@pinia/nuxt").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["pinia-colada"]?: ModuleDependencyMeta<typeof import("@pinia/colada-nuxt").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["pinia-orm"]?: ModuleDependencyMeta<typeof import("@pinia-orm/nuxt").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["@vite-pwa/nuxt"]?: ModuleDependencyMeta<typeof import("@vite-pwa/nuxt").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["@vue-api/nuxt"]?: ModuleDependencyMeta<typeof import("@vue-api/nuxt").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["pinia-plugin-unstorage"]?: ModuleDependencyMeta<typeof import("pinia-plugin-unstorage/nuxt").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["@nuxt/devtools-onboard"]?: ModuleDependencyMeta<typeof import("@nuxt/devtools-onboard").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["@nuxt/telemetry"]?: ModuleDependencyMeta<typeof import("@nuxt/telemetry").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
  }
  interface NuxtOptions {
    /**
     * Configuration for `@pinia/nuxt`
     */
    ["pinia"]: typeof import("@pinia/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `@pinia/colada-nuxt`
     */
    ["colada"]: typeof import("@pinia/colada-nuxt").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `@pinia-orm/nuxt`
     */
    ["piniaOrm"]: typeof import("@pinia-orm/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `@vite-pwa/nuxt`
     */
    ["pwa"]: typeof import("@vite-pwa/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `@vue-api/nuxt`
     */
    ["vueApi"]: typeof import("@vue-api/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `pinia-plugin-unstorage/nuxt`
     */
    ["piniaUnstorage"]: typeof import("pinia-plugin-unstorage/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `@nuxt/devtools-onboard`
     */
    ["@nuxt/devtools-onboard"]: typeof import("@nuxt/devtools-onboard").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `@nuxt/telemetry`
     */
    ["telemetry"]: typeof import("@nuxt/telemetry").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
  }
  interface NuxtConfig {
    /**
     * Configuration for `@pinia/nuxt`
     */
    ["pinia"]?: typeof import("@pinia/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `@pinia/colada-nuxt`
     */
    ["colada"]?: typeof import("@pinia/colada-nuxt").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `@pinia-orm/nuxt`
     */
    ["piniaOrm"]?: typeof import("@pinia-orm/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `@vite-pwa/nuxt`
     */
    ["pwa"]?: typeof import("@vite-pwa/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `@vue-api/nuxt`
     */
    ["vueApi"]?: typeof import("@vue-api/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `pinia-plugin-unstorage/nuxt`
     */
    ["piniaUnstorage"]?: typeof import("pinia-plugin-unstorage/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `@nuxt/devtools-onboard`
     */
    ["@nuxt/devtools-onboard"]?: typeof import("@nuxt/devtools-onboard").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `@nuxt/telemetry`
     */
    ["telemetry"]?: typeof import("@nuxt/telemetry").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    modules?: (undefined | null | false | NuxtModule<any> | string | [NuxtModule | string, Record<string, any>] | ["@pinia/nuxt", Exclude<NuxtConfig["pinia"], boolean>] | ["@pinia/colada-nuxt", Exclude<NuxtConfig["colada"], boolean>] | ["@pinia-orm/nuxt", Exclude<NuxtConfig["piniaOrm"], boolean>] | ["@vite-pwa/nuxt", Exclude<NuxtConfig["pwa"], boolean>] | ["@vue-api/nuxt", Exclude<NuxtConfig["vueApi"], boolean>] | ["pinia-plugin-unstorage/nuxt", Exclude<NuxtConfig["piniaUnstorage"], boolean>] | ["@nuxt/devtools-onboard", Exclude<NuxtConfig["@nuxt/devtools-onboard"], boolean>] | ["@nuxt/telemetry", Exclude<NuxtConfig["telemetry"], boolean>])[],
  }
}
declare module 'nuxt/schema' {
  interface ModuleDependencies {
    ["pinia"]?: ModuleDependencyMeta<typeof import("@pinia/nuxt").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["pinia-colada"]?: ModuleDependencyMeta<typeof import("@pinia/colada-nuxt").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["pinia-orm"]?: ModuleDependencyMeta<typeof import("@pinia-orm/nuxt").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["@vite-pwa/nuxt"]?: ModuleDependencyMeta<typeof import("@vite-pwa/nuxt").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["@vue-api/nuxt"]?: ModuleDependencyMeta<typeof import("@vue-api/nuxt").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["pinia-plugin-unstorage"]?: ModuleDependencyMeta<typeof import("pinia-plugin-unstorage/nuxt").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["@nuxt/devtools-onboard"]?: ModuleDependencyMeta<typeof import("@nuxt/devtools-onboard").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
    ["@nuxt/telemetry"]?: ModuleDependencyMeta<typeof import("@nuxt/telemetry").default extends NuxtModule<infer O> ? O | false : Record<string, unknown>> | false
  }
  interface NuxtOptions {
    /**
     * Configuration for `@pinia/nuxt`
     * @see https://www.npmjs.com/package/@pinia/nuxt
     */
    ["pinia"]: typeof import("@pinia/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `@pinia/colada-nuxt`
     * @see https://www.npmjs.com/package/@pinia/colada-nuxt
     */
    ["colada"]: typeof import("@pinia/colada-nuxt").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `@pinia-orm/nuxt`
     * @see https://www.npmjs.com/package/@pinia-orm/nuxt
     */
    ["piniaOrm"]: typeof import("@pinia-orm/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `@vite-pwa/nuxt`
     * @see https://www.npmjs.com/package/@vite-pwa/nuxt
     */
    ["pwa"]: typeof import("@vite-pwa/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `@vue-api/nuxt`
     * @see https://www.npmjs.com/package/@vue-api/nuxt
     */
    ["vueApi"]: typeof import("@vue-api/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `pinia-plugin-unstorage/nuxt`
     * @see https://www.npmjs.com/package/pinia-plugin-unstorage/nuxt
     */
    ["piniaUnstorage"]: typeof import("pinia-plugin-unstorage/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `@nuxt/devtools-onboard`
     * @see https://www.npmjs.com/package/@nuxt/devtools-onboard
     */
    ["@nuxt/devtools-onboard"]: typeof import("@nuxt/devtools-onboard").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
    /**
     * Configuration for `@nuxt/telemetry`
     * @see https://www.npmjs.com/package/@nuxt/telemetry
     */
    ["telemetry"]: typeof import("@nuxt/telemetry").default extends NuxtModule<infer O, unknown, boolean> ? O | false : Record<string, any> | false
  }
  interface NuxtConfig {
    /**
     * Configuration for `@pinia/nuxt`
     * @see https://www.npmjs.com/package/@pinia/nuxt
     */
    ["pinia"]?: typeof import("@pinia/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `@pinia/colada-nuxt`
     * @see https://www.npmjs.com/package/@pinia/colada-nuxt
     */
    ["colada"]?: typeof import("@pinia/colada-nuxt").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `@pinia-orm/nuxt`
     * @see https://www.npmjs.com/package/@pinia-orm/nuxt
     */
    ["piniaOrm"]?: typeof import("@pinia-orm/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `@vite-pwa/nuxt`
     * @see https://www.npmjs.com/package/@vite-pwa/nuxt
     */
    ["pwa"]?: typeof import("@vite-pwa/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `@vue-api/nuxt`
     * @see https://www.npmjs.com/package/@vue-api/nuxt
     */
    ["vueApi"]?: typeof import("@vue-api/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `pinia-plugin-unstorage/nuxt`
     * @see https://www.npmjs.com/package/pinia-plugin-unstorage/nuxt
     */
    ["piniaUnstorage"]?: typeof import("pinia-plugin-unstorage/nuxt").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `@nuxt/devtools-onboard`
     * @see https://www.npmjs.com/package/@nuxt/devtools-onboard
     */
    ["@nuxt/devtools-onboard"]?: typeof import("@nuxt/devtools-onboard").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    /**
     * Configuration for `@nuxt/telemetry`
     * @see https://www.npmjs.com/package/@nuxt/telemetry
     */
    ["telemetry"]?: typeof import("@nuxt/telemetry").default extends NuxtModule<infer O, unknown, boolean> ? Partial<O> | false : Record<string, any> | false
    modules?: (undefined | null | false | NuxtModule<any> | string | [NuxtModule | string, Record<string, any>] | ["@pinia/nuxt", Exclude<NuxtConfig["pinia"], boolean>] | ["@pinia/colada-nuxt", Exclude<NuxtConfig["colada"], boolean>] | ["@pinia-orm/nuxt", Exclude<NuxtConfig["piniaOrm"], boolean>] | ["@vite-pwa/nuxt", Exclude<NuxtConfig["pwa"], boolean>] | ["@vue-api/nuxt", Exclude<NuxtConfig["vueApi"], boolean>] | ["pinia-plugin-unstorage/nuxt", Exclude<NuxtConfig["piniaUnstorage"], boolean>] | ["@nuxt/devtools-onboard", Exclude<NuxtConfig["@nuxt/devtools-onboard"], boolean>] | ["@nuxt/telemetry", Exclude<NuxtConfig["telemetry"], boolean>])[],
  }
}