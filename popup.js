const licenseConfig = window.HL_LICENSE_CONFIG || {};
const LICENSE_MODE = licenseConfig.mode || "api";
const LOCAL_TEST_KEY = String(licenseConfig.localTestKey || "");
const LICENSE_CHECK_URL = licenseConfig.checkEndpoint || "https://hotlikemedialab.com/hotlikereport/check.php";
const LICENSE_KEY_PATTERN = licenseConfig.keyPattern || /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const LICENSE_VERIFY_TIMEOUT_MS = Number(licenseConfig.verifyTimeoutMs || 8000);
const LICENSE_REVALIDATE_INTERVAL_MS = Number(licenseConfig.revalidateIntervalMs || 30 * 60 * 1000);

const HEARTBEAT_SECONDS = 30;
const keyOverlayEl = document.getElementById("keyOverlay");
const mainUiEl = document.getElementById("mainUI");
const keyInputEl = document.getElementById("keyInput");
const keyActivateBtnEl = document.getElementById("keyActivateBtn");
const keyStatusEl = document.getElementById("keyStatus");
const keyBarTextEl = document.getElementById("keyBarText");
const logoutKeyBtnEl = document.getElementById("logoutKeyBtn");

// Legacy aliases (giu tuong thich voi phan code ben duoi)
const t = HEARTBEAT_SECONDS;
const n = keyOverlayEl;
const r = mainUiEl;
const o = keyInputEl;
const a = keyActivateBtnEl;
const s = keyStatusEl;
const c = keyBarTextEl;
const l = logoutKeyBtnEl;

function setKeyStatus(message, className) {
  s.textContent = message;
  s.className = className || "";
}
const i = setKeyStatus;

async function verifyKeyOnline(key) {
  if (LICENSE_MODE === "local") {
    const valid = !!LOCAL_TEST_KEY && key === LOCAL_TEST_KEY;
    return {
      valid,
      expires: null,
      message: valid ? "OK (local mode)" : "Key local không đúng"
    };
  }

  const res = await fetch(LICENSE_CHECK_URL + "?key=" + encodeURIComponent(key), {
    method: "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(LICENSE_VERIFY_TIMEOUT_MS)
  });
  if (!res.ok) {
    throw new Error("HTTP " + res.status);
  }
  return await res.json();
}
const d = verifyKeyOnline;

function showMainUiWithKey(maskedKey, expiresAt) {
  n.classList.add("hidden");
  r.style.display = "block";
  let label = "🔑 Key: " + maskedKey.slice(0, 9) + "***";
  if (expiresAt) {
    label += " · HSD: " + expiresAt;
  }
  c.textContent = label;
}
const h = showMainUiWithKey;

async function activateKeyFromInput() {
  const rawKey = o.value.trim();
  if (!rawKey) {
    i("⚠️ Chưa nhập key!", "error");
    return;
  }

  if (!LICENSE_KEY_PATTERN.test(rawKey)) {
    const formatHint = LICENSE_MODE === "local"
      ? `Định dạng key không đúng (mặc định: ${LOCAL_TEST_KEY})`
      : "Định dạng key không đúng (XXXX-XXXX-XXXX-XXXX)";
    i("❌ " + formatHint, "error");
    return;
  }

  a.disabled = true;
  i("⏳ Đang kiểm tra key...", "checking");
  try {
    const verify = await d(rawKey);
    if (verify.valid) {
      window.__HL_CURRENT_KEY = rawKey;
      chrome.storage.local.set({
        hl_key: rawKey,
        hl_key_verified: Date.now(),
        hl_key_expires: verify.expires || null
      });
      h(rawKey, verify.expires);
      K();
    } else {
      i("❌ " + (verify.message || "Key không hợp lệ"), "error");
    }
  } catch (err) {
    i("⚠️ Không thể kết nối server kiểm tra key. Thử lại sau.", "error");
    console.warn("[HotLike] Key check error:", err);
  } finally {
    a.disabled = false;
  }
}
const u = activateKeyFromInput;

async function revalidateKeySilently(savedKey) {
  try {
    const verify = await d(savedKey);
    if (verify.valid) {
      window.__HL_CURRENT_KEY = savedKey;
      chrome.storage.local.set({
        hl_key_verified: Date.now(),
        hl_key_expires: verify.expires || null
      });
    } else {
      chrome.storage.local.remove(["hl_key", "hl_key_verified", "hl_key_expires"]);
    }
  } catch (_err) {}
}
const y = revalidateKeySilently;

async function bootstrapSavedKey() {
  chrome.storage.local.get(["hl_key", "hl_key_verified", "hl_key_expires"], async data => {
    const savedKey = data.hl_key;
    const savedVerifiedAt = data.hl_key_verified || 0;
    const savedExpires = data.hl_key_expires || null;
    const elapsedMs = Date.now() - savedVerifiedAt;

    if (!savedKey) {
      return;
    }

    if (elapsedMs < LICENSE_REVALIDATE_INTERVAL_MS) {
      window.__HL_CURRENT_KEY = savedKey;
      h(savedKey, savedExpires);
      y(savedKey);
      K();
      return;
    }

    o.value = savedKey;
    i("⏳ Đang xác minh key...", "checking");
    try {
      const verify = await d(savedKey);
      if (verify.valid) {
        window.__HL_CURRENT_KEY = savedKey;
        chrome.storage.local.set({
          hl_key_verified: Date.now(),
          hl_key_expires: verify.expires || null
        });
        h(savedKey, verify.expires);
        K();
      } else {
        chrome.storage.local.remove(["hl_key", "hl_key_verified", "hl_key_expires"]);
        i("❌ " + (verify.message || "Key không còn hợp lệ. Vui lòng nhập lại."), "error");
      }
    } catch (err) {
      console.warn("[HotLike] Silent revalidate failed:", err);
      h(savedKey, savedExpires);
    }
  });
}
const m = bootstrapSavedKey;

o.addEventListener("input", () => {
  if (LICENSE_MODE === "local") {
    o.value = o.value.replace(/\s+/g, "");
    return;
  }

  let normalized = o.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 16);
  const chunks = [];
  for (let idx = 0; idx < normalized.length; idx += 4) {
    chunks.push(normalized.slice(idx, idx + 4));
  }
  o.value = chunks.join("-");
});

