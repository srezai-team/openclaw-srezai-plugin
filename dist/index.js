import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { createSrezaiWebSearchProvider } from "./src/srezai-web-search-provider.js";

export default definePluginEntry({
  id: "srezai",
  name: "срезAI (srezai)",
  description: "Web search provider backed by srezai: RU + global web, citations, fact-check.",
  register(api) {
    api.registerWebSearchProvider(createSrezaiWebSearchProvider());
  },
});
