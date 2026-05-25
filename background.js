const ALARM = "AUTO_REPORT_HEARTBEAT";
const HB_TIMEOUT = 180000;
const ESC_DELAY = 60;
const ESC_REPS = 2;
const tabStates = new Map();
const ports = new Set();
const cmdQueues = new Map();
const recovering = new Set();
const sleep = _0x525c27 => new Promise(_0x5c04f0 => setTimeout(_0x5c04f0, _0x525c27));
const _scActiveTabs = new Map();
let _scRunning = false;
let _scCount = 0;
let _scLogs = [];
function mkState() {
  return {
    isRunning: false,
    runToken: null,
    success: 0,
    failed: 0,
    round: 0,
    logs: [],
    RUN_CONFIG: null,
    lastHeartbeatAt: 0,
    lastVisibility: null,
    progress: {
      round: 0,
      current: 0,
      total: 0,
      percent: 0,
      label: ""
    }
  };
}
function getTS(_0x52e869) {
  if (!tabStates.has(_0x52e869)) {
    tabStates.set(_0x52e869, mkState());
  }
  return tabStates.get(_0x52e869);
}
function queue(_0x368948, _0xefa045) {
  const _0x8c446b = (cmdQueues.get(_0x368948) || Promise.resolve()).catch(() => {}).then(_0xefa045).finally(() => {
    if (cmdQueues.get(_0x368948) === _0x8c446b) {
      cmdQueues.delete(_0x368948);
    }
  });
  cmdQueues.set(_0x368948, _0x8c446b);
  return _0x8c446b;
}
function anyRunning() {
  for (const [, _0x2fad41] of tabStates) {
    if (_0x2fad41.isRunning) {
      return true;
    }
  }
  return false;
}
function startAlarm() {
  chrome.alarms.create(ALARM, {
    periodInMinutes: 1
  });
  try {
    chrome.power.requestKeepAwake("system");
  } catch {}
}
function stopAlarm() {
  chrome.alarms.clear(ALARM);
  try {
    chrome.power.releaseKeepAwake();
  } catch {}
}
function broadcast(_0x387c18) {
  for (const _0x2c1cbc of ports) {
    try {
      _0x2c1cbc.postMessage(_0x387c18);
    } catch {
      ports.delete(_0x2c1cbc);
    }
  }
}
function broadcastTS(_0x10b868) {
  broadcast({
    type: "TAB_STATE",
    tabId: _0x10b868,
    state: getTS(_0x10b868)
  });
}
function persistBG() {
  const _0x3aa4f9 = [...tabStates.entries()].filter(([, _0x58890c]) => _0x58890c.isRunning).map(([_0x9d8b70]) => _0x9d8b70);
  const _0xf67a94 = {
    BG_RUNNING_TABS: _0x3aa4f9
  };
  chrome.storage.local.set(_0xf67a94);
}
function log(_0x19da5c, _0x38b0e4) {
  const _0x5d3ea0 = getTS(_0x19da5c);
  const _0x273598 = "[" + new Date().toLocaleTimeString("vi-VN") + "] " + _0x38b0e4;
  _0x5d3ea0.logs.push(_0x273598);
  if (_0x5d3ea0.logs.length > 300) {
    _0x5d3ea0.logs.shift();
  }
  const _0x452dfa = {
    type: "LOG",
    tabId: _0x19da5c,
    text: _0x273598
  };
  broadcast(_0x452dfa);
  console.log("BG[" + _0x19da5c + "]:", _0x38b0e4);
}
function writeTabConfig(_0x2b5270, _0x43b531) {
  const _0x571b0c = {
    token: _0x43b531.token,
    targetUrl: _0x43b531.targetUrl,
    reloadEvery: _0x43b531.reloadEvery,
    config: _0x43b531.config
  };
  const _0x37c02f = {
    ["TCRUN_" + _0x2b5270]: true,
    ["TCCFG_" + _0x2b5270]: _0x571b0c,
    ["TCCTR_" + _0x2b5270]: {
      round: 0,
      success: 0,
      failed: 0
    }
  };
  return new Promise(_0x5aa784 => chrome.storage.local.set(_0x37c02f, _0x5aa784));
}
function clearTabConfig(_0x10074d) {
  const _0x34b427 = {
    ["TCRUN_" + _0x10074d]: false
  };
  chrome.storage.local.set(_0x34b427);
}
function stopTab(_0x29e026, _0x5173fa) {
  const _0x3982f1 = getTS(_0x29e026);
  _0x3982f1.isRunning = false;
  _0x3982f1.runToken = null;
  if (_0x5173fa) {
    log(_0x29e026, _0x5173fa);
  }
  chrome.tabs.sendMessage(_0x29e026, {
    type: "CMD_STOP"
  }).catch(() => {});
  chrome.tabs.update(_0x29e026, {
    autoDiscardable: true
  }).catch(() => {});
  clearTabConfig(_0x29e026);
  if (!anyRunning()) {
    stopAlarm();
  }
  persistBG();
  broadcastTS(_0x29e026);
}
async function injectAndStart(_0x16aced, _0x509f88) {
  try {
    const _0x8e2cf = await chrome.tabs.sendMessage(_0x16aced, {
      type: "PING"
    });
    if (_0x8e2cf?.ok) {
      if (_0x509f88 || !_0x8e2cf.isRunning) {
        await chrome.tabs.sendMessage(_0x16aced, {
          type: "CMD_START"
        }).catch(() => {});
      }
      return true;
    }
  } catch {}
  log(_0x16aced, "⚠️ Tab " + _0x16aced + " mất kết nối. Inject lại...");
  const _0x2d31b0 = {
    tabId: _0x16aced
  };
  const _0x18a078 = {
    target: _0x2d31b0,
    files: ["content.js"]
  };
  await chrome.scripting.executeScript(_0x18a078);
  await sleep(600);
  await chrome.tabs.sendMessage(_0x16aced, {
    type: "CMD_START"
  }).catch(() => {});
  log(_0x16aced, "♻️ Khôi phục content tab " + _0x16aced + ".");
  return true;
}
function dbgAttach(_0x27ee0) {
  return new Promise((_0x5b3601, _0x5047fa) => {
    const _0x174466 = {
      tabId: _0x27ee0
    };
    chrome.debugger.attach(_0x174466, "1.3", () => {
      const _0x3e5e3d = chrome.runtime.lastError;
      if (_0x3e5e3d) {
        const _0x180fd8 = String(_0x3e5e3d.message || "");
        if (_0x180fd8.toLowerCase().includes("already attached")) {
          return _0x5b3601("already-attached");
        } else {
          return _0x5047fa(new Error(_0x180fd8));
        }
      }
      _0x5b3601("attached-now");
    });
  });
}
function dbgKey(_0x5ac520, _0x58a826) {
  return new Promise((_0x5721ce, _0x26be86) => {
    const _0x521126 = {
      tabId: _0x5ac520
    };
    const _0x5db11e = {
      type: _0x58a826,
      key: "Escape",
      code: "Escape",
      windowsVirtualKeyCode: 27,
      nativeVirtualKeyCode: 27
    };
    chrome.debugger.sendCommand(_0x521126, "Input.dispatchKeyEvent", _0x5db11e, () => {
      const _0x3384ad = chrome.runtime.lastError;
      if (_0x3384ad) {
        _0x26be86(new Error(String(_0x3384ad.message || "")));
      } else {
        _0x5721ce();
      }
    });
  });
}
async function pressEsc(_0x39aaad) {
  for (let _0xbfea97 = 0; _0xbfea97 < ESC_REPS; _0xbfea97++) {
    await dbgKey(_0x39aaad, "keyDown");
    await sleep(ESC_DELAY);
    await dbgKey(_0x39aaad, "keyUp");
    if (_0xbfea97 < ESC_REPS - 1) {
      await sleep(ESC_DELAY);
    }
  }
}
function dbgDetach(_0x1b4fd1) {
  const _0x3328e8 = {
    tabId: _0x1b4fd1
  };
  return new Promise(_0x2ce22b => chrome.debugger.detach(_0x3328e8, () => _0x2ce22b()));
}
async function heartbeat(_0x52f547) {
  const _0x2caeed = [...tabStates.entries()].filter(([, _0x46d9da]) => _0x46d9da.isRunning).map(([_0x40eb4c]) => _0x40eb4c);
  for (const _0x5072e6 of _0x2caeed) {
    if (recovering.has(_0x5072e6)) {
      continue;
    }
    recovering.add(_0x5072e6);
    try {
      let _0x75b545;
      try {
        _0x75b545 = await chrome.tabs.get(_0x5072e6);
      } catch {
        stopTab(_0x5072e6, "⚠️ Tab không còn tồn tại. Dừng.");
        continue;
      }
      await chrome.tabs.update(_0x5072e6, {
        autoDiscardable: false
      }).catch(() => {});
      if (_0x75b545.discarded) {
        log(_0x5072e6, "♻️ Tab " + _0x5072e6 + " bị discard (" + _0x52f547 + "). Reload...");
        await chrome.tabs.reload(_0x5072e6);
        continue;
      }
      const _0x1cb4b7 = getTS(_0x5072e6);
      const _0x44eb5d = Date.now();
      if (_0x1cb4b7.lastHeartbeatAt > 0 && _0x44eb5d - _0x1cb4b7.lastHeartbeatAt > HB_TIMEOUT) {
        log(_0x5072e6, "⚠️ Không nhận heartbeat >180s. Force restart...");
        await injectAndStart(_0x5072e6, true);
        _0x1cb4b7.lastHeartbeatAt = Date.now();
        persistBG();
        continue;
      }
      await injectAndStart(_0x5072e6, false);
    } catch (_0x5137d5) {
      const _0x613cb3 = String(_0x5137d5?.message || _0x5137d5 || "");
      if (_0x613cb3.includes("No tab") || _0x613cb3.includes("tab not found")) {
        stopTab(_0x5072e6, "⚠️ Tab mất. Dừng.");
      } else {
        log(_0x5072e6, "⚠️ Recovery(" + _0x52f547 + "): " + _0x613cb3);
      }
    } finally {
      recovering.delete(_0x5072e6);
    }
  }
}
chrome.storage.local.get(null, _0x345452 => {
  if (chrome.runtime.lastError) {
    return;
  }
  const _0x997de = _0x345452.BG_RUNNING_TABS || [];
  _0x997de.forEach(_0x628544 => {
    if (!_0x345452["TCRUN_" + _0x628544]) {
      return;
    }
    tabStates.set(_0x628544, mkState());
    getTS(_0x628544).isRunning = true;
    const _0x57d5c3 = _0x345452["TCCFG_" + _0x628544] || {};
    const _0x4aaa70 = _0x345452["TCCTR_" + _0x628544] || {};
    const _0xaca6c6 = getTS(_0x628544);
    _0xaca6c6.RUN_CONFIG = _0x57d5c3.config || null;
    _0xaca6c6.round = _0x4aaa70.round || 0;
    _0xaca6c6.success = _0x4aaa70.success || 0;
    _0xaca6c6.failed = _0x4aaa70.failed || 0;
    chrome.tabs.get(_0x628544).then(async () => {
      await chrome.tabs.update(_0x628544, {
        autoDiscardable: false
      }).catch(() => {});
      startAlarm();
      heartbeat("restore");
    }).catch(() => {
      tabStates.delete(_0x628544);
    });
  });
});
chrome.runtime.onConnect.addListener(_0x32648d => {
  if (_0x32648d.name !== "popup-port") {
    return;
  }
  ports.add(_0x32648d);
  tabStates.forEach((_0x35cb3d, _0x365cae) => {
    if (_0x35cb3d.isRunning) {
      _0x32648d.postMessage({
        type: "TAB_STATE",
        tabId: _0x365cae,
        state: _0x35cb3d
      });
    }
  });
  if (_scRunning) {
    const _0x56cf73 = {
      type: "SEARCH_CMT_STATUS",
      running: true,
      count: _scCount
    };
    _0x32648d.postMessage(_0x56cf73);
    for (const _0x4c43b8 of _scLogs.slice(-30)) {
      try {
        _0x32648d.postMessage({
          type: "SEARCH_CMT_LOG",
          text: _0x4c43b8
        });
      } catch {}
    }
  }
  _0x32648d.onDisconnect.addListener(() => ports.delete(_0x32648d));
});
chrome.runtime.onMessage.addListener((_0x25bbe3, _0x32fc1e, _0x1b5da1) => {
  if (_0x25bbe3.type === "REAL_ESC" || _0x25bbe3.action === "ESC") {
    const _0xc99e6a = _0x32fc1e?.tab?.id;
    if (!_0xc99e6a) {
      _0x1b5da1({
        ok: false,
        reason: "missing tab id"
      });
      return true;
    }
    queue(_0xc99e6a, async () => {
      let _0x228b5f = "none";
      try {
        _0x228b5f = await dbgAttach(_0xc99e6a);
        await pressEsc(_0xc99e6a);
        _0x1b5da1({
          ok: true
        });
      } catch (_0x52bb5f) {
        const _0xd1b90b = String(_0x52bb5f?.message || _0x52bb5f || "");
        log(_0xc99e6a, "REAL_ESC lỗi: " + _0xd1b90b);
        const _0x4a5541 = {
          ok: false,
          reason: _0xd1b90b
        };
        _0x1b5da1(_0x4a5541);
      } finally {
        if (_0x228b5f === "attached-now") {
          await dbgDetach(_0xc99e6a);
        }
      }
    });
    return true;
  }
  if (!_0x25bbe3.type) {
    return;
  }
  if (_0x25bbe3.type === "LOG") {
    const _0x4156d8 = _0x32fc1e?.tab?.id;
    if (_0x4156d8) {
      log(_0x4156d8, _0x25bbe3.text);
    }
    return;
  }
  if (_0x25bbe3.type === "UPDATE_COUNTERS") {
    const _0x52f2e8 = _0x32fc1e?.tab?.id;
    if (!_0x52f2e8) {
      return;
    }
    const _0x4d73ef = getTS(_0x52f2e8);
    _0x4d73ef.success = _0x25bbe3.success;
    _0x4d73ef.failed = _0x25bbe3.failed;
    _0x4d73ef.round = _0x25bbe3.round;
    persistBG();
    broadcastTS(_0x52f2e8);
    return;
  }
  if (_0x25bbe3.type === "UPDATE_PROGRESS") {
    const _0x27ba7e = _0x32fc1e?.tab?.id;
    if (!_0x27ba7e) {
      return;
    }
    const _0x4baa05 = getTS(_0x27ba7e);
    _0x4baa05.progress = {
      round: +_0x25bbe3.round || 0,
      current: +_0x25bbe3.current || 0,
      total: +_0x25bbe3.total || 0,
      percent: Math.max(0, Math.min(100, +_0x25bbe3.percent || 0)),
      label: _0x25bbe3.label || ""
    };
    persistBG();
    broadcastTS(_0x27ba7e);
    return;
  }
  if (_0x25bbe3.type === "CONTENT_HEARTBEAT") {
    const _0x376f6e = _0x32fc1e?.tab?.id;
    if (!_0x376f6e) {
      return;
    }
    const _0x47dc71 = getTS(_0x376f6e);
    if (!_0x47dc71.isRunning) {
      return;
    }
    _0x47dc71.lastHeartbeatAt = Date.now();
    _0x47dc71.lastVisibility = _0x25bbe3.visibility || null;
    if (typeof _0x25bbe3.round === "number") {
      _0x47dc71.round = _0x25bbe3.round;
    }
    if (typeof _0x25bbe3.success === "number") {
      _0x47dc71.success = _0x25bbe3.success;
    }
    if (typeof _0x25bbe3.failed === "number") {
      _0x47dc71.failed = _0x25bbe3.failed;
    }
    if (_0x25bbe3.progress) {
      _0x47dc71.progress = _0x25bbe3.progress;
    }
    persistBG();
    broadcastTS(_0x376f6e);
    return;
  }
  if (_0x25bbe3.type === "WHO_AM_I") {
    const _0x2266ec = {
      tabId: _0x32fc1e?.tab?.id
    };
    _0x1b5da1(_0x2266ec);
    return false;
  }
  if (_0x25bbe3.type === "START") {
    const {
      tabId: _0x54a057,
      targetUrl: _0x897a2f,
      reloadEvery: _0x9a4d31,
      RUN_CONFIG: _0x37c1c5,
      runToken: _0x633975
    } = _0x25bbe3;
    const _0x2ef0b8 = getTS(_0x54a057);
    if (_0x2ef0b8.isRunning) {
      _0x1b5da1({
        ok: false,
        reason: "Tab này đang chạy. Nhấn Dừng trước!"
      });
      return true;
    }
    _0x2ef0b8.isRunning = true;
    _0x2ef0b8.runToken = _0x633975;
    _0x2ef0b8.round = 0;
    _0x2ef0b8.success = 0;
    _0x2ef0b8.failed = 0;
    _0x2ef0b8.logs = [];
    _0x2ef0b8.RUN_CONFIG = _0x37c1c5;
    _0x2ef0b8.lastHeartbeatAt = Date.now();
    _0x2ef0b8.lastVisibility = null;
    _0x2ef0b8.progress = {
      round: 1,
      current: 0,
      total: Array.isArray(_0x37c1c5?.steps) ? _0x37c1c5.steps.length : 0,
      percent: 0,
      label: "Khởi động"
    };
    const _0x53f366 = {
      type: "CLEAR_LOGS",
      tabId: _0x54a057
    };
    broadcast(_0x53f366);
    chrome.tabs.update(_0x54a057, {
      autoDiscardable: false
    }).catch(() => {});
    startAlarm();
    persistBG();
    (async () => {
      const _0x3ccadd = {
        token: _0x633975,
        targetUrl: _0x897a2f,
        reloadEvery: _0x9a4d31,
        config: _0x37c1c5
      };
      await writeTabConfig(_0x54a057, _0x3ccadd);
      log(_0x54a057, "🚀 KHỞI ĐỘNG tab " + _0x54a057 + ". Token: " + _0x633975);
      try {
        await injectAndStart(_0x54a057, true);
        log(_0x54a057, "📡 Đã gửi lệnh START tab " + _0x54a057 + ".");
        broadcastTS(_0x54a057);
        _0x1b5da1({
          ok: true
        });
      } catch {
        stopTab(_0x54a057, "❌ Không thể khởi động content script.");
        _0x1b5da1({
          ok: false,
          reason: "Không thể khởi động content script"
        });
      }
    })();
    return true;
  }
  if (_0x25bbe3.type === "STOP") {
    const _0x8eb592 = _0x25bbe3.tabId || _0x32fc1e?.tab?.id;
    if (_0x8eb592) {
      stopTab(_0x8eb592, "🛑 Dừng bởi người dùng.");
    } else {
      [...tabStates.keys()].forEach(_0x61ea5e => stopTab(_0x61ea5e, "🛑 Dừng bởi người dùng."));
    }
    _0x1b5da1({
      ok: true
    });
    return true;
  }
  if (_0x25bbe3.type === "APPEAL_LOG") {
    const _0x4608f4 = _0x32fc1e?.tab?.id;
    broadcast({
      type: "APPEAL_LOG",
      tabId: _0x4608f4,
      text: _0x25bbe3.text
    });
    return false;
  }
  if (_0x25bbe3.type === "SEARCH_CMT_LOG") {
    const _0x292e98 = {
      type: "SEARCH_CMT_LOG",
      text: _0x25bbe3.text
    };
    broadcast(_0x292e98);
    return false;
  }
  if (_0x25bbe3.type === "SEARCH_CMT_STOP") {
    if (_0x25bbe3.tabId) {
      const _0x18ab5a = _scActiveTabs.get(_0x25bbe3.tabId);
      if (_0x18ab5a) {
        _0x18ab5a.stop = true;
      }
      _scActiveTabs.delete(_0x25bbe3.tabId);
    }
    _0x1b5da1({
      ok: true
    });
    return false;
  }
  if (_0x25bbe3.type === "SEARCH_CMT_START") {
    const {
      tabId: _0x599f7f,
      keyword: _0x2ac54a,
      cfg = {}
    } = _0x25bbe3;
    const _0x407732 = _scActiveTabs.get(_0x599f7f);
    if (_0x407732) {
      _0x407732.stop = true;
    }
    const _0x46327c = {
      stop: false
    };
    _scActiveTabs.set(_0x599f7f, _0x46327c);
    const _0x2c8c87 = encodeURIComponent(_0x2ac54a || "");
    const _0x2ee356 = "https://www.facebook.com/search/top/?q=" + _0x2c8c87;
    const _0x20dee5 = _0x5be290 => {
      _scLogs.push(_0x5be290);
      if (_scLogs.length > 200) {
        _scLogs.shift();
      }
      broadcast({
        type: "SEARCH_CMT_LOG",
        text: _0x5be290
      });
    };
    const _0x563648 = cfg.maxComments > 0 ? cfg.maxComments : 999;
    const _0x878fa5 = (cfg.delayMin || 3) * 1000;
    const _0x11ee73 = Math.max((cfg.delayMax || 7) * 1000, _0x878fa5 + 500);
    const _0x2b7449 = "SC_PROCESSED_URLS";
    const _0x115bf2 = 500;
    async function _0x599ead(_0x407e05, _0x1c4864 = 12000) {
      const _0x592a9c = {
        url: _0x407e05,
        active: true
      };
      await chrome.tabs.update(_0x599f7f, _0x592a9c);
      await new Promise(_0x164bb7 => {
        const _0x3191da = (_0x5ba587, _0x8887c9) => {
          if (_0x5ba587 === _0x599f7f && _0x8887c9.status === "complete") {
            chrome.tabs.onUpdated.removeListener(_0x3191da);
            _0x164bb7();
          }
        };
        chrome.tabs.onUpdated.addListener(_0x3191da);
        setTimeout(() => {
          chrome.tabs.onUpdated.removeListener(_0x3191da);
          _0x164bb7();
        }, _0x1c4864);
      });
      await sleep(2200);
      const _0x2f0119 = {
        tabId: _0x599f7f
      };
      const _0x2f9908 = {
        target: _0x2f0119,
        files: ["content.js"]
      };
      await chrome.scripting.executeScript(_0x2f9908).catch(() => {});
      await sleep(500);
    }
    function _0x5f33aa(_0x20b092, _0x43d3a8 = 8000) {
      return new Promise(_0x1fc3a5 => {
        const _0x3c26c9 = setTimeout(() => _0x1fc3a5(null), _0x43d3a8);
        chrome.tabs.sendMessage(_0x599f7f, _0x20b092, _0x4575de => {
          clearTimeout(_0x3c26c9);
          if (chrome.runtime.lastError) {
            _0x1fc3a5(null);
          } else {
            _0x1fc3a5(_0x4575de);
          }
        });
      });
    }
    function _0x280710(_0x2b14b5) {
      const _0x303c83 = [..._0x2b14b5].slice(-_0x115bf2);
      const _0x3fe9cf = {
        [_0x2b7449]: _0x303c83
      };
      return new Promise(_0x521929 => chrome.storage.local.set(_0x3fe9cf, _0x521929));
    }
    (async () => {
      _scRunning = true;
      _scCount = 0;
      _scLogs = [];
      try {
        chrome.alarms.create("SC_KEEP_ALIVE", {
          periodInMinutes: 0.4
        });
      } catch {}
      try {
        chrome.power.requestKeepAwake("system");
      } catch {}
      broadcast({
        type: "SEARCH_CMT_STATUS",
        running: true,
        count: 0
      });
      let _0x482183 = 0;
      let _0x104375 = 0;
      let _0x33e00a = 0;
      try {
        _0x20dee5("🔍 Từ khóa: \"" + _0x2ac54a + "\" | tối đa " + _0x563648 + " bài | delay " + cfg.delayMin + "-" + cfg.delayMax + "s");
        _0x20dee5("🔗 Mở trang tìm kiếm...");
        await _0x599ead(_0x2ee356);
        _0x20dee5("📜 Cuộn để tải bài viết...");
        for (let _0x10ed6e = 0; _0x10ed6e < 6 && !_0x46327c.stop; _0x10ed6e++) {
          await _0x5f33aa({
            type: "SEARCH_CMT_SCROLL"
          });
          await sleep(1400 + Math.random() * 400);
        }
        while (!_0x46327c.stop && _0x482183 < _0x563648) {
          const _0x5dc3ed = await _0x5f33aa({
            type: "SEARCH_CMT_ONE_ON_SEARCH",
            cfg: cfg
          }, 20000);
          if (!_0x5dc3ed) {
            _0x20dee5("⚠️ Content script không phản hồi, inject lại...");
            const _0x307eb6 = {
              tabId: _0x599f7f
            };
            const _0x3b9ee8 = {
              target: _0x307eb6,
              files: ["content.js"]
            };
            await chrome.scripting.executeScript(_0x3b9ee8).catch(() => {});
            await sleep(1200);
            continue;
          }
          if (_0x5dc3ed.done) {
            _0x33e00a++;
            if (_0x33e00a >= 6) {
              _0x20dee5("⚠️ Đã cuộn " + _0x33e00a + " lần không có bài mới. Kết thúc.");
              break;
            }
            _0x20dee5("📜 Cuộn thêm để tải bài mới... (" + _0x33e00a + "/6)");
            for (let _0x5e70af = 0; _0x5e70af < 2 && !_0x46327c.stop; _0x5e70af++) {
              await _0x5f33aa({
                type: "SEARCH_CMT_SCROLL"
              });
              await sleep(1500 + Math.random() * 500);
            }
            continue;
          }
          _0x33e00a = 0;
          if (_0x5dc3ed.skip) {
            _0x104375++;
            _0x20dee5("⏭️ Bỏ qua ngẫu nhiên (" + _0x104375 + ")");
            await sleep(400);
            continue;
          }
          if (_0x5dc3ed.ok) {
            _0x482183++;
            _scCount = _0x482183;
            const _0x5218db = {
              type: "SEARCH_CMT_STATUS",
              running: true,
              count: _0x482183
            };
            broadcast(_0x5218db);
            _0x20dee5("✅ (" + _0x482183 + "/" + _0x563648 + ") Comment: \"" + String(_0x5dc3ed.comment || "").replace("​", "").slice(0, 50) + "\"");
          } else {
            _0x20dee5("⚠️ Bỏ qua: " + (_0x5dc3ed.reason || "không tìm được ô comment"));
          }
          if (_0x46327c.stop || _0x482183 >= _0x563648) {
            break;
          }
          const _0x3238e3 = _0x878fa5 + Math.random() * (_0x11ee73 - _0x878fa5);
          _0x20dee5("⏳ Chờ " + (_0x3238e3 / 1000).toFixed(1) + "s...");
          await sleep(_0x3238e3);
        }
      } catch (_0x5a4281) {
        _0x20dee5("❌ Lỗi nghiêm trọng: " + (_0x5a4281?.message || _0x5a4281));
      }
      _scActiveTabs.delete(_0x599f7f);
      _scRunning = false;
      _scCount = _0x482183;
      try {
        chrome.alarms.clear("SC_KEEP_ALIVE");
      } catch {}
      try {
        chrome.power.releaseKeepAwake();
      } catch {}
      broadcast({
        type: "SEARCH_CMT_STATUS",
        running: false,
        count: _0x482183
      });
      _0x20dee5("🎉 Hoàn tất: " + _0x482183 + " comment" + (_0x104375 ? " · " + _0x104375 + " bỏ qua" : "") + (_0x46327c.stop ? " · đã dừng" : ""));
      const _0x24bd52 = {
        ok: true,
        count: _0x482183,
        skipped: _0x104375
      };
      _0x1b5da1(_0x24bd52);
    })();
    return true;
  }
  if (_0x25bbe3.type === "SC_CLEAR_HISTORY") {
    const _0xc79216 = {
      ok: true
    };
    chrome.storage.local.remove("SC_PROCESSED_URLS", () => _0x1b5da1(_0xc79216));
    return true;
  }
});
const GRAPHQL_URL_AP = "https://www.facebook.com/api/graphql/";
function _ap_buildJazoest(_0x115854) {
  let _0x2d8261 = 0;
  for (const _0x11f783 of _0x115854) {
    _0x2d8261 += _0x11f783.charCodeAt(0);
  }
  return "2" + _0x2d8261;
}
async function _ap_findFbTab() {
  const _0x545848 = await chrome.tabs.query({
    url: ["*://*.facebook.com/*"]
  });
  if (!_0x545848.length) {
    return null;
  }
  _0x545848.sort((_0x14cc96, _0x1b942e) => (_0x1b942e.lastAccessed || 0) - (_0x14cc96.lastAccessed || 0));
  return _0x545848[0];
}
async function _ap_getAuthFromTab(_0x11fd07) {
  const _0x20fec9 = {
    tabId: _0x11fd07
  };
  const _0x4048ca = await chrome.scripting.executeScript({
    target: _0x20fec9,
    world: "MAIN",
    func: function () {
      function _0x36a0d4(_0x4f100b) {
        return String(_0x4f100b || "").replace(/\\u003D/g, "=").replace(/\\\\u003D/g, "=").replace(/\\\//g, "/").replace(/\\"/g, "\"");
      }
      function _0x5e255a(_0x1a5fdd) {
        const _0x260483 = document.cookie.match(new RegExp("(?:^|; )" + _0x1a5fdd + "=([^;]*)"));
        if (_0x260483) {
          return decodeURIComponent(_0x260483[1]);
        } else {
          return "";
        }
      }
      function _0x36b9d1(_0x417156) {
        const _0x442283 = [document.documentElement.innerHTML || ""];
        for (const _0x461286 of Array.from(document.scripts)) {
          const _0xcd8959 = _0x461286.textContent || "";
          if (_0xcd8959) {
            _0x442283.push(_0xcd8959);
          }
        }
        for (const _0x5ae691 of _0x442283) {
          for (const _0x4493e1 of _0x417156) {
            const _0x8de264 = _0x5ae691.match(_0x4493e1);
            if (_0x8de264 && _0x8de264[1]) {
              return _0x36a0d4(_0x8de264[1]);
            }
          }
        }
        return "";
      }
      const _0x6b602a = _0x5e255a("c_user");
      const _0x4960e6 = (document.querySelector("input[name=\"fb_dtsg\"]") || {}).value || _0x36b9d1([/"DTSGInitialData"[\s\S]*?"token"\s*:\s*"([^"]+)"/, /\["DTSGInitialData",\[\],\{"token"\s*:\s*"([^"]+)"/, /DTSGInitialData[\s\S]*?\\?"token\\?"\s*:\s*\\?"([^"\\]+)\\?"/, /name="fb_dtsg"\s+value="([^"]+)"/, /"fb_dtsg"\s*:\s*"([^"]+)"/, /\\?"fb_dtsg\\?"\s*:\s*\\?"([^"\\]+)\\?"/, /"token"\s*:\s*"([^"]+)","async_get_token"/, /\\?"token\\?"\s*:\s*\\?"([^"\\]+)\\?",\\?"async_get_token\\?"/]);
      const _0x49917d = (document.querySelector("input[name=\"lsd\"]") || {}).value || _0x36b9d1([/"LSD"[\s\S]*?"token"\s*:\s*"([^"]+)"/, /\["LSD",\[\],\{"token"\s*:\s*"([^"]+)"/, /LSD[\s\S]*?\\?"token\\?"\s*:\s*\\?"([^"\\]+)\\?"/, /name="lsd"\s+value="([^"]+)"/, /"lsd"\s*:\s*"([^"]+)"/, /\\?"lsd\\?"\s*:\s*\\?"([^"\\]+)\\?"/]);
      const _0x4adc68 = {
        user: _0x6b602a,
        fbDtsg: _0x4960e6,
        lsd: _0x49917d,
        sourceUrl: location.href
      };
      return _0x4adc68;
    }
  });
  const _0x1c1a3a = _0x4048ca?.[0]?.result;
  if (!_0x1c1a3a?.user || !_0x1c1a3a?.fbDtsg) {
    throw new Error("Không lấy được auth (c_user/fb_dtsg) từ trang Facebook. Tab phải đang mở facebook.com và đã đăng nhập.");
  }
  return {
    user: _0x1c1a3a.user,
    fbDtsg: _0x1c1a3a.fbDtsg,
    lsd: _0x1c1a3a.lsd || "",
    jazoest: _ap_buildJazoest(_0x1c1a3a.fbDtsg),
    sourceUrl: _0x1c1a3a.sourceUrl
  };
}
async function _ap_scanFromPage(_0x4f6c62) {
  const _0xff96fd = {
    tabId: _0x4f6c62
  };
  const _0x5c7093 = await chrome.scripting.executeScript({
    target: _0xff96fd,
    world: "MAIN",
    args: ["26923919743880772", "CometIXSupportInboxItemsListScreenQuery", "c3VwcG9ydF9pbmJveF9pdGVtc19saXN0X3ZpZXdfbW9kZWw6eyJ0YWJfdHlwZSI6IlJFUE9SVFMiLCJzZXJpYWxpemVkX3N0YXRlIjoiIn0="],
    func: async function (_0x4ab268, _0x3ca3ea, _0x55313d) {
      function _0x92129d(_0x15942f) {
        return String(_0x15942f || "").replace(/\\u003D/g, "=").replace(/\\\\u003D/g, "=").replace(/\\\//g, "/").replace(/\\"/g, "\"");
      }
      function _0xcdf3ed(_0x1397f3) {
        const _0x25b2b5 = document.cookie.match(new RegExp("(?:^|; )" + _0x1397f3 + "=([^;]*)"));
        if (_0x25b2b5) {
          return decodeURIComponent(_0x25b2b5[1]);
        } else {
          return "";
        }
      }
      function _0x2a6951(_0x550d75) {
        const _0x211454 = [document.documentElement.innerHTML || ""];
        for (const _0x232cbb of Array.from(document.scripts)) {
          const _0x1b0d67 = _0x232cbb.textContent || "";
          if (_0x1b0d67) {
            _0x211454.push(_0x1b0d67);
          }
        }
        for (const _0x2478fb of _0x211454) {
          for (const _0x11d566 of _0x550d75) {
            const _0xbc9fb5 = _0x2478fb.match(_0x11d566);
            if (_0xbc9fb5 && _0xbc9fb5[1]) {
              return _0x92129d(_0xbc9fb5[1]);
            }
          }
        }
        return "";
      }
      const _0x424c79 = _0xcdf3ed("c_user");
      const _0x4361e0 = (document.querySelector("input[name=\"fb_dtsg\"]") || {}).value || _0x2a6951([/"DTSGInitialData"[\s\S]*?"token"\s*:\s*"([^"]+)"/, /\["DTSGInitialData",\[\],\{"token"\s*:\s*"([^"]+)"/, /DTSGInitialData[\s\S]*?\\?"token\\?"\s*:\s*\\?"([^"\\]+)\\?"/, /name="fb_dtsg"\s+value="([^"]+)"/, /"fb_dtsg"\s*:\s*"([^"]+)"/, /\\?"fb_dtsg\\?"\s*:\s*\\?"([^"\\]+)\\?"/, /"token"\s*:\s*"([^"]+)","async_get_token"/, /\\?"token\\?"\s*:\s*\\?"([^"\\]+)\\?",\\?"async_get_token\\?"/]);
      const _0x1abe2d = (document.querySelector("input[name=\"lsd\"]") || {}).value || _0x2a6951([/"LSD"[\s\S]*?"token"\s*:\s*"([^"]+)"/, /\["LSD",\[\],\{"token"\s*:\s*"([^"]+)"/, /LSD[\s\S]*?\\?"token\\?"\s*:\s*\\?"([^"\\]+)\\?"/, /name="lsd"\s+value="([^"]+)"/, /"lsd"\s*:\s*"([^"]+)"/, /\\?"lsd\\?"\s*:\s*\\?"([^"\\]+)\\?"/]);
      if (!_0x424c79 || !_0x4361e0) {
        throw new Error("Không lấy được c_user/fb_dtsg. Tab phải đang mở facebook.com và đã đăng nhập.");
      }
      let _0x7e3920 = 0;
      for (const _0x40454e of _0x4361e0) {
        _0x7e3920 += _0x40454e.charCodeAt(0);
      }
      const _0x4e0aa5 = "2" + _0x7e3920;
      const _0x4a30cb = {
        user: _0x424c79,
        fbDtsg: _0x4361e0,
        lsd: _0x1abe2d,
        jazoest: _0x4e0aa5
      };
      const _0x1d658f = _0x4a30cb;
      async function _0x447748(_0x9ab224) {
        const _0x4e9d56 = new URLSearchParams();
        _0x4e9d56.set("av", _0x424c79);
        _0x4e9d56.set("__user", _0x424c79);
        _0x4e9d56.set("__a", "1");
        _0x4e9d56.set("__req", "1");
        _0x4e9d56.set("dpr", "1");
        _0x4e9d56.set("__ccg", "EXCELLENT");
        _0x4e9d56.set("__rev", "");
        _0x4e9d56.set("__s", "");
        _0x4e9d56.set("__hsi", "");
        _0x4e9d56.set("__dyn", "");
        _0x4e9d56.set("__csr", "");
        _0x4e9d56.set("__comet_req", "15");
        _0x4e9d56.set("fb_dtsg", _0x4361e0);
        _0x4e9d56.set("jazoest", _0x4e0aa5);
        _0x4e9d56.set("lsd", _0x1abe2d || "");
        _0x4e9d56.set("__spin_r", "");
        _0x4e9d56.set("__spin_b", "trunk");
        _0x4e9d56.set("__spin_t", String(Math.floor(Date.now() / 1000)));
        _0x4e9d56.set("fb_api_caller_class", "RelayModern");
        _0x4e9d56.set("fb_api_req_friendly_name", _0x3ca3ea);
        _0x4e9d56.set("variables", JSON.stringify(_0x9ab224));
        _0x4e9d56.set("doc_id", _0x4ab268);
        const _0x3e43e9 = await fetch("https://www.facebook.com/api/graphql/", {
          method: "POST",
          credentials: "include",
          referrer: "https://www.facebook.com/support/",
          headers: {
            "content-type": "application/x-www-form-urlencoded",
            accept: "*/*",
            "accept-language": "vi-VN,vi;q=0.9",
            "x-fb-friendly-name": _0x3ca3ea,
            ...(_0x1abe2d ? {
              "x-fb-lsd": _0x1abe2d
            } : {})
          },
          body: _0x4e9d56.toString()
        });
        if (!_0x3e43e9.ok) {
          throw new Error("HTTP " + _0x3e43e9.status);
        }
        return _0x3e43e9.text();
      }
      function _0x2a457a(_0x293ba3) {
        const _0x3b2287 = [];
        const _0x3c6a3a = String(_0x293ba3 || "").replace(/^for\s*\(;;\);\s*/, "");
        try {
          _0x3b2287.push(JSON.parse(_0x3c6a3a));
        } catch {}
        for (const _0x4e6909 of _0x3c6a3a.split(/\r?\n/)) {
          const _0x1e8d96 = _0x4e6909.trim();
          if (_0x1e8d96 && (_0x1e8d96[0] === "{" || _0x1e8d96[0] === "[")) {
            try {
              _0x3b2287.push(JSON.parse(_0x1e8d96));
            } catch {}
          }
        }
        let _0x3c4a2b = false;
        let _0x5d178d = false;
        let _0x5271f8 = 0;
        let _0x5edd32 = -1;
        for (let _0x1d3403 = 0; _0x1d3403 < _0x3c6a3a.length; _0x1d3403++) {
          const _0x58eb4c = _0x3c6a3a[_0x1d3403];
          if (_0x3c4a2b) {
            if (_0x5d178d) {
              _0x5d178d = false;
            } else if (_0x58eb4c === "\\") {
              _0x5d178d = true;
            } else if (_0x58eb4c === "\"") {
              _0x3c4a2b = false;
            }
            continue;
          }
          if (_0x58eb4c === "\"") {
            _0x3c4a2b = true;
            continue;
          }
          if (_0x58eb4c === "{" || _0x58eb4c === "[") {
            if (_0x5271f8 === 0) {
              _0x5edd32 = _0x1d3403;
            }
            _0x5271f8++;
            continue;
          }
          if ((_0x58eb4c === "}" || _0x58eb4c === "]") && _0x5271f8 > 0) {
            _0x5271f8--;
            if (_0x5271f8 === 0 && _0x5edd32 >= 0) {
              try {
                _0x3b2287.push(JSON.parse(_0x3c6a3a.slice(_0x5edd32, _0x1d3403 + 1)));
              } catch {}
              _0x5edd32 = -1;
            }
          }
        }
        return _0x3b2287;
      }
      function _0x5d5c1f(_0x5959bb, _0x504dc4) {
        if (Array.isArray(_0x5959bb)) {
          for (const _0x4b5581 of _0x5959bb) {
            const _0x53c5ec = _0x5d5c1f(_0x4b5581, _0x504dc4);
            if (_0x53c5ec != null) {
              return _0x53c5ec;
            }
          }
          return null;
        }
        if (!_0x5959bb || typeof _0x5959bb !== "object") {
          return null;
        }
        if (Object.prototype.hasOwnProperty.call(_0x5959bb, _0x504dc4)) {
          return _0x5959bb[_0x504dc4];
        }
        for (const _0xb503ca of Object.values(_0x5959bb)) {
          const _0x3562aa = _0x5d5c1f(_0xb503ca, _0x504dc4);
          if (_0x3562aa != null) {
            return _0x3562aa;
          }
        }
        return null;
      }
      function _0x6e663d(_0x5b5cf4) {
        for (const _0x241254 of _0x2a457a(_0x5b5cf4)) {
          const _0xf3f079 = _0x5d5c1f(_0x241254, "page_info");
          if (_0xf3f079 && typeof _0xf3f079 === "object" && _0xf3f079.end_cursor) {
            return _0xf3f079.end_cursor;
          }
        }
        const _0x3aac01 = String(_0x5b5cf4 || "").match(/"end_cursor"\s*:\s*"([^"]+)"/);
        if (_0x3aac01?.[1]) {
          return _0x3aac01[1];
        }
        const _0x322b24 = String(_0x5b5cf4 || "").match(/"cursor"\s*:\s*"([^"]+)"/);
        return _0x322b24?.[1] || "";
      }
      function _0xb16204(_0x3a8513) {
        const _0x5d9fd6 = [];
        const _0x3bc797 = new Set();
        const _0x2a8e03 = _0x20e884 => {
          if (_0x20e884 && !_0x3bc797.has(_0x20e884)) {
            _0x3bc797.add(_0x20e884);
            _0x5d9fd6.push(_0x20e884);
          }
        };
        const _0x615681 = _0x21c33a => {
          if (Array.isArray(_0x21c33a)) {
            _0x21c33a.forEach(_0x615681);
            return;
          }
          if (!_0x21c33a || typeof _0x21c33a !== "object") {
            return;
          }
          if (typeof _0x21c33a.support_inbox_item_id === "string") {
            _0x2a8e03(_0x21c33a.support_inbox_item_id);
          }
          Object.values(_0x21c33a).forEach(_0x615681);
        };
        for (const _0xc4e47e of _0x2a457a(_0x3a8513)) {
          const _0x20803a = _0xc4e47e?.data?.node?.sinbox_items_list_connection?.edges;
          if (Array.isArray(_0x20803a)) {
            for (const _0x17ef18 of _0x20803a) {
              _0x2a8e03(_0x17ef18?.node?.support_inbox_item_id);
            }
          }
          _0x615681(_0xc4e47e);
        }
        return _0x5d9fd6;
      }
      const _0x37abd4 = new Set();
      const _0x3de78b = [];
      let _0x388b81 = "";
      let _0x560fa9 = 1;
      let _0x42b335 = "";
      while (true) {
        const _0x481662 = await _0x447748({
          after: _0x388b81 || null,
          first: 6,
          scale: 1,
          id: _0x55313d
        });
        if (_0x560fa9 === 1) {
          _0x42b335 = String(_0x481662 || "").slice(0, 1200);
        }
        for (const _0x4cf058 of _0xb16204(_0x481662)) {
          if (!_0x37abd4.has(_0x4cf058)) {
            _0x37abd4.add(_0x4cf058);
            _0x3de78b.push(_0x4cf058);
          }
        }
        _0x388b81 = _0x6e663d(_0x481662);
        if (!_0x388b81 || _0x560fa9 >= 200) {
          break;
        }
        _0x560fa9++;
        await new Promise(_0x440ea1 => setTimeout(_0x440ea1, 300));
      }
      const _0x5cc33c = {
        auth: _0x1d658f,
        itemIds: _0x3de78b,
        pages: _0x560fa9,
        debugSample: _0x42b335,
        sourceUrl: location.href
      };
      return _0x5cc33c;
    }
  });
  const _0x203ab1 = _0x5c7093?.[0];
  if (_0x203ab1?.error) {
    throw new Error("Scan thất bại: " + (_0x203ab1.error?.message || JSON.stringify(_0x203ab1.error)));
  }
  return _0x203ab1?.result;
}
async function _ap_appealOneFromPage(_0x2b6eac, _0x48f506, _0xd913f2) {
  const _0x5826ad = {
    tabId: _0x2b6eac
  };
  const _0x2d1327 = await chrome.scripting.executeScript({
    target: _0x5826ad,
    world: "MAIN",
    args: [_0x48f506, "24199358732986612", "useIXSupportInboxItemActionMutation", String(_0xd913f2)],
    func: async function (_0x41e2bb, _0x430500, _0x1973cc, _0x129637) {
      const _0x1354cf = new URLSearchParams();
      _0x1354cf.set("av", _0x41e2bb.user);
      _0x1354cf.set("__user", _0x41e2bb.user);
      _0x1354cf.set("__a", "1");
      _0x1354cf.set("__req", "1");
      _0x1354cf.set("dpr", "1");
      _0x1354cf.set("__ccg", "EXCELLENT");
      _0x1354cf.set("__rev", "");
      _0x1354cf.set("__s", "");
      _0x1354cf.set("__hsi", "");
      _0x1354cf.set("__dyn", "");
      _0x1354cf.set("__csr", "");
      _0x1354cf.set("__comet_req", "15");
      _0x1354cf.set("fb_dtsg", _0x41e2bb.fbDtsg);
      _0x1354cf.set("jazoest", _0x41e2bb.jazoest);
      _0x1354cf.set("lsd", _0x41e2bb.lsd || "");
      _0x1354cf.set("__spin_r", "");
      _0x1354cf.set("__spin_b", "trunk");
      _0x1354cf.set("__spin_t", String(Math.floor(Date.now() / 1000)));
      _0x1354cf.set("fb_api_caller_class", "RelayModern");
      _0x1354cf.set("fb_api_req_friendly_name", _0x1973cc);
      _0x1354cf.set("variables", JSON.stringify({
        support_inbox_item_action_name: "APPEAL_REPORT_DECISION",
        support_inbox_item_id: _0x129637
      }));
      _0x1354cf.set("doc_id", _0x430500);
      const _0x144b36 = await fetch("https://www.facebook.com/api/graphql/", {
        method: "POST",
        credentials: "include",
        referrer: "https://www.facebook.com/support/?item_id=" + _0x129637,
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          accept: "*/*",
          "accept-language": "vi-VN,vi;q=0.9",
          "x-fb-friendly-name": _0x1973cc,
          ...(_0x41e2bb.lsd ? {
            "x-fb-lsd": _0x41e2bb.lsd
          } : {})
        },
        body: _0x1354cf.toString()
      });
      const _0x31cfdd = await _0x144b36.text();
      const _0x3453be = {
        text: _0x31cfdd,
        httpStatus: _0x144b36.status
      };
      return _0x3453be;
    }
  });
  const _0x40ff72 = _0x2d1327?.[0];
  if (_0x40ff72?.error) {
    throw new Error("Appeal inject thất bại: " + (_0x40ff72.error?.message || JSON.stringify(_0x40ff72.error)));
  }
  return _0x40ff72?.result;
}
function _ap_parseJsonObjs(_0x37fffa) {
  const _0x4b156b = [];
  const _0x955137 = String(_0x37fffa || "").replace(/^for\s*\(;;\);\s*/, "");
  try {
    _0x4b156b.push(JSON.parse(_0x955137));
  } catch {}
  for (const _0x5d6dda of _0x955137.split(/\r?\n/)) {
    const _0x29bbd5 = _0x5d6dda.trim();
    if (_0x29bbd5 && (_0x29bbd5[0] === "{" || _0x29bbd5[0] === "[")) {
      try {
        _0x4b156b.push(JSON.parse(_0x29bbd5));
      } catch {}
    }
  }
  let _0x267d68 = false;
  let _0x57c229 = false;
  let _0x434d6e = 0;
  let _0x188f6c = -1;
  for (let _0x14b42a = 0; _0x14b42a < _0x955137.length; _0x14b42a++) {
    const _0x575089 = _0x955137[_0x14b42a];
    if (_0x267d68) {
      if (_0x57c229) {
        _0x57c229 = false;
      } else if (_0x575089 === "\\") {
        _0x57c229 = true;
      } else if (_0x575089 === "\"") {
        _0x267d68 = false;
      }
      continue;
    }
    if (_0x575089 === "\"") {
      _0x267d68 = true;
      continue;
    }
    if (_0x575089 === "{" || _0x575089 === "[") {
      if (_0x434d6e === 0) {
        _0x188f6c = _0x14b42a;
      }
      _0x434d6e++;
      continue;
    }
    if ((_0x575089 === "}" || _0x575089 === "]") && _0x434d6e > 0) {
      _0x434d6e--;
      if (_0x434d6e === 0 && _0x188f6c >= 0) {
        try {
          _0x4b156b.push(JSON.parse(_0x955137.slice(_0x188f6c, _0x14b42a + 1)));
        } catch {}
        _0x188f6c = -1;
      }
    }
  }
  return _0x4b156b;
}
function _ap_findFirstKey(_0x222472, _0x47b362) {
  if (Array.isArray(_0x222472)) {
    for (const _0x10ad6a of _0x222472) {
      const _0xb81ee9 = _ap_findFirstKey(_0x10ad6a, _0x47b362);
      if (_0xb81ee9 != null) {
        return _0xb81ee9;
      }
    }
    return null;
  }
  if (!_0x222472 || typeof _0x222472 !== "object") {
    return null;
  }
  if (Object.prototype.hasOwnProperty.call(_0x222472, _0x47b362)) {
    return _0x222472[_0x47b362];
  }
  for (const _0x50e4bc of Object.values(_0x222472)) {
    const _0x10f8c6 = _ap_findFirstKey(_0x50e4bc, _0x47b362);
    if (_0x10f8c6 != null) {
      return _0x10f8c6;
    }
  }
  return null;
}
function _ap_extractCursor(_0x1ef834) {
  for (const _0x363aa9 of _ap_parseJsonObjs(_0x1ef834)) {
    const _0x8a313c = _ap_findFirstKey(_0x363aa9, "page_info");
    if (_0x8a313c && typeof _0x8a313c === "object" && _0x8a313c.end_cursor) {
      return _0x8a313c.end_cursor;
    }
  }
  const _0x188efe = String(_0x1ef834 || "").match(/"end_cursor"\s*:\s*"([^"]+)"/);
  if (_0x188efe?.[1]) {
    return _0x188efe[1];
  }
  const _0x3d8021 = String(_0x1ef834 || "").match(/"cursor"\s*:\s*"([^"]+)"/);
  return _0x3d8021?.[1] || "";
}
function _ap_extractInboxItems(_0x2307e0) {
  const _0x468835 = [];
  const _0xf77c6b = new Set();
  const _0x2f5a04 = _0x40207f => {
    if (!_0x40207f || _0xf77c6b.has(_0x40207f)) {
      return;
    }
    _0xf77c6b.add(_0x40207f);
    _0x468835.push(_0x40207f);
  };
  const _0x353168 = _0x162163 => {
    if (Array.isArray(_0x162163)) {
      _0x162163.forEach(_0x353168);
      return;
    }
    if (!_0x162163 || typeof _0x162163 !== "object") {
      return;
    }
    if (typeof _0x162163.support_inbox_item_id === "string") {
      _0x2f5a04(_0x162163.support_inbox_item_id);
    }
    Object.values(_0x162163).forEach(_0x353168);
  };
  for (const _0x59d4b9 of _ap_parseJsonObjs(_0x2307e0)) {
    const _0x585ea4 = _0x59d4b9?.data?.node?.sinbox_items_list_connection?.edges;
    if (Array.isArray(_0x585ea4)) {
      for (const _0x1dfabe of _0x585ea4) {
        _0x2f5a04(_0x1dfabe?.node?.support_inbox_item_id);
      }
    }
    _0x353168(_0x59d4b9);
  }
  return _0x468835;
}
function _ap_getErrors(_0x425dbf) {
  const _0x32273d = [];
  for (const _0xf110a9 of _ap_parseJsonObjs(_0x425dbf)) {
    const _0x5831f3 = _0xf110a9?.errors;
    if (!Array.isArray(_0x5831f3)) {
      continue;
    }
    for (const _0xe070b8 of _0x5831f3) {
      _0x32273d.push(_0xe070b8?.message || JSON.stringify(_0xe070b8));
    }
  }
  return _0x32273d;
}
function _ap_classifyResult(_0x34b3d1) {
  const _0x5ce68a = _ap_parseJsonObjs(_0x34b3d1);
  if (_0x5ce68a.some(_0x27ddaa => {
    const _0x1ab617 = _0x27ddaa?.data?.support_inbox_item_action_execute;
    return _0x1ab617 === "ACTION_SUCCESS" || _0x1ab617 === "ACTION_SUCCESS_NEEDS_REFETCH";
  })) {
    return {
      fbOk: true,
      notAppealable: false,
      fbErr: null
    };
  }
  const _0x5b0547 = _ap_getErrors(_0x34b3d1);
  const _0x715c41 = _0x5b0547.join("; ") || _0x5ce68a.map(_0xe4f6c1 => _0xe4f6c1?.data?.support_inbox_item_action_execute || "").filter(Boolean).join("; ") || "";
  const _0x53b577 = _0x715c41.toLowerCase();
  const _0x2ec419 = _0x53b577.includes("not available") || _0x53b577.includes("cannot") || _0x53b577.includes("action_not") || _0x53b577.includes("already") || _0x53b577.includes("no longer") || _0x53b577.includes("not supported");
  const _0x5c03f0 = {
    fbOk: false,
    notAppealable: _0x2ec419,
    fbErr: _0x715c41 || "FB từ chối (không rõ lý do)"
  };
  return _0x5c03f0;
}
async function _hl_autoRepThuBG(_0x2bd9da) {
  const _0x44b915 = _0x767adf => broadcast({
    type: "APPEAL_LOG",
    tabId: _0x2bd9da,
    text: _0x767adf
  });
  let _0x3867c6 = _0x2bd9da;
  try {
    const _0x3c8ef3 = await chrome.tabs.get(_0x2bd9da);
    if (!/facebook\.com/i.test(_0x3c8ef3.url || "")) {
      const _0x49a092 = await _ap_findFbTab();
      if (!_0x49a092) {
        throw new Error("Không tìm thấy tab Facebook. Hãy mở facebook.com trước.");
      }
      _0x3867c6 = _0x49a092.id;
    }
  } catch (_0x3840ad) {
    if (String(_0x3840ad?.message || _0x3840ad).includes("No tab")) {
      const _0x4e86fc = await _ap_findFbTab();
      if (!_0x4e86fc) {
        throw new Error("Không tìm thấy tab Facebook nào.");
      }
      _0x3867c6 = _0x4e86fc.id;
    }
  }
  _0x44b915("🔑 Bước 1/4: Đang lấy auth + quét Support Inbox từ trang Facebook...");
  let _0x4cd8ea;
  try {
    _0x4cd8ea = await _ap_scanFromPage(_0x3867c6);
  } catch (_0x352726) {
    throw new Error("Lấy auth / quét inbox thất bại: " + (_0x352726?.message || _0x352726));
  }
  if (!_0x4cd8ea?.auth?.user || !_0x4cd8ea?.auth?.fbDtsg) {
    throw new Error("Không lấy được auth. Đảm bảo tab Facebook đang mở và đã đăng nhập.");
  }
  const {
    auth: _0x31d65a,
    itemIds: _0x2e494a,
    pages: _0x5193c1,
    debugSample: _0x4f295c
  } = _0x4cd8ea;
  _0x44b915("✅ Auth OK — user: " + _0x31d65a.user + " | lsd: " + (_0x31d65a.lsd ? _0x31d65a.lsd.slice(0, 8) + "…" : "(không có)"));
  _0x44b915("📄 Bước 2/4: Quét xong — " + _0x2e494a.length + " item(s) trên " + _0x5193c1 + " trang (nguồn: " + _0x4cd8ea.sourceUrl + ")");
  if (!_0x2e494a.length) {
    _0x44b915("❌ Không tìm thấy item nào trong Support Inbox.");
    _0x44b915("🔍 Debug 1200 ký tự đầu response:");
    _0x44b915(_0x4f295c || "(trống)");
    const _0x14ebb0 = {
      found: 0,
      pages: _0x5193c1,
      fb_dtsg_found: true,
      lsd_found: !!_0x31d65a.lsd,
      userId_found: true,
      debugSample: _0x4f295c,
      results: []
    };
    return _0x14ebb0;
  }
  _0x44b915("✅ Bước 3/4: Tìm thấy " + _0x2e494a.length + " item(s). Bắt đầu appeal...");
  const _0x3cd2e6 = [];
  for (let _0x2e1ff4 = 0; _0x2e1ff4 < _0x2e494a.length; _0x2e1ff4++) {
    const _0x2d10e8 = _0x2e494a[_0x2e1ff4];
    _0x44b915("  ⚔️ (" + (_0x2e1ff4 + 1) + "/" + _0x2e494a.length + ") Đang appeal item " + _0x2d10e8 + "...");
    try {
      const _0x190fc3 = await _ap_appealOneFromPage(_0x3867c6, _0x31d65a, _0x2d10e8);
      if (!_0x190fc3) {
        throw new Error("Không nhận được kết quả từ page");
      }
      const _0xa186a0 = _0x190fc3.text || "";
      const _0x2e0e0e = _ap_getErrors(_0xa186a0);
      if (_0x2e0e0e.length) {
        const _0x364d9b = _0x2e0e0e.join("; ");
        const _0x889fc = _0x364d9b.toLowerCase();
        const _0x44b039 = _0x889fc.includes("not available") || _0x889fc.includes("cannot") || _0x889fc.includes("action_not") || _0x889fc.includes("already") || _0x889fc.includes("no longer") || _0x889fc.includes("not supported");
        if (_0x44b039) {
          _0x44b915("    ⛔ ID " + _0x2d10e8 + " — Không có nút kháng: " + _0x364d9b);
        } else {
          _0x44b915("    ⚠️ ID " + _0x2d10e8 + " — FB từ chối: " + _0x364d9b);
        }
        const _0x555b81 = {
          id: _0x2d10e8,
          ok: true,
          fbOk: false,
          notAppealable: _0x44b039,
          fbErr: _0x364d9b
        };
        _0x3cd2e6.push(_0x555b81);
      } else {
        const _0x58cb0b = _ap_parseJsonObjs(_0xa186a0).some(_0x420559 => {
          const _0x6ec04d = _0x420559?.data?.support_inbox_item_action_execute;
          return _0x6ec04d === "ACTION_SUCCESS" || _0x6ec04d === "ACTION_SUCCESS_NEEDS_REFETCH";
        });
        if (_0x58cb0b) {
          _0x44b915("    ✅ ID " + _0x2d10e8 + " — Kháng cáo thành công");
        } else {
          _0x44b915("    ⚠️ ID " + _0x2d10e8 + " — Không rõ kết quả (HTTP " + _0x190fc3.httpStatus + ")");
        }
        const _0x125feb = {
          id: _0x2d10e8,
          ok: true,
          fbOk: _0x58cb0b,
          notAppealable: false,
          fbErr: _0x58cb0b ? null : "Không rõ kết quả"
        };
        _0x3cd2e6.push(_0x125feb);
      }
    } catch (_0x1c9544) {
      _0x44b915("    ❌ ID " + _0x2d10e8 + " — Lỗi: " + (_0x1c9544?.message || _0x1c9544));
      _0x3cd2e6.push({
        id: _0x2d10e8,
        ok: false,
        fbOk: false,
        notAppealable: false,
        fbErr: null,
        error: String(_0x1c9544?.message || _0x1c9544)
      });
    }
    await sleep(400);
  }
  _0x44b915("🎉 Bước 4/4: Hoàn tất!");
  const _0x51dae4 = {
    found: _0x2e494a.length,
    pages: _0x5193c1,
    fb_dtsg_found: true,
    userId_found: true,
    lsd_found: !!_0x31d65a.lsd,
    results: _0x3cd2e6
  };
  return _0x51dae4;
}
async function _hl_autoRepThu() {
  return {};
}
async function _hl_autoRepThu_OLD() {
  let _0x1e0c1c = "";
  let _0x4d658f = "";
  let _0x598a17 = "";
  let _0x4993f6 = "";
  try {
    const _0x1888de = require("DTSGInitialData");
    if (_0x1888de?.token) {
      _0x1e0c1c = _0x1888de.token;
    }
  } catch {}
  if (!_0x1e0c1c) {
    _0x1e0c1c = document.querySelector("input[name=\"fb_dtsg\"]")?.value || "";
  }
  if (!_0x1e0c1c) {
    const _0x1c7b94 = document.documentElement.innerHTML;
    const _0x495e66 = _0x1c7b94.match(/"DTSGInitialData"[\s\S]*?"token"\s*:\s*"([^"]+)"/) || _0x1c7b94.match(/"token"\s*:\s*"([^"]+)","async_get_token"/);
    if (_0x495e66) {
      _0x1e0c1c = _0x495e66[1].replace(/\\u003D/g, "=").replace(/\\\//g, "/");
    }
  }
  if (!_0x1e0c1c) {
    return {
      error: "Không tìm thấy fb_dtsg. Hãy đảm bảo tab đang mở Facebook và đã đăng nhập.",
      found: 0
    };
  }
  _0x4d658f = document.querySelector("input[name=\"lsd\"]")?.value || "";
  if (!_0x4d658f) {
    const _0x55beb4 = document.documentElement.innerHTML;
    const _0x371444 = _0x55beb4.match(/"LSD"[\s\S]*?"token"\s*:\s*"([^"]+)"/) || _0x55beb4.match(/\["LSD",\[\],\{"token"\s*:\s*"([^"]+)"/);
    if (_0x371444) {
      _0x4d658f = _0x371444[1];
    }
  }
  try {
    const _0x4e9338 = require("CurrentUserInitialData");
    if (_0x4e9338?.USER_ID) {
      _0x598a17 = _0x4e9338.USER_ID;
    }
  } catch {}
  if (!_0x598a17) {
    _0x598a17 = window.__USER_ID__ || "";
  }
  if (!_0x598a17) {
    const _0x5cf26f = document.cookie.match(/(?:^|; )c_user=([^;]*)/);
    if (_0x5cf26f) {
      _0x598a17 = decodeURIComponent(_0x5cf26f[1]);
    }
  }
  if (_0x1e0c1c) {
    let _0x2e0197 = 0;
    for (const _0x139801 of _0x1e0c1c) {
      _0x2e0197 += _0x139801.charCodeAt(0);
    }
    _0x4993f6 = "2" + _0x2e0197;
  }
  async function _0x3a44e4(_0x5d7f48, _0x1e5a79, _0x5e1328, _0x5cc680) {
    const _0xff92fe = new URLSearchParams();
    _0xff92fe.set("av", _0x598a17);
    _0xff92fe.set("__user", _0x598a17);
    _0xff92fe.set("__a", "1");
    _0xff92fe.set("__req", "1");
    _0xff92fe.set("__ccg", "EXCELLENT");
    _0xff92fe.set("__comet_req", "15");
    _0xff92fe.set("dpr", "1");
    _0xff92fe.set("fb_dtsg", _0x1e0c1c);
    _0xff92fe.set("jazoest", _0x4993f6);
    if (_0x4d658f) {
      _0xff92fe.set("lsd", _0x4d658f);
    }
    _0xff92fe.set("__spin_b", "trunk");
    _0xff92fe.set("__spin_t", String(Math.floor(Date.now() / 1000)));
    _0xff92fe.set("fb_api_caller_class", "RelayModern");
    _0xff92fe.set("fb_api_req_friendly_name", _0x5d7f48);
    _0xff92fe.set("variables", JSON.stringify(_0x5e1328));
    _0xff92fe.set("doc_id", _0x1e5a79);
    const _0x4ac2a3 = new AbortController();
    const _0x5373c0 = setTimeout(() => _0x4ac2a3.abort(), 10000);
    try {
      const _0x3c666c = await fetch("https://www.facebook.com/api/graphql/", {
        method: "POST",
        credentials: "include",
        referrer: _0x5cc680 || "https://www.facebook.com/",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          accept: "*/*",
          "accept-language": "vi-VN,vi;q=0.9",
          "x-fb-friendly-name": _0x5d7f48,
          ...(_0x4d658f ? {
            "x-fb-lsd": _0x4d658f
          } : {})
        },
        body: _0xff92fe.toString(),
        signal: _0x4ac2a3.signal
      });
      return await _0x3c666c.text();
    } finally {
      clearTimeout(_0x5373c0);
    }
  }
  function _0x291472(_0xeb4316) {
    const _0x13fa78 = [];
    const _0x521eff = String(_0xeb4316 || "").replace(/^for\s*\(;;\);\s*/, "");
    try {
      _0x13fa78.push(JSON.parse(_0x521eff));
    } catch {}
    for (const _0x5694ec of _0x521eff.split(/\r?\n/)) {
      const _0x320e94 = _0x5694ec.trim();
      if (_0x320e94 && (_0x320e94[0] === "{" || _0x320e94[0] === "[")) {
        try {
          _0x13fa78.push(JSON.parse(_0x320e94));
        } catch {}
      }
    }
    return _0x13fa78;
  }
  function _0x56e251(_0x6b5a00) {
    for (const _0x2aedc1 of _0x291472(_0x6b5a00)) {
      const _0x44394c = _0x2aedc1?.data?.node?.sinbox_items_list_connection?.page_info;
      if (_0x44394c?.end_cursor && _0x44394c?.has_next_page !== false) {
        return _0x44394c.end_cursor;
      }
    }
    return "";
  }
  function _0x478b72(_0x52f1ba, _0x167de8, _0x2f4046) {
    if (Array.isArray(_0x52f1ba)) {
      _0x52f1ba.forEach(_0x14b7af => _0x478b72(_0x14b7af, _0x167de8, _0x2f4046));
      return;
    }
    if (!_0x52f1ba || typeof _0x52f1ba !== "object") {
      return;
    }
    const _0x3dc945 = _0x52f1ba.support_inbox_item_id;
    if (_0x3dc945 && !_0x167de8.has(String(_0x3dc945))) {
      _0x167de8.add(String(_0x3dc945));
      _0x2f4046.push(String(_0x3dc945));
    }
    for (const _0x12c516 of Object.values(_0x52f1ba)) {
      _0x478b72(_0x12c516, _0x167de8, _0x2f4046);
    }
  }
  function _0xf38d0c(_0x2747b9) {
    return _0x291472(_0x2747b9).some(_0x5e7ef3 => {
      const _0x9124eb = _0x5e7ef3?.data?.support_inbox_item_action_execute;
      return _0x9124eb === "ACTION_SUCCESS" || _0x9124eb === "ACTION_SUCCESS_NEEDS_REFETCH";
    });
  }
  function _0x58b4e4(_0xbc17f7) {
    const _0x5be6d9 = _0x291472(_0xbc17f7);
    if (_0x5be6d9.some(_0x4749d8 => {
      const _0x113a5c = _0x4749d8?.data?.support_inbox_item_action_execute;
      return _0x113a5c === "ACTION_SUCCESS" || _0x113a5c === "ACTION_SUCCESS_NEEDS_REFETCH";
    })) {
      return {
        fbOk: true,
        notAppealable: false,
        fbErr: null
      };
    }
    const _0x4cfa9b = _0x5be6d9.flatMap(_0x251282 => _0x251282?.errors || []).map(_0x393d1e => _0x393d1e?.message || "").filter(Boolean).join("; ") || _0x5be6d9.map(_0x15356c => _0x15356c?.data?.support_inbox_item_action_execute || "").filter(Boolean).join("; ") || "";
    const _0x5eb81d = _0x4cfa9b.toLowerCase();
    const _0x2183ff = _0x5eb81d.includes("not available") || _0x5eb81d.includes("cannot") || _0x5eb81d.includes("action_not") || _0x5eb81d.includes("already") || _0x5eb81d.includes("no longer") || _0x5eb81d.includes("not supported");
    return {
      fbOk: false,
      notAppealable: _0x2183ff,
      fbErr: _0x4cfa9b || "FB từ chối (không rõ lý do)"
    };
  }
  const _0x14396d = "26923919743880772";
  const _0x18871d = "CometIXSupportInboxItemsListScreenQuery";
  const _0x4e1a7c = "c3VwcG9ydF9pbmJveF9pdGVtc19saXN0X3ZpZXdfbW9kZWw6eyJ0YWJfdHlwZSI6IlJFUE9SVFMiLCJzZXJpYWxpemVkX3N0YXRlIjoiIn0=";
  const _0x52c4fd = [];
  const _0x2ae5df = new Set();
  let _0x171340 = "";
  let _0x43f94e = 1;
  let _0x193c91 = "";
  let _0x3699f8 = 0;
  while (true) {
    let _0x568b80;
    try {
      _0x568b80 = await _0x3a44e4(_0x18871d, _0x14396d, {
        after: _0x171340 || null,
        first: 6,
        scale: 1,
        id: _0x4e1a7c
      }, "https://www.facebook.com/support/");
    } catch (_0x35957c) {
      break;
    }
    if (_0x43f94e === 1) {
      _0x193c91 = String(_0x568b80 || "").slice(0, 800);
    }
    const _0x5db42c = _0x52c4fd.length;
    for (const _0x52b3a1 of _0x291472(_0x568b80)) {
      const _0xc6a67e = _0x52b3a1?.data?.node?.sinbox_items_list_connection?.edges;
      if (Array.isArray(_0xc6a67e)) {
        for (const _0x81c4e7 of _0xc6a67e) {
          const _0x5890a3 = _0x81c4e7?.node?.support_inbox_item_id;
          if (_0x5890a3 && !_0x2ae5df.has(String(_0x5890a3))) {
            _0x2ae5df.add(String(_0x5890a3));
            _0x52c4fd.push(String(_0x5890a3));
          }
        }
      }
    }
    if (_0x52c4fd.length === _0x5db42c) {
      for (const _0x23c183 of _0x291472(_0x568b80)) {
        _0x478b72(_0x23c183, _0x2ae5df, _0x52c4fd);
      }
    }
    const _0x49be6e = _0x52c4fd.length - _0x5db42c;
    if (_0x49be6e === 0) {
      _0x3699f8++;
      if (_0x3699f8 >= 2) {
        break;
      }
    } else {
      _0x3699f8 = 0;
    }
    _0x171340 = _0x56e251(_0x568b80);
    if (!_0x171340 || _0x43f94e >= 10) {
      break;
    }
    _0x43f94e++;
    await new Promise(_0x1a7db0 => setTimeout(_0x1a7db0, 300));
  }
  if (!_0x52c4fd.length) {
    const _0x2d2e23 = {
      error: "Không tìm thấy item nào.",
      found: 0,
      pages: _0x43f94e,
      fb_dtsg_found: !!_0x1e0c1c,
      userId_found: !!_0x598a17,
      lsd_found: !!_0x4d658f,
      debugSample: _0x193c91
    };
    return _0x2d2e23;
  }
  const _0x5878ea = "24199358732986612";
  const _0x3e2d35 = "useIXSupportInboxItemActionMutation";
  const _0x4388ee = [];
  for (const _0x1637ee of _0x52c4fd) {
    try {
      const _0x20708b = {
        support_inbox_item_action_name: "APPEAL_REPORT_DECISION",
        support_inbox_item_id: _0x1637ee
      };
      const _0xc18033 = await _0x3a44e4(_0x3e2d35, _0x5878ea, _0x20708b, "https://www.facebook.com/support/?item_id=" + _0x1637ee);
      const {
        fbOk: _0x1632a0,
        notAppealable: _0x449682,
        fbErr: _0x196a76
      } = _0x58b4e4(_0xc18033);
      const _0x252d1b = {
        id: _0x1637ee,
        ok: true,
        fbOk: _0x1632a0,
        notAppealable: _0x449682,
        fbErr: _0x196a76
      };
      _0x4388ee.push(_0x252d1b);
    } catch (_0x1a58dc) {
      _0x4388ee.push({
        id: _0x1637ee,
        ok: false,
        fbOk: false,
        notAppealable: false,
        fbErr: null,
        error: String(_0x1a58dc?.message || _0x1a58dc)
      });
    }
    await new Promise(_0x2bb070 => setTimeout(_0x2bb070, 350));
  }
  const _0x4b19d0 = {
    found: _0x52c4fd.length,
    pages: _0x43f94e,
    fb_dtsg_found: !!_0x1e0c1c,
    userId_found: !!_0x598a17,
    lsd_found: !!_0x4d658f,
    results: _0x4388ee
  };
  return _0x4b19d0;
}
async function _ap_findFbTabForAppeal(_0x48b15c) {
  try {
    const _0x22ee84 = await chrome.tabs.get(_0x48b15c);
    if (/facebook\.com/i.test(_0x22ee84.url || "")) {
      return _0x48b15c;
    }
  } catch {}
  const _0x37f263 = await chrome.tabs.query({
    url: ["*://*.facebook.com/*"]
  });
  if (!_0x37f263.length) {
    return null;
  }
  _0x37f263.sort((_0x50094e, _0x41555f) => (_0x41555f.lastAccessed || 0) - (_0x50094e.lastAccessed || 0));
  return _0x37f263[0].id;
}
chrome.runtime.onMessage.addListener((_0x27b648, _0x12594f, _0x4bc48a) => {
  if (_0x27b648.type === "AUTO_APPEAL") {
    const {
      tabId: _0x523d8
    } = _0x27b648;
    if (!_0x523d8) {
      _0x4bc48a({
        ok: false,
        error: "Thiếu tabId"
      });
      return true;
    }
    (async () => {
      try {
        const _0x4997ce = await _ap_findFbTabForAppeal(_0x523d8);
        if (!_0x4997ce) {
          _0x4bc48a({
            ok: false,
            error: "Không tìm thấy tab Facebook nào. Hãy mở facebook.com trước."
          });
          return;
        }
        const _0x1ecae2 = {
          tabId: _0x4997ce
        };
        const _0xc5fbcb = {
          target: _0x1ecae2,
          files: ["content.js"]
        };
        await chrome.scripting.executeScript(_0xc5fbcb).catch(() => {});
        chrome.tabs.sendMessage(_0x4997ce, {
          type: "AUTO_APPEAL"
        }, _0xea2a42 => {
          if (chrome.runtime.lastError) {
            const _0x43aed9 = {
              ok: false,
              error: chrome.runtime.lastError.message || "Content script không phản hồi. Hãy tải lại trang Facebook."
            };
            _0x4bc48a(_0x43aed9);
            return;
          }
          if (!_0xea2a42) {
            _0x4bc48a({
              ok: false,
              error: "Không nhận được phản hồi từ content script."
            });
            return;
          }
          const _0xeca9c0 = {
            ok: true,
            ..._0xea2a42
          };
          _0x4bc48a(_0xeca9c0);
        });
      } catch (_0x22f87e) {
        _0x4bc48a({
          ok: false,
          error: String(_0x22f87e?.message || _0x22f87e)
        });
      }
    })();
    return true;
  }
});
async function _hl_runAppeal_OLD(_0x142992) {
  let _0x1ac325 = "";
  let _0x465f78 = "";
  let _0x592c0f = "";
  let _0x5db5c1 = "";
  try {
    const _0x5bd730 = require("DTSGInitialData");
    if (_0x5bd730?.token) {
      _0x1ac325 = _0x5bd730.token;
    }
  } catch {}
  if (!_0x1ac325) {
    _0x1ac325 = document.querySelector("input[name=\"fb_dtsg\"]")?.value || "";
  }
  if (!_0x1ac325) {
    const _0x88f8bc = document.documentElement.innerHTML;
    const _0x1019a3 = _0x88f8bc.match(/"DTSGInitialData"[\s\S]*?"token"\s*:\s*"([^"]+)"/) || _0x88f8bc.match(/"token"\s*:\s*"([^"]+)","async_get_token"/);
    if (_0x1019a3) {
      _0x1ac325 = _0x1019a3[1].replace(/\\u003D/g, "=").replace(/\\\//g, "/");
    }
  }
  _0x465f78 = document.querySelector("input[name=\"lsd\"]")?.value || "";
  if (!_0x465f78) {
    const _0x231ad9 = document.documentElement.innerHTML;
    const _0x2541c7 = _0x231ad9.match(/"LSD"[\s\S]*?"token"\s*:\s*"([^"]+)"/) || _0x231ad9.match(/\["LSD",\[\],\{"token"\s*:\s*"([^"]+)"/);
    if (_0x2541c7) {
      _0x465f78 = _0x2541c7[1];
    }
  }
  try {
    const _0x2974ca = require("CurrentUserInitialData");
    if (_0x2974ca?.USER_ID) {
      _0x592c0f = _0x2974ca.USER_ID;
    }
  } catch {}
  if (!_0x592c0f) {
    _0x592c0f = window.__USER_ID__ || "";
  }
  if (!_0x592c0f) {
    const _0x3f2790 = document.cookie.match(/(?:^|; )c_user=([^;]*)/);
    if (_0x3f2790) {
      _0x592c0f = decodeURIComponent(_0x3f2790[1]);
    }
  }
  if (_0x1ac325) {
    let _0x167dac = 0;
    for (const _0x315784 of _0x1ac325) {
      _0x167dac += _0x315784.charCodeAt(0);
    }
    _0x5db5c1 = "2" + _0x167dac;
  }
  function _0x348a46(_0x5a9a72) {
    try {
      const _0x46705b = String(_0x5a9a72 || "").replace(/^for\s*\(;;\);\s*/, "");
      const _0x1ec412 = [];
      try {
        _0x1ec412.push(JSON.parse(_0x46705b));
      } catch {}
      for (const _0x391ced of _0x46705b.split(/\r?\n/)) {
        const _0x2b0ba3 = _0x391ced.trim();
        if (_0x2b0ba3 && _0x2b0ba3[0] === "{") {
          try {
            _0x1ec412.push(JSON.parse(_0x2b0ba3));
          } catch {}
        }
      }
      return _0x1ec412.some(_0x48283a => {
        const _0x1c8fbf = _0x48283a?.data?.support_inbox_item_action_execute;
        return _0x1c8fbf === "ACTION_SUCCESS" || _0x1c8fbf === "ACTION_SUCCESS_NEEDS_REFETCH";
      });
    } catch {
      return false;
    }
  }
  const _0x2816f3 = "24199358732986612";
  const _0x15173c = "useIXSupportInboxItemActionMutation";
  const _0x33c8f3 = [];
  for (const _0x2859cf of _0x142992) {
    try {
      const _0x5821c3 = new URLSearchParams();
      _0x5821c3.set("av", _0x592c0f);
      _0x5821c3.set("__user", _0x592c0f);
      _0x5821c3.set("__a", "1");
      _0x5821c3.set("__req", "1");
      _0x5821c3.set("__ccg", "EXCELLENT");
      _0x5821c3.set("__comet_req", "15");
      _0x5821c3.set("dpr", "1");
      _0x5821c3.set("fb_dtsg", _0x1ac325);
      _0x5821c3.set("jazoest", _0x5db5c1);
      if (_0x465f78) {
        _0x5821c3.set("lsd", _0x465f78);
      }
      _0x5821c3.set("__spin_b", "trunk");
      _0x5821c3.set("__spin_t", String(Math.floor(Date.now() / 1000)));
      _0x5821c3.set("fb_api_caller_class", "RelayModern");
      _0x5821c3.set("fb_api_req_friendly_name", _0x15173c);
      const _0x1bc7ae = {
        support_inbox_item_action_name: "APPEAL_REPORT_DECISION",
        support_inbox_item_id: _0x2859cf
      };
      _0x5821c3.set("variables", JSON.stringify(_0x1bc7ae));
      _0x5821c3.set("doc_id", _0x2816f3);
      const _0x3fffd7 = new AbortController();
      const _0x2a6c55 = setTimeout(() => _0x3fffd7.abort(), 10000);
      let _0x177788;
      try {
        const _0x457870 = {
          "content-type": "application/x-www-form-urlencoded",
          accept: "*/*",
          "accept-language": "vi-VN,vi;q=0.9",
          "x-fb-friendly-name": _0x15173c,
          ...(_0x465f78 ? {
            "x-fb-lsd": _0x465f78
          } : {})
        };
        _0x177788 = await fetch("https://www.facebook.com/api/graphql/", {
          method: "POST",
          credentials: "include",
          referrer: "https://www.facebook.com/support/?item_id=" + _0x2859cf,
          headers: _0x457870,
          body: _0x5821c3.toString(),
          signal: _0x3fffd7.signal
        });
      } finally {
        clearTimeout(_0x2a6c55);
      }
      const _0x5d232a = await _0x177788.text();
      let _0x4fc06d;
      try {
        _0x4fc06d = JSON.parse(_0x5d232a);
      } catch {
        _0x4fc06d = _0x5d232a;
      }
      const _0x2f5d0f = _0x348a46(_0x5d232a);
      const _0x1ad3c8 = _0x2f5d0f ? null : (_0x4fc06d?.errors || [])[0]?.message || _0x4fc06d?.error_msg || "FB từ chối";
      const _0x470a3f = {
        id: _0x2859cf,
        ok: _0x177788.ok,
        status: _0x177788.status,
        fbOk: _0x2f5d0f,
        fbErr: _0x1ad3c8,
        data: _0x4fc06d
      };
      _0x33c8f3.push(_0x470a3f);
    } catch (_0x50151e) {
      _0x33c8f3.push({
        id: _0x2859cf,
        ok: false,
        fbOk: false,
        fbErr: null,
        error: String(_0x50151e?.message || _0x50151e)
      });
    }
    await new Promise(_0x10930e => setTimeout(_0x10930e, 350));
  }
  const _0x2972dd = {
    fb_dtsg_found: !!_0x1ac325,
    userId_found: !!_0x592c0f,
    lsd_found: !!_0x465f78,
    results: _0x33c8f3
  };
  return _0x2972dd;
}
chrome.runtime.onMessage.addListener((_0x2dff9e, _0x24a4d2, _0x12f2b1) => {
  if (_0x2dff9e.type === "APPEAL") {
    const {
      tabId: _0x84d1b7,
      itemIds: _0x52519c
    } = _0x2dff9e;
    if (!_0x84d1b7 || !_0x52519c?.length) {
      _0x12f2b1({
        ok: false,
        error: "Thiếu tabId hoặc itemIds"
      });
      return true;
    }
    (async () => {
      try {
        const _0x1e21e5 = await _ap_findFbTabForAppeal(_0x84d1b7);
        if (!_0x1e21e5) {
          _0x12f2b1({
            ok: false,
            error: "Không tìm thấy tab Facebook. Hãy mở facebook.com trước."
          });
          return;
        }
        const _0x1c234c = {
          tabId: _0x1e21e5
        };
        const _0x18a6b9 = {
          target: _0x1c234c,
          files: ["content.js"]
        };
        await chrome.scripting.executeScript(_0x18a6b9).catch(() => {});
        const _0x4698a0 = {
          type: "APPEAL",
          itemIds: _0x52519c
        };
        chrome.tabs.sendMessage(_0x1e21e5, _0x4698a0, _0x3aad4c => {
          if (chrome.runtime.lastError) {
            const _0x232aee = {
              ok: false,
              error: chrome.runtime.lastError.message || "Content script không phản hồi."
            };
            _0x12f2b1(_0x232aee);
            return;
          }
          if (!_0x3aad4c) {
            _0x12f2b1({
              ok: false,
              error: "Không nhận được phản hồi từ content script."
            });
            return;
          }
          const _0x4fa43f = {
            ok: true,
            ..._0x3aad4c
          };
          _0x12f2b1(_0x4fa43f);
        });
      } catch (_0x4f1d8e) {
        _0x12f2b1({
          ok: false,
          error: String(_0x4f1d8e?.message || _0x4f1d8e)
        });
      }
    })();
    return true;
  }
});
chrome.tabs.onRemoved.addListener(_0x2fa9ee => {
  if (tabStates.has(_0x2fa9ee) && getTS(_0x2fa9ee).isRunning) {
    stopTab(_0x2fa9ee, "⚠️ Tab " + _0x2fa9ee + " đóng. Dừng.");
    tabStates.delete(_0x2fa9ee);
  }
});
chrome.tabs.onUpdated.addListener((_0x25fbb7, _0x77d97d) => {
  if (tabStates.has(_0x25fbb7) && getTS(_0x25fbb7).isRunning && _0x77d97d.status === "complete") {
    chrome.tabs.update(_0x25fbb7, {
      autoDiscardable: false
    }).catch(() => {});
    injectAndStart(_0x25fbb7, false).catch(() => {});
  }
});
chrome.alarms.onAlarm.addListener(_0x3406c7 => {
  if (_0x3406c7.name === ALARM) {
    heartbeat("heartbeat");
  }
  if (_0x3406c7.name === "SC_KEEP_ALIVE" && _scRunning) {
    try {
      chrome.power.requestKeepAwake("system");
    } catch {}
  }
});