o.addEventListener("keydown", evt => {
  if (evt.key === "Enter") {
    a.click();
  }
});

a.onclick = u;
l.onclick = () => {
  chrome.storage.local.remove(["hl_key", "hl_key_verified", "hl_key_expires"]);
  r.style.display = "none";
  n.classList.remove("hidden");
  o.value = "";
  i("", "");
};

m();const p = document.getElementById("startBtn");
const g = document.getElementById("stopBtn");
const k = document.getElementById("log");
const f = document.getElementById("openVictimBtn");
const v = document.getElementById("success");
const _ = document.getElementById("failed");
const E = document.getElementById("round");
const b = document.getElementById("progressLabel");
const w = document.getElementById("progressText");
const I = document.getElementById("progressBar");
const x = document.getElementById("targetUrl");
const B = document.getElementById("reloadEvery");
const L = document.getElementById("process");
const $ = document.getElementById("userInput");
let C = [];
function A(_0x35f59f) {
  return JSON.parse(JSON.stringify(_0x35f59f));
}
function T(_0x250a41) {
  return !!_0x250a41 && typeof _0x250a41 == "object" && !Array.isArray(_0x250a41);
}
function X(_0x3fe7f4, _0x1a4fd9) {
  const _0x2f008e = A(_0x3fe7f4);
  for (const _0x242739 of Object.keys(_0x1a4fd9 || {})) {
    const _0x53ba92 = _0x2f008e[_0x242739];
    const _0xeeb496 = _0x1a4fd9[_0x242739];
    _0x2f008e[_0x242739] = T(_0x53ba92) && T(_0xeeb496) ? X(_0x53ba92, _0xeeb496) : A(_0xeeb496);
  }
  return _0x2f008e;
}
function S(_0x111265, _0x3c121f) {
  const _0x1a86de = A(_0x111265);
  if (Array.isArray(_0x1a86de.steps)) {
    _0x1a86de.steps = _0x1a86de.steps.map((_0x4fbada, _0x5e2aa2) => {
      if (!T(_0x4fbada)) {
        return _0x4fbada;
      }
      const _0x3f7fc5 = _0x4fbada.$ref || _0x4fbada.ref;
      if (!_0x3f7fc5) {
        return _0x4fbada;
      }
      const _0x1217bf = _0x3c121f?.[_0x3f7fc5];
      if (!_0x1217bf) {
        throw new Error("[HotLike] Kịch bản " + _0x1a86de.id + ": thiếu bước '" + _0x3f7fc5 + "' tại vị trí " + (_0x5e2aa2 + 1));
      }
      const _0x48fdcb = {};
      for (const [_0xde2485, _0x2bdc90] of Object.entries(_0x4fbada)) {
        if (_0xde2485 !== "$ref" && _0xde2485 !== "ref") {
          _0x48fdcb[_0xde2485] = _0x2bdc90;
        }
      }
      return X(_0x1217bf, _0x48fdcb);
    });
    return _0x1a86de;
  } else {
    return _0x1a86de;
  }
}
const j = {
  Profile: "👤",
  Page: "📄",
  Group: "👥",
  Post: "📝"
};
function H(_0x48d2da) {
  C = _0x48d2da;
  L.innerHTML = "";
  const _0x2a2e79 = {};
  _0x48d2da.forEach(_0xa25409 => {
    const _0x5a305d = _0xa25409.group || "Khác";
    _0x2a2e79[_0x5a305d] ||= [];
    _0x2a2e79[_0x5a305d].push(_0xa25409);
  });
  const _0x556e1a = ["Profile", "Page", "Group"];
  [..._0x556e1a, ...Object.keys(_0x2a2e79).filter(_0x284a66 => !_0x556e1a.includes(_0x284a66))].forEach(_0x25d1a3 => {
    const _0x707acf = _0x2a2e79[_0x25d1a3];
    if (!_0x707acf || _0x707acf.length === 0) {
      return;
    }
    const _0x438d06 = j[_0x25d1a3] || "📌";
    const _0x141421 = document.createElement("optgroup");
    _0x141421.label = _0x438d06 + " " + _0x25d1a3.toUpperCase();
    _0x707acf.forEach(_0x4880ae => {
      const _0x5f00de = document.createElement("option");
      _0x5f00de.value = _0x4880ae.id;
      _0x5f00de.textContent = "[" + _0x4880ae.id + "] " + _0x4880ae.name;
      _0x141421.appendChild(_0x5f00de);
    });
    L.appendChild(_0x141421);
  });
  chrome.storage.local.get(["saved_processId"], _0x4252ce => {
    if (_0x4252ce.saved_processId) {
      L.value = _0x4252ce.saved_processId;
    }
    updateFlowUI();
  });
}
async function K() {
  try {
    const [_0x16054c, _0x434f41] = await Promise.all([fetch("process/index.json"), fetch("process/library.json").catch(() => null)]);
    if (!_0x16054c.ok) {
      throw new Error("index lỗi: " + _0x16054c.status);
    }
    const _0x3e15a1 = await _0x16054c.json();
    if (!Array.isArray(_0x3e15a1) || _0x3e15a1.length === 0) {
      throw new Error("Danh sách kịch bản rỗng");
    }
    const _0x39e93f = _0x434f41 && _0x434f41.ok ? await _0x434f41.json().catch(() => ({})) : {};
    const _0x519842 = (await Promise.all(_0x3e15a1.map(_0xcb33d => fetch("process/" + _0xcb33d).then(_0x3c9aa5 => {
      if (!_0x3c9aa5.ok) {
        throw new Error("Không đọc được: process/" + _0xcb33d);
      }
      return _0x3c9aa5.json();
    })))).map(_0x1bb23e => {
      try {
        return S(_0x1bb23e, _0x39e93f);
      } catch (_0x86f3e4) {
        console.warn("[HotLike] Skip flow:", _0x1bb23e?.id, _0x86f3e4.message);
        return null;
      }
    }).filter(Boolean);
    _0x519842.sort((_0xd267fd, _0x37ad36) => Number(_0xd267fd.id) - Number(_0x37ad36.id));
    H(_0x519842);
  } catch (_0x496244) {
    console.warn("[HotLike] Load kịch bản thất bại:", _0x496244);
    L.innerHTML = "<option value=\"\">⚠️ Lỗi load kịch bản (thiếu process local hoặc flow API trả lỗi)</option>";
  }
}
let U = chrome.runtime.connect({
  name: "popup-port"
});
let activeTabId = null;
chrome.tabs.query({
  active: true,
  currentWindow: true
}, _0x4b8e1b => {
  activeTabId = _0x4b8e1b[0]?.id || null;
});
function detectPlatform(_0x3ded46) {
  if (!_0x3ded46) {
    return null;
  }
  if (/tiktok\.com/i.test(_0x3ded46)) {
    return "tiktok";
  }
  if (/m\.facebook\.com/i.test(_0x3ded46) || /mbasic\.facebook\.com/i.test(_0x3ded46)) {
    return "mfb";
  }
  if (/facebook\.com|instagram\.com/i.test(_0x3ded46)) {
    return "wwwfb";
  }
  return null;
}
const PLABEL = {
  mfb: "m.facebook.com",
  wwwfb: "www.facebook.com / Instagram",
  tiktok: "TikTok"
};
function N(_0x3b88ae) {
  const _0x98e79d = document.createElement("div");
  _0x98e79d.textContent = _0x3b88ae;
  k.appendChild(_0x98e79d);
  requestAnimationFrame(() => {
    if (k.parentElement) {
      k.parentElement.scrollTop = k.parentElement.scrollHeight;
    }
  });
}
function D() {
  k.innerHTML = "";
}
function O(_0x364573 = {}) {
  const _0x4c4967 = Math.max(0, Math.min(100, Number(_0x364573.percent || 0)));
  const _0x249607 = Number(_0x364573.current || 0);
  const _0x483ec7 = Number(_0x364573.total || 0);
  const _0x1e2aea = Number(_0x364573.round || 0);
  w.textContent = _0x4c4967 + "%";
  I.style.width = _0x4c4967 + "%";
  I.setAttribute("aria-valuenow", String(_0x4c4967));
  b.textContent = _0x483ec7 > 0 ? (_0x1e2aea > 0 ? "🔄 Vòng #" + _0x1e2aea : "Vòng hiện tại") + ": " + _0x249607 + "/" + _0x483ec7 + " bước" : "Tiến trình dame";
}
function M(_0x4269ee) {
  if (!_0x4269ee) {
    return;
  }
  v.textContent = _0x4269ee.success;
  _.textContent = _0x4269ee.failed;
  E.textContent = _0x4269ee.round;
  O(_0x4269ee.progress);
  if (_0x4269ee.isRunning) {
    p.disabled = true;
    g.disabled = false;
    p.textContent = "🔄 Đang dame tab này...";
  } else {
    p.disabled = false;
    g.disabled = true;
    p.textContent = "▶️ BẮT ĐẦU DAME";
  }
  if (k.children.length === 0 && _0x4269ee.logs && _0x4269ee.logs.length > 0) {
    _0x4269ee.logs.forEach(_0x3d085d => N(_0x3d085d));
  }
}
async function P() {
  return new Promise(_0xcca0a0 => {
    chrome.storage.local.get(["hl_key", "hl_key_verified"], async _0x407f49 => {
      const _0x5b653e = _0x407f49.hl_key;
      const _0x26953d = _0x407f49.hl_key_verified || 0;
      const _0x5eab4f = Date.now() - _0x26953d;
      if (!_0x5b653e) {
        r.style.display = "none";
        n.classList.remove("hidden");
        _0xcca0a0(false);
        return;
      }
      if (_0x5eab4f < LICENSE_REVALIDATE_INTERVAL_MS) {
        _0xcca0a0(!0);
      } else {
        try {
          const _0x47d699 = await d(_0x5b653e);
          if (_0x47d699.valid) {
            chrome.storage.local.set({
              hl_key_verified: Date.now()
            });
            _0xcca0a0(true);
          } else {
            chrome.storage.local.remove(["hl_key", "hl_key_verified", "hl_key_expires"]);
            alert("❌ Key không còn hợp lệ: " + (_0x47d699.message || ""));
            r.style.display = "none";
            n.classList.remove("hidden");
            _0xcca0a0(false);
          }
        } catch (_0x11b295) {
          _0xcca0a0(!0);
        }
      }
    });
  });
}
function q() {
  chrome.storage.local.set({
    saved_targetUrl: x.value,
    saved_fakeLink: $.value,
    saved_reloadEvery: B.value,
    saved_processId: L.value,
    saved_platform: document.querySelector("input[name=\"platform\"]:checked")?.value || "wwwfb",
    saved_repeatMode: document.getElementById("repeatModeToggle")?.checked || false,
    saved_relationship: document.getElementById("relationshipSelect")?.value || "i_dont_know_them"
  });
}
U.onMessage.addListener(_0x5249af => {
  if (_0x5249af.type === "CLEAR_LOGS" && (!_0x5249af.tabId || _0x5249af.tabId === activeTabId)) {
    D();
  }
  if (_0x5249af.type === "LOG" && (!_0x5249af.tabId || _0x5249af.tabId === activeTabId)) {
    N(_0x5249af.text);
  }
  if (_0x5249af.type === "TAB_STATE" && _0x5249af.tabId === activeTabId) {
    M(_0x5249af.state);
  }
  if (_0x5249af.type === "STATE") {
    M(_0x5249af.state);
  }
  if (_0x5249af.type === "APPEAL_LOG") {
    const _0x5da106 = document.getElementById("appealLog");
    if (_0x5da106) {
      _0x5da106.classList.add("visible");
      const _0xa0d957 = document.createElement("div");
      _0xa0d957.style.color = "#74b9ff";
      _0xa0d957.textContent = _0x5249af.text;
      _0x5da106.appendChild(_0xa0d957);
      _0x5da106.scrollTop = _0x5da106.scrollHeight;
    }
  }
});
function updateFlowUI() {
  const _0x457be4 = document.getElementById("process").value;
  const _0x6530c9 = C.find(_0x12d3f1 => _0x12d3f1.id == _0x457be4);
  const _0x5e7509 = _0x6530c9 && (_0x6530c9.target === "post" || _0x6530c9.group === "Post" || _0x6530c9.group === "Group Post");
  const _0x59bfdb = _0x6530c9 && _0x6530c9.group === "TikTok";
  const _0xcedcc1 = _0x6530c9 && _0x6530c9.group === "Instagram";
  const _0x49b5a3 = _0x5e7509 || _0x59bfdb || _0xcedcc1;
  const _0x4e162e = document.getElementById("targetUrlRow");
  const _0x321ed3 = document.getElementById("postModeInfo");
  const _0x2acfc2 = document.getElementById("repeatModeRow");
  const _0x29347f = document.getElementById("relationshipRow");
  if (_0x4e162e) {
    _0x4e162e.style.display = _0x49b5a3 ? "none" : "";
  }
  if (_0x321ed3) {
    _0x321ed3.style.display = _0x49b5a3 ? "block" : "none";
  }
  if (_0x2acfc2) {
    _0x2acfc2.style.display = _0x5e7509 ? "block" : "none";
  }
  if (_0x29347f) {
    _0x29347f.style.display = "block";
  }
}
p.onclick = async () => {
  if (!(await P())) {
    return;
  }
  const _0x573a31 = document.querySelector("input[name=\"platform\"]:checked")?.value || "mfb";
  const _0x1c4985 = document.getElementById("process").value;
  const _0x1e5910 = $.value;
  const _0x9127d4 = C.find(_0x30336d => _0x30336d.id == _0x1c4985);
  if (!_0x9127d4) {
    alert("⚠️ Chưa chọn kịch bản dame!");
    return;
  }
  const _0x9c085a = {
    active: !0,
    currentWindow: !0
  };
  const [_0x4be6ae] = await chrome.tabs.query(_0x9c085a);
  if (!_0x4be6ae) {
    alert("⚠️ Không tìm thấy tab! Hãy mở tab Facebook/TikTok trước.");
    return;
  }
  const _0x5468f8 = _0x9127d4.target === "post" || _0x9127d4.group === "Post" || _0x9127d4.group === "Group Post";
  const _0x57851b = _0x9127d4.group === "TikTok";
  const _0x16de49 = _0x9127d4.group === "Instagram";
  const _0x1bda15 = detectPlatform(_0x4be6ae.url);
  if (_0x1bda15 && _0x1bda15 !== _0x573a31) {
    alert("⚠️ Tab đang mở là \"" + (PLABEL[_0x1bda15] || _0x1bda15) + "\".\nBạn chọn nền tảng \"" + (PLABEL[_0x573a31] || _0x573a31) + "\".\n\nVui lòng chọn đúng nền tảng hoặc chuyển sang đúng tab.");
    return;
  }
  if (_0x57851b && _0x573a31 !== "tiktok") {
    alert("⚠️ Kịch bản TikTok phải chọn nền tảng \"TikTok\".");
    return;
  }
  if (!_0x57851b && !_0x16de49 && !_0x5468f8 && _0x573a31 === "tiktok") {
    alert("⚠️ Nền tảng TikTok không thể chạy kịch bản Facebook.");
    return;
  }
  const _0x141735 = _0x5468f8 || _0x57851b || _0x16de49 ? _0x4be6ae.url || "" : x.value.trim();
  const _0x3a7459 = parseInt(B.value) || 3;
  if (!_0x5468f8 && !_0x57851b && !_0x16de49 && !_0x141735) {
    alert("⚠️ Chưa nhập link FB cần dame!");
    return;
  }
  const _0x47b936 = "HL_" + Date.now();
  const _0x568966 = _0x5468f8 && !!document.getElementById("repeatModeToggle")?.checked;
  const _0x42cb95 = document.getElementById("relationshipSelect")?.value || "i_dont_know_them";
  const _0x18ec21 = {
    i_dont_know_them: {
      mfb: {
        ariaLabel: "I don’t know them"
      },
      wwwfb: {
        text: "I don’t know them"
      }
    },
    a_friend: {
      mfb: {
        ariaLabel: "A friend"
      },
      wwwfb: {
        text: "A friend"
      }
    },
    me: {
      mfb: {
        ariaLabel: "Me"
      },
      wwwfb: {
        text: "Me"
      }
    }
  };
  function _0xc7bb35(_0x180342) {
    let _0x4c7fff = _0x180342;
    if (_0x5468f8 && _0x42cb95 !== "i_dont_know_them") {
      const _0x3175af = _0x18ec21[_0x42cb95] || _0x18ec21.i_dont_know_them;
      _0x4c7fff = _0x4c7fff.map(_0xf26387 => _0xf26387.mfb?.ariaLabel && _0xf26387.mfb.ariaLabel.includes("know them") ? _0x3175af : _0xf26387);
    }
    if (_0x5468f8) {
      if (_0x568966) {
        _0x4c7fff = [..._0x4c7fff, {
          mfb: {
            ariaLabel: "Undo",
            optional: true,
            timeout: 3000
          },
          wwwfb: {
            ariaLabel: "Undo",
            optional: true,
            timeout: 3000
          }
        }];
      } else {
        _0x4c7fff = _0x4c7fff.filter(_0x535664 => _0x535664.mfb?.ariaLabel !== "Undo" || _0x535664.mfb?.optional !== true);
      }
    }
    const _0x147317 = _0x9127d4 && _0x9127d4.group === "Instagram";
    if (_0x147317) {
      const _0x1afc6b = {
        i_dont_know_them: {
          mfb: {
            text: "I don’t know them",
            waitAfter: 400,
            timeout: 5000
          },
          wwwfb: {
            text: "I don’t know them",
            waitAfter: 400,
            timeout: 5000
          }
        },
        a_friend: {
          mfb: {
            text: "Someone I know",
            waitAfter: 400,
            timeout: 5000
          },
          wwwfb: {
            text: "Someone I know",
            waitAfter: 400,
            timeout: 5000
          }
        },
        me: {
          mfb: {
            text: "Me",
            waitAfter: 400,
            timeout: 5000
          },
          wwwfb: {
            text: "Me",
            waitAfter: 400,
            timeout: 5000
          }
        }
      };
      const _0x4fdb14 = _0x1afc6b[_0x42cb95] || _0x1afc6b.i_dont_know_them;
      _0x4c7fff = _0x4c7fff.map(_0x45ae05 => _0x45ae05.mfb?.__igTarget ? _0x4fdb14 : _0x45ae05);
    }
    return _0x4c7fff;
  }
  const _0xdab730 = _0xc7bb35(_0x9127d4.steps);
  D();
  O({
    percent: 0,
    current: 0,
    total: 0,
    round: 0
  });
  chrome.runtime.sendMessage({
    type: "START",
    tabId: _0x4be6ae.id,
    targetUrl: _0x141735,
    reloadEvery: _0x3a7459,
    runToken: _0x47b936,
    RUN_CONFIG: {
      platform: _0x573a31,
      process: _0x1c4985,
      userInputValue: _0x1e5910,
      steps: _0xdab730
    }
  }, _0x117cd3 => {
    if (_0x117cd3 && !_0x117cd3.ok) {
      alert("❌ Lỗi khởi động: " + _0x117cd3.reason);
    }
  });
};
g.onclick = () => {
  const _0x16b887 = {
    type: "STOP",
    tabId: activeTabId || undefined
  };
  chrome.runtime.sendMessage(_0x16b887);
};
f.onclick = async () => {
  const _0x2c5c31 = x.value.trim();
  if (_0x2c5c31) {
    try {
      const _0x2dd036 = {
        active: !0,
        currentWindow: !0
      };
      const [_0x3b27ba] = await chrome.tabs.query(_0x2dd036);
      const _0x4272d0 = {
        url: _0x2c5c31
      };
      const _0x58d4a7 = {
        url: _0x2c5c31
      };
      if (_0x3b27ba) {
        chrome.tabs.update(_0x3b27ba.id, _0x4272d0);
      } else {
        chrome.tabs.create(_0x58d4a7);
      }
    } catch (_0x55a34b) {
      const _0x171bfd = {
        url: _0x2c5c31
      };
      chrome.tabs.create(_0x171bfd);
    }
  } else {
    alert("⚠️ Chưa nhập link FB cần dame!");
  }
};
x.addEventListener("input", q);
$.addEventListener("input", q);
B.addEventListener("input", q);
L.addEventListener("change", () => {
  q();
  updateFlowUI();
});
document.getElementById("repeatModeToggle")?.addEventListener("change", q);
document.getElementById("relationshipSelect")?.addEventListener("change", q);
document.querySelectorAll("input[name=\"platform\"]").forEach(_0x418fa8 => _0x418fa8.addEventListener("change", q));
chrome.storage.local.get(["saved_targetUrl", "saved_reloadEvery", "saved_fakeLink", "saved_platform", "saved_processId", "saved_repeatMode", "saved_relationship"], _0x337862 => {
  if (_0x337862.saved_targetUrl) {
    x.value = _0x337862.saved_targetUrl;
  }
  if (_0x337862.saved_fakeLink) {
    $.value = _0x337862.saved_fakeLink;
  }
  B.value = _0x337862.saved_reloadEvery || 3;
  if (_0x337862.saved_platform) {
    const _0x3683b0 = document.querySelector("input[name=\"platform\"][value=\"" + _0x337862.saved_platform + "\"]");
    if (_0x3683b0) {
      _0x3683b0.checked = !0;
      document.querySelectorAll(".platform-pill").forEach(_0x34408b => _0x34408b.classList.remove("active"));
      _0x3683b0.closest(".platform-pill")?.classList.add("active");
    }
  }
  if (_0x337862.saved_processId) {
    L.value = _0x337862.saved_processId;
  }
  chrome.tabs.query({
    active: true,
    currentWindow: true
  }, _0xb8485f => {
    if (_0xb8485f[0]) {
      activeTabId = _0xb8485f[0].id;
      const _0x39ec7f = {
        type: "GET_STATE_FOR",
        tabId: activeTabId
      };
      if (U.postMessage) {
        U.postMessage(_0x39ec7f);
      }
    }
  });
  if (_0x337862.saved_repeatMode) {
    const _0x4a9068 = document.getElementById("repeatModeToggle");
    if (_0x4a9068) {
      _0x4a9068.checked = true;
    }
  }
  if (_0x337862.saved_relationship) {
    const _0x36416f = document.getElementById("relationshipSelect");
    if (_0x36416f) {
      _0x36416f.value = _0x337862.saved_relationship;
    }
  }
});
(function () {
  const _0x1b8fbb = document.getElementById("appealCard");
  const _0x52daca = document.getElementById("appealToggle");
  const _0x7cb15a = document.getElementById("appealBody");
  const _0x29d39d = document.getElementById("appealIds");
  const _0x1e37a2 = document.getElementById("appealSendBtn");
  const _0x27b521 = document.getElementById("appealLog");
  if (!_0x1b8fbb || !_0x52daca || !_0x7cb15a || !_0x1e37a2 || !_0x29d39d || !_0x27b521) {
    return;
  }
  function _0x182bae() {
    if (_0x1b8fbb) {
      _0x1b8fbb.style.display = "";
    }
  }
  const _0x3ae2e2 = window.__HL_SHOW_APPEAL;
  document.addEventListener("HL_KEY_OK", _0x182bae);
  const _0xf613c0 = new MutationObserver(() => {
    const _0x4c8f0f = document.getElementById("mainUI");
    if (_0x4c8f0f && _0x4c8f0f.style.display !== "none" && _0x4c8f0f.style.display !== "") {
      _0x182bae();
      _0xf613c0.disconnect();
    }
  });
  _0xf613c0.observe(document.getElementById("mainUI") || document.body, {
    attributes: true,
    attributeFilter: ["style"]
  });
  _0x52daca.addEventListener("click", () => {
    const _0xfb5364 = _0x7cb15a.style.display !== "none";
    _0x7cb15a.style.display = _0xfb5364 ? "none" : "";
    _0x52daca.classList.toggle("open", !_0xfb5364);
  });
  function _0x3cf1a5(_0x1182da, _0x4b5059) {
    _0x27b521.classList.add("visible");
    const _0xcd62af = document.createElement("div");
    _0xcd62af.style.color = _0x4b5059 || "#cbb6ff";
    _0xcd62af.textContent = _0x1182da;
    _0x27b521.appendChild(_0xcd62af);
    _0x27b521.scrollTop = _0x27b521.scrollHeight;
  }
  const _0x501d3d = document.getElementById("autoAppealBtn");
  if (_0x501d3d) {
    _0x501d3d.addEventListener("click", async () => {
      if (!activeTabId) {
        _0x3cf1a5("⚠️ Không tìm thấy tab. Mở lại popup.", "#ffb347");
        return;
      }
      _0x501d3d.disabled = true;
      _0x27b521.innerHTML = "";
      _0x27b521.classList.add("visible");
      const _0x3a6a13 = {
        type: "AUTO_APPEAL",
        tabId: activeTabId
      };
      chrome.runtime.sendMessage(_0x3a6a13, _0x196418 => {
        _0x501d3d.disabled = false;
        if (!_0x196418) {
          _0x3cf1a5("⚠️ Không nhận được phản hồi (timeout hoặc background crash)", "#ff6b6b");
          return;
        }
        if (!_0x196418.ok) {
          _0x3cf1a5("❌ Lỗi: " + (_0x196418.error || "Unknown"), "#ff6b6b");
          return;
        }
        const _0x3bf3ad = _0x196418.results || [];
        if (_0x3bf3ad.length === 0 && !_0x196418.found) {
          _0x3cf1a5("-- Kết thúc: 0 item được xử lý --", "#888");
          return;
        }
        let _0x41afea = 0;
        let _0x2e70b2 = 0;
        let _0x1eb73c = 0;
        _0x3bf3ad.forEach(_0x23eb7d => {
          if (_0x23eb7d.fbOk) {
            _0x41afea++;
          } else if (_0x23eb7d.notAppealable) {
            _0x2e70b2++;
          } else {
            _0x1eb73c++;
          }
        });
        const _0x5f9791 = [];
        if (_0x41afea) {
          _0x5f9791.push("✅ " + _0x41afea + " thành công");
        }
        if (_0x2e70b2) {
          _0x5f9791.push("ℹ️ " + _0x2e70b2 + " không có nút kháng");
        }
        if (_0x1eb73c) {
          _0x5f9791.push("⚠️ " + _0x1eb73c + " lỗi khác");
        }
        if (_0x5f9791.length) {
          _0x3cf1a5("-- Tổng kết: " + _0x5f9791.join(" · ") + " --", "#00e676");
        }
      });
    });
  }
  _0x1e37a2.addEventListener("click", async () => {
    if (!activeTabId) {
      _0x3cf1a5("⚠️ Không tìm thấy tab. Mở popup lại.", "#ffb347");
      return;
    }
    const _0x18688f = _0x29d39d.value.trim();
    if (!_0x18688f) {
      _0x3cf1a5("⚠️ Chưa nhập ID.", "#ffb347");
      return;
    }
    const _0x192b23 = _0x18688f.split(/[\s,;]+/).map(_0x4bb22b => _0x4bb22b.trim()).filter(_0x129e29 => /^\d+$/.test(_0x129e29));
    if (!_0x192b23.length) {
      _0x3cf1a5("❌ Không có ID hợp lệ (phải là số nguyên).", "#ff6b6b");
      return;
    }
    _0x1e37a2.disabled = true;
    _0x27b521.innerHTML = "";
    _0x27b521.classList.add("visible");
    _0x3cf1a5("⏳ Đang gửi " + _0x192b23.length + " kháng cáo...", "#74b9ff");
    const _0x5e04ec = {
      type: "APPEAL",
      tabId: activeTabId,
      itemIds: _0x192b23
    };
    chrome.runtime.sendMessage(_0x5e04ec, _0x20f084 => {
      _0x1e37a2.disabled = false;
      if (!_0x20f084 || !_0x20f084.ok) {
        _0x3cf1a5("❌ Lỗi: " + (_0x20f084?.error || "Unknown"), "#ff6b6b");
        return;
      }
      if (!_0x20f084.fb_dtsg_found) {
        _0x3cf1a5("⚠️ fb_dtsg không tìm thấy — đảm bảo chạy trên tab facebook.com đã đăng nhập", "#ffb347");
      }
      if (!_0x20f084.userId_found) {
        _0x3cf1a5("⚠️ USER_ID không tìm thấy", "#ffb347");
      }
      if (!_0x20f084.lsd_found) {
        _0x3cf1a5("⚠️ lsd token không tìm thấy", "#ffb347");
      }
      (_0x20f084.results || []).forEach(_0x366e52 => {
        if (_0x366e52.fbOk) {
          _0x3cf1a5("? ID " + _0x366e52.id + " ✅ Kháng cáo thành công", "#00cec9");
        } else if (_0x366e52.notAppealable) {
          _0x3cf1a5("? ID " + _0x366e52.id + " ℹ️ Không có nút kháng cáo" + (_0x366e52.fbErr ? " (" + _0x366e52.fbErr + ")" : " (FB không cho phép thao tác này)"), "#ff9800");
        } else if (_0x366e52.ok) {
          _0x3cf1a5("⚠️ ID " + _0x366e52.id + " — " + (_0x366e52.fbErr || "FB từ chối (không rõ lý do)"), "#ffb347");
        } else {
          _0x3cf1a5("? ID " + _0x366e52.id + " — " + (_0x366e52.error || "HTTP " + _0x366e52.status), "#ff6b6b");
        }
      });
      const _0x28cdb6 = (_0x20f084.results || []).filter(_0x3174f5 => _0x3174f5.fbOk).length;
      const _0x1ddc36 = (_0x20f084.results || []).filter(_0x2d1876 => _0x2d1876.notAppealable).length;
      _0x3cf1a5("✅ Hoàn tất: " + _0x28cdb6 + " thành công" + (_0x1ddc36 ? " · " + _0x1ddc36 + " không có nút kháng" : ""), "#74b9ff");
    });
  });
})();
document.getElementById("pinWindowBtn")?.addEventListener("click", () => {
  window.close();
});
(function () {
  const _0x32379e = document.getElementById("scCard");
  const _0x20e2e9 = document.getElementById("scToggle");
  const _0x29842d = document.getElementById("scBody");
  const _0x33c8dc = document.getElementById("scLog");
  const _0x32f99c = document.getElementById("scStartBtn");
  const _0x543e75 = document.getElementById("scStopBtn");
  const _0x41b181 = document.getElementById("scKeyword");
  const _0xfbed51 = document.getElementById("scCommentText");
  const _0x4e4c74 = document.getElementById("scMaxPosts");
  const _0x4e6d9d = document.getElementById("scOpenSearchBtn");
  const _0x8dd562 = document.getElementById("scDelayMin");
  const _0x24a633 = document.getElementById("scDelayMax");
  const _0x2a9a86 = document.getElementById("scTypeSpeed");
  const _0x4abc94 = document.getElementById("scSkipRate");
  const _0x200dc5 = document.getElementById("scSimulateType");
  const _0xb2fe89 = document.getElementById("scRandomScroll");
  const _0x29f6c8 = document.getElementById("scSortBy");
  const _0x1908b8 = document.getElementById("scPostType");
  const _0x55600b = document.getElementById("scStatusBar");
  const _0x4a6b4e = document.getElementById("scStatusText");
  const _0x24a509 = document.getElementById("scClearHistory");
  if (!_0x32379e || !_0x32f99c || !_0x543e75) {
    return;
  }
  const _0x2ecf57 = {
    scKeyword: "",
    scCommentText: "",
    scMaxPosts: "",
    scDelayMin: "3",
    scDelayMax: "7",
    scTypeSpeed: "60",
    scSkipRate: "0",
    scSortBy: "recent",
    scPostType: "posts",
    scSimulateType: false,
    scRandomScroll: true
  };
  function _0x14be05() {
    const _0x5acd1e = {};
    ["scKeyword", "scCommentText", "scMaxPosts", "scDelayMin", "scDelayMax", "scTypeSpeed", "scSkipRate", "scSortBy", "scPostType"].forEach(_0x3f91e7 => {
      const _0x5227f5 = document.getElementById(_0x3f91e7);
      if (_0x5227f5) {
        _0x5acd1e["sc_" + _0x3f91e7] = _0x5227f5.value;
      }
    });
    ["scSimulateType", "scRandomScroll"].forEach(_0x14b036 => {
      const _0x4d8cc3 = document.getElementById(_0x14b036);
      if (_0x4d8cc3) {
        _0x5acd1e["sc_" + _0x14b036] = _0x4d8cc3.checked;
      }
    });
    chrome.storage.local.set(_0x5acd1e);
  }
  function _0x323bf5() {
    const _0x20d17f = Object.keys(_0x2ecf57).map(_0x423b48 => "sc_" + _0x423b48);
    chrome.storage.local.get(_0x20d17f, _0x3fdbf6 => {
      ["scKeyword", "scCommentText", "scMaxPosts", "scDelayMin", "scDelayMax", "scTypeSpeed", "scSkipRate", "scSortBy", "scPostType"].forEach(_0x3cad8b => {
        const _0x2a342b = document.getElementById(_0x3cad8b);
        if (_0x2a342b && _0x3fdbf6["sc_" + _0x3cad8b] !== undefined) {
          _0x2a342b.value = _0x3fdbf6["sc_" + _0x3cad8b];
        }
      });
      ["scSimulateType", "scRandomScroll"].forEach(_0x3f1b3a => {
        const _0x4acefb = document.getElementById(_0x3f1b3a);
        if (_0x4acefb && _0x3fdbf6["sc_" + _0x3f1b3a] !== undefined) {
          _0x4acefb.checked = !!_0x3fdbf6["sc_" + _0x3f1b3a];
        }
      });
    });
  }
  _0x323bf5();
  ["scKeyword", "scCommentText", "scMaxPosts", "scDelayMin", "scDelayMax", "scTypeSpeed", "scSkipRate", "scSortBy", "scPostType"].forEach(_0x500276 => {
    const _0x47f636 = document.getElementById(_0x500276);
    if (_0x47f636) {
      _0x47f636.addEventListener("input", _0x14be05);
    }
    if (_0x47f636) {
      _0x47f636.addEventListener("change", _0x14be05);
    }
  });
  ["scSimulateType", "scRandomScroll"].forEach(_0x58ea74 => {
    const _0x28639c = document.getElementById(_0x58ea74);
    if (_0x28639c) {
      _0x28639c.addEventListener("change", _0x14be05);
    }
  });
  const _0x4616ae = new MutationObserver(() => {
    const _0x3f1b07 = document.getElementById("mainUI");
    if (_0x3f1b07 && _0x3f1b07.style.display !== "none" && _0x3f1b07.style.display !== "") {
      _0x32379e.style.display = "";
      _0x4616ae.disconnect();
    }
  });
  _0x4616ae.observe(document.getElementById("mainUI") || document.body, {
    attributes: true,
    attributeFilter: ["style"]
  });
  document.addEventListener("HL_KEY_OK", () => {
    if (_0x32379e) {
      _0x32379e.style.display = "";
    }
  });
  _0x20e2e9.addEventListener("click", () => {
    const _0x5e8826 = _0x29842d.style.display !== "none" && _0x29842d.style.display !== "";
    _0x29842d.style.display = _0x5e8826 ? "none" : "block";
    _0x20e2e9.classList.toggle("open", !_0x5e8826);
  });
  let _0x44f2b4 = null;
  function _0xa3dc3d(_0x553c55, _0x3eb657) {
    _0x33c8dc.classList.add("visible");
    const _0x3b00b5 = document.createElement("div");
    _0x3b00b5.style.color = _0x3eb657 || "#cbb6ff";
    _0x3b00b5.textContent = _0x553c55;
    _0x33c8dc.appendChild(_0x3b00b5);
    _0x33c8dc.scrollTop = _0x33c8dc.scrollHeight;
  }
  U.onMessage.addListener(_0x237a3f => {
    if (_0x237a3f.type === "SEARCH_CMT_LOG") {
      _0xa3dc3d(_0x237a3f.text);
    }
    if (_0x237a3f.type === "SEARCH_CMT_STATUS") {
      if (_0x237a3f.running) {
        _0x32f99c.disabled = true;
        _0x543e75.disabled = false;
        if (_0x55600b) {
          _0x55600b.classList.add("visible");
        }
        if (_0x4a6b4e) {
          _0x4a6b4e.textContent = "🔄 Đang chạy — đã comment " + _0x237a3f.count + " bài";
        }
        _0x33c8dc.classList.add("visible");
        _0xa3dc3d("🔄 Kết nối lại — tool đang chạy, đã comment " + _0x237a3f.count + " bài");
      } else {
        _0x32f99c.disabled = false;
        _0x543e75.disabled = true;
        if (_0x55600b) {
          _0x55600b.classList.remove("visible");
        }
      }
    }
  });
  _0x4e6d9d.addEventListener("click", async () => {
    const _0x42dc4f = (_0x41b181.value || "").trim();
    if (!_0x42dc4f) {
      _0xa3dc3d("⚠️ Nhập từ khóa trước", "#ffb347");
      return;
    }
    const _0x9f58d1 = "https://www.facebook.com/search/top?q=" + encodeURIComponent(_0x42dc4f);
    const [_0x386751] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });
    const _0x26094e = {
      url: _0x9f58d1
    };
    const _0x5ad327 = {
      url: _0x9f58d1
    };
    if (_0x386751) {
      chrome.tabs.update(_0x386751.id, _0x26094e);
    } else {
      chrome.tabs.create(_0x5ad327);
    }
  });
  _0x32f99c.addEventListener("click", async () => {
    const _0x1f7a80 = (_0x41b181.value || "").trim();
    const _0x3f873e = (_0xfbed51.value || "").trim();
    const _0x41cdea = parseInt(_0x4e4c74.value) || 0;
    if (!_0x1f7a80) {
      _0xa3dc3d("⚠️ Chưa nhập từ khóa", "#ffb347");
      return;
    }
    if (!_0x3f873e) {
      _0xa3dc3d("⚠️ Chưa nhập nội dung comment", "#ffb347");
      return;
    }
    const [_0x19d330] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });
    if (!_0x19d330) {
      _0xa3dc3d("❌ Không tìm thấy tab hiện tại", "#ff6b6b");
      return;
    }
    if (!/facebook\.com/i.test(_0x19d330.url || "")) {
      _0xa3dc3d("⚠️ Tab hiện tại không phải Facebook. Mở một tab facebook.com rồi thử lại.", "#ffb347");
      return;
    }
    _0x44f2b4 = _0x19d330.id;
    _0x32f99c.disabled = true;
    _0x543e75.disabled = false;
    _0x33c8dc.innerHTML = "";
    _0x33c8dc.classList.add("visible");
    _0xa3dc3d("🚀 Bắt đầu tìm từ khóa: \"" + _0x1f7a80 + "\"", "#b47dff");
    const _0x5d5edc = Math.max(1, parseInt(_0x8dd562?.value) || 3);
    const _0xdbd9db = Math.max(_0x5d5edc, parseInt(_0x24a633?.value) || 7);
    const _0x243ddd = Math.max(20, parseInt(_0x2a9a86?.value) || 60);
    const _0x1812dd = Math.min(99, Math.max(0, parseInt(_0x4abc94?.value) || 0));
    const _0x5779e7 = {
      commentText: _0x3f873e,
      maxComments: _0x41cdea,
      delayMin: _0x5d5edc,
      delayMax: _0xdbd9db,
      typeSpeed: _0x243ddd,
      skipRate: _0x1812dd,
      simulateType: !!_0x200dc5?.checked,
      randomScroll: _0xb2fe89 ? _0xb2fe89.checked : true,
      noEmptyLine: true,
      sortBy: _0x29f6c8?.value || "recent",
      postType: _0x1908b8?.value || "posts"
    };
    const _0x17c56d = _0x5779e7;
    if (_0x55600b) {
      _0x55600b.classList.add("visible");
    }
    if (_0x4a6b4e) {
      _0x4a6b4e.textContent = "🔄 Đang chạy...";
    }
    const _0x10f631 = {
      type: "SEARCH_CMT_START",
      tabId: _0x19d330.id,
      keyword: _0x1f7a80,
      cfg: _0x17c56d
    };
    chrome.runtime.sendMessage(_0x10f631, _0x5a3810 => {
      _0x32f99c.disabled = false;
      _0x543e75.disabled = true;
      if (_0x55600b) {
        _0x55600b.classList.remove("visible");
      }
      if (!_0x5a3810 || !_0x5a3810.ok) {
        _0xa3dc3d("❌ Lỗi: " + (_0x5a3810?.error || "Không nhận được phản hồi"), "#ff6b6b");
      }
    });
  });
  _0x543e75.addEventListener("click", () => {
    _0x543e75.disabled = true;
    _0xa3dc3d("⏸️ Đang gửi lệnh dừng...", "#ffb347");
    if (_0x55600b) {
      _0x55600b.classList.remove("visible");
    }
    const _0x155307 = {
      type: "SEARCH_CMT_STOP",
      tabId: _0x44f2b4
    };
    chrome.runtime.sendMessage(_0x155307, () => {
      _0x32f99c.disabled = false;
    });
  });
  if (_0x24a509) {
    _0x24a509.addEventListener("click", () => {
      if (!confirm("Xóa toàn bộ lịch sử bài đã comment? Tool sẽ có thể comment lại các bài cũ.")) {
        return;
      }
      chrome.runtime.sendMessage({
        type: "SC_CLEAR_HISTORY"
      }, () => {
        _0xa3dc3d("🗑️ Đã xóa lịch sử. Lần chạy sau sẽ comment lại từ đầu.", "#b47dff");
      });
    });
  }
})();
document.querySelectorAll("input[name=\"platform\"]").forEach(_0xda0a1 => {
  _0xda0a1.addEventListener("change", () => {
    document.querySelectorAll(".platform-pill").forEach(_0x137a9e => _0x137a9e.classList.remove("active"));
    _0xda0a1.closest(".platform-pill").classList.add("active");
  });
});











