/**
 * srezai OpenClaw plugin — registers the srezai web-search provider.
 * Runtime lives in dist/src/*.js (plain ESM, no build step required).
 */
import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { createSrezaiWebSearchProvider } from "./dist/src/srezai-web-search-provider.js";

export default definePluginEntry({
  id: "srezai",
  name: "срезAI (srezai)",
  description: "Web search provider backed by srezai: RU + global web, citations, fact-check.",
  register(api: {
    registerWebSearchProvider: (provider: unknown) => void;
  }) {
    api.registerWebSearchProvider(createSrezaiWebSearchProvider());
  },
});
