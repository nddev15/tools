(() => {
  if (window.__HL_FLOW_PROXY_LOADED) {
    return;
  }
  window.__HL_FLOW_PROXY_LOADED = true;
  const nativeFetch = window.fetch.bind(window);
  const baseUrl = String(window.AUTO_SETUP_CONFIG?.flowBaseUrl || "https://hotlikemedialab.com/hotlikereport/flow.php").replace(/\/+$/, "");
  const forceLocalFlow = window.AUTO_SETUP_CONFIG?.forceLocalFlow !== false;
  let keyPromise = null;
  function resolveFlowUrl(input) {
    const raw = typeof input === "string" ? input : input && typeof input.url === "string" ? input.url : "";
    if (!raw) {
      return null;
    }
    if (raw === "processes.json") {
      return "index.json";
    }
    if (raw.startsWith("process/")) {
      return raw.slice("process/".length);
    }
    return null;
  }
  function getKey() {
    const immediate = String(window.__HL_CURRENT_KEY || "").trim();
    if (immediate) {
      return Promise.resolve(immediate);
    }
    if (!keyPromise) {
      keyPromise = new Promise(resolve => {
        try {
          chrome.storage.local.get(["hl_key"], items => resolve(String(items?.hl_key || "").trim()));
        } catch {
          resolve("");
        }
      });
    }
    return keyPromise;
  }
  window.fetch = async function patchedFetch(input, init) {
    const file = resolveFlowUrl(input);
    if (!file) {
      return nativeFetch(input, init);
    }
    // Prefer local extension files first (process/*).
    try {
      const localResponse = await nativeFetch(input, init);
      if (localResponse.ok || forceLocalFlow) {
        return localResponse;
      }
    } catch (_err) {
      if (forceLocalFlow) {
        throw _err;
      }
    }
    // Optional remote fallback (set forceLocalFlow=false to enable).
    const key = await getKey();
    const url = `${baseUrl}?file=${encodeURIComponent(file)}`;
    const headers = key ? {
      "X-HL-Key": key
    } : {};
    return nativeFetch(url, {
      ...init,
      headers: {
        ...(init?.headers || {}),
        ...headers
      }
    });
  };
})();

