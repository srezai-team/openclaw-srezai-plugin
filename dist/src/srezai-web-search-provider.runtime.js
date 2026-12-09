const DEFAULT_BASE_URL = "https://srezai.ru";
const DEFAULT_COUNT = 10;
const MAX_COUNT = 30;
const TIMEOUT_MS = 45_000;

function readApiKey(searchConfig) {
  return (
    searchConfig?.apiKey ||
    searchConfig?.webSearch?.apiKey ||
    process.env.SREZAI_API_KEY ||
    ""
  );
}

function readBaseUrl(searchConfig) {
  return String(searchConfig?.baseUrl || process.env.SREZAI_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
}

function countParam(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_COUNT;
  return Math.min(MAX_COUNT, Math.max(1, Math.trunc(n)));
}

function jsonResult(payload) {
  return { content: [{ type: "text", text: JSON.stringify(payload) }], details: payload };
}

export async function executeSrezaiSearch(args, searchConfig, execution) {
  const apiKey = readApiKey(searchConfig);
  if (!apiKey) {
    throw new Error(
      "srezai: не задан API-ключ. Укажите plugins.entries.srezai.config.webSearch.apiKey или переменную SREZAI_API_KEY.",
    );
  }
  const query = String(args?.query ?? "").trim();
  if (!query) throw new Error("srezai: пустой поисковый запрос (query).");

  const body = { query, num: countParam(args?.count ?? args?.num) };
  if (typeof args?.language === "string" && ["auto", "ru", "en"].includes(args.language)) body.language = args.language;
  if (args?.depth === "flash" || args?.depth === "auto") body.depth = args.depth;
  if (typeof args?.time_range === "string" && args.time_range) body.timeRange = args.time_range;
  if (typeof args?.country === "string" && args.country) body.country = args.country;
  if (Array.isArray(args?.include_domains) && args.include_domains.length) body.includeDomains = args.include_domains.slice(0, 10);
  if (Array.isArray(args?.exclude_domains) && args.exclude_domains.length) body.excludeDomains = args.exclude_domains.slice(0, 10);
  if (args?.excerpts === true) body.excerpts = true;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onAbort = () => controller.abort();
  execution?.signal?.addEventListener?.("abort", onAbort);
  let response;
  let text = "";
  try {
    response = await fetch(`${readBaseUrl(searchConfig)}/api/v1/search`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "X-Client": "openclaw-plugin/srezai@1.0.0",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    text = await response.text();
  } catch (error) {
    const message = error?.name === "AbortError" ? "таймаут 45 с" : String(error?.message ?? error);
    throw new Error(`srezai: сеть/таймаут — ${message}`);
  } finally {
    clearTimeout(timer);
    execution?.signal?.removeEventListener?.("abort", onAbort);
  }

  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.error?.message || data?.message || data?.error_code || response.statusText || "request failed";
    throw new Error(`srezai: HTTP ${response.status} — ${message}`);
  }

  const results = Array.isArray(data?.results)
    ? data.results.map((item) => ({
        title: item?.title ?? "",
        url: item?.url ?? "",
        snippet: item?.excerpt ?? item?.content ?? "",
        ...(item?.publishedDate ? { publishedDate: item.publishedDate } : {}),
      }))
    : [];

  const payload = { provider: "srezai", query, results, count: results.length };
  if (data?.credits != null) payload.credits = data.credits;
  if (data?.meta?.cached != null) payload.cached = data.meta.cached;
  return jsonResult(payload);
}
