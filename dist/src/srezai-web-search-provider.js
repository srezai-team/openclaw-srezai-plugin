import { createLazyRuntimeModule } from "openclaw/plugin-sdk/lazy-runtime";
import {
  createWebSearchProviderContractFields,
  mergeScopedSearchConfig,
  resolveProviderWebSearchPluginConfig,
  WEB_SEARCH_QUERY_COUNT_PROPERTIES,
} from "openclaw/plugin-sdk/provider-web-search-config-contract";

const CREDENTIAL_PATH = "plugins.entries.srezai.config.webSearch.apiKey";
const loadRuntime = createLazyRuntimeModule(() => import("./srezai-web-search-provider.runtime.js"));

const SrezaiSearchSchema = {
  type: "object",
  properties: {
    ...WEB_SEARCH_QUERY_COUNT_PROPERTIES,
    language: {
      type: "string",
      description: "Search language: auto (default) | ru | en.",
    },
    depth: {
      type: "string",
      enum: ["flash", "auto"],
      description: "flash — fastest single-fact search; auto — normal search (default).",
    },
    time_range: {
      type: "string",
      description: "Filter by recency: day | week | month | year | all.",
    },
    include_domains: {
      type: "array",
      items: { type: "string" },
      description: "Only return results from these domains (max 10).",
    },
    exclude_domains: {
      type: "array",
      items: { type: "string" },
      description: "Exclude results from these domains (max 10).",
    },
    country: {
      type: "string",
      description: "Country profile: auto | ru | by | kz | us | gb | de.",
    },
    excerpts: {
      type: "boolean",
      description: "Fetch page excerpts for the top results (costs the same per call, but slower).",
    },
  },
  additionalProperties: false,
};

export function createSrezaiWebSearchProvider() {
  return {
    id: "srezai",
    label: "срезAI (srezai)",
    hint: "Рунет + веб · цитаты со ссылками · оплата в рублях",
    onboardingScopes: ["text-inference"],
    credentialLabel: "srezai API key",
    envVars: ["SREZAI_API_KEY"],
    placeholder: "srz_live_…",
    signupUrl: "https://srezai.ru/",
    docsUrl: "https://srezai.ru/docs/skills",
    autoDetectOrder: 60,
    credentialPath: CREDENTIAL_PATH,
    ...createWebSearchProviderContractFields({
      credentialPath: CREDENTIAL_PATH,
      searchCredential: { type: "top-level" },
      configuredCredential: { pluginId: "srezai" },
    }),
    createTool: (ctx) => {
      const searchConfig = mergeScopedSearchConfig(
        ctx.searchConfig,
        "srezai",
        resolveProviderWebSearchPluginConfig(ctx.config, "srezai"),
        { mirrorApiKeyToTopLevel: true },
      );
      return {
        description:
          "Search the web with srezai (RU + global). Returns titles, URLs and snippets suitable for citation. Supports language, country, recency and domain filters.",
        parameters: SrezaiSearchSchema,
        execute: async (args, executionContext) => {
          executionContext?.signal?.throwIfAborted();
          const { executeSrezaiSearch } = await loadRuntime();
          return await executeSrezaiSearch(args, searchConfig, { signal: executionContext?.signal });
        },
      };
    },
  };
}
