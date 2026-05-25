(() => {
  if (window.__AUTO_REPORT_LOADED) {
    return;
  }
  window.__AUTO_REPORT_LOADED = !0;
  const _0x38dca4 = 1000;
  const _0x1899dc = {
    myTabId: null,
    isRunning: !1,
    startLock: !1,
    config: null,
    targetUrl: "",
    reloadEvery: 10,
    round: 0,
    success: 0,
    failed: 0,
    token: null,
    progress: {
      round: 0,
      current: 0,
      total: 0,
      percent: 0,
      label: ""
    }
  };
  let _0x3d4765 = _0x1899dc;
  const _0x4474c6 = () => document.visibilityState !== "visible";
  const _0x4360c6 = _0x48c2cf => _0x4474c6() ? Math.max(Math.floor(_0x48c2cf * 2.5), 800) : _0x48c2cf;
  const _0x1bfd09 = _0x3ac744 => new Promise(_0x3739f3 => setTimeout(_0x3739f3, _0x4360c6(_0x3ac744)));
  const _0x30d1d5 = _0x420ff4 => !!_0x420ff4 && (typeof _0x420ff4 == "string" ? _0x420ff4 === "REAL_ESC" : _0x420ff4.type === "REAL_ESC");
  const _0x5b6467 = _0x4c9927 => {
    try {
      if (!chrome.runtime?.id) {
        return;
      }
      chrome.runtime.sendMessage({
        type: "LOG",
        text: String(_0x4c9927)
      }).catch(() => {});
    } catch {}
  };
  async function _0x247d44(_0x44b987) {
    if (_0x30d1d5(_0x44b987)) {
      for (let _0x1a5a2e = 0; _0x1a5a2e < 3; _0x1a5a2e++) {
        try {
          const _0x270db9 = {
            type: "REAL_ESC",
            attempt: _0x1a5a2e + 1
          };
          const _0x5b0c59 = await chrome.runtime.sendMessage(_0x270db9);
          if (_0x5b0c59?.ok) {
            window.postMessage({
              type: "REAL_ESC_ACK",
              ok: true,
              attempt: _0x1a5a2e + 1
            }, "*");
            return;
          }
          _0x5b6467("REAL_ESC fail lần " + (_0x1a5a2e + 1) + ": " + (_0x5b0c59?.reason || "unknown"));
        } catch (_0x421cea) {
          _0x5b6467("REAL_ESC lỗi lần " + (_0x1a5a2e + 1) + ": " + String(_0x421cea?.message || _0x421cea || "unknown"));
        }
        if (_0x1a5a2e < 2) {
          await _0x1bfd09(120);
        }
      }
      const _0x2998c5 = {
        type: "REAL_ESC_ACK",
        ok: !1
      };
      window.postMessage(_0x2998c5, "*");
    } else {
      window.postMessage(_0x44b987, "*");
    }
  }
  window.addEventListener("message", _0x50bc99 => {
    const _0x533584 = {
      type: "REAL_ESC_PONG",
      ok: !0
    };
    if (!_0x50bc99.source || _0x50bc99.source === window) {
      if (_0x50bc99.data?.type !== "REAL_ESC_PING") {
        if (_0x30d1d5(_0x50bc99.data)) {
          _0x247d44(_0x50bc99.data);
        }
      } else {
        window.postMessage(_0x533584, "*");
      }
    }
  });
  const _0x309426 = _0x2b25c9 => _0x2b25c9 ? document.querySelector("div[aria-label=\"" + _0x2b25c9 + "\"][data-mcomponent=\"MInputBox\"]") || document.querySelector("div[aria-label=\"" + _0x2b25c9 + "\"][data-type=\"nativeInput\"]") : null;
  const _0x59318b = (_0x36035a, _0x5596bb) => {
    const _0x5499d6 = _0x309426(_0x36035a);
    if (!_0x5499d6) {
      return !1;
    }
    _0x5499d6.setAttribute("data-init-markup-text", String(_0x5596bb));
    try {
      const _0x568bc2 = {
        bubbles: !0
      };
      _0x5499d6.dispatchEvent(new Event("input", _0x568bc2));
      _0x5499d6.dispatchEvent(new Event("change", {
        bubbles: !0
      }));
    } catch {}
    return !0;
  };
  async function _0x593f27(_0x3905fa, _0x5f5058) {
    if (!_0x3905fa && !_0x5f5058) {
      return !1;
    }
    const _0x65046f = _0x309426(_0x5f5058);
    try {
      const _0x3e6341 = _0x3905fa || _0x65046f;
      if (!_0x3e6341) {
        return !1;
      }
      _0x3e6341.scrollIntoView({
        block: "center"
      });
      _0x3e6341.focus?.();
      if (typeof _0x3e6341.click == "function") {
        _0x3e6341.click();
      }
      await _0x1bfd09(120);
      let _0x8bfb45 = document.activeElement;
      let _0x47f2b0 = _0x8bfb45 === _0x3905fa || _0x8bfb45 === _0x65046f || !!_0x65046f && _0x65046f.contains(_0x8bfb45) || !!_0x3905fa && _0x3905fa.contains && _0x3905fa.contains(_0x8bfb45);
      return !!_0x47f2b0 || (_0x65046f && (_0x65046f.focus?.(), typeof _0x65046f.click == "function" && _0x65046f.click(), await _0x1bfd09(120), _0x8bfb45 = document.activeElement, _0x47f2b0 = _0x8bfb45 === _0x65046f || _0x65046f.contains(_0x8bfb45) || _0x8bfb45 === _0x3905fa), _0x47f2b0);
    } catch {
      return !1;
    }
  }
  const _0x2f3e29 = _0x6290ee => !!_0x6290ee && (_0x6290ee instanceof HTMLInputElement || _0x6290ee instanceof HTMLTextAreaElement || _0x6290ee.isContentEditable || _0x6290ee.getAttribute("role") === "textbox");
  const _0x5455d4 = _0x12ed3e => _0x12ed3e ? _0x12ed3e instanceof HTMLInputElement || _0x12ed3e instanceof HTMLTextAreaElement ? String(_0x12ed3e.value || "") : String((_0x12ed3e.textContent || "").trim()) : "";
  const _0x494460 = (_0x936f18, _0x1c503e) => {
    if (_0x936f18 instanceof HTMLInputElement) {
      const _0x3872ef = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      if (_0x3872ef) {
        _0x3872ef.call(_0x936f18, _0x1c503e);
      } else {
        _0x936f18.value = _0x1c503e;
      }
      return;
    }
    if (_0x936f18 instanceof HTMLTextAreaElement) {
      const _0x480bf7 = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
      if (_0x480bf7) {
        _0x480bf7.call(_0x936f18, _0x1c503e);
      } else {
        _0x936f18.value = _0x1c503e;
      }
    }
  };
  const _0x431033 = (_0x2e7840, _0x3cde17 = null) => {
    try {
      const _0x27bd79 = {
        bubbles: !0,
        composed: !0,
        inputType: "insertText",
        data: _0x3cde17
      };
      _0x2e7840.dispatchEvent(new InputEvent("input", _0x27bd79));
    } catch {
      const _0x30aa3f = {
        bubbles: !0
      };
      _0x2e7840.dispatchEvent(new Event("input", _0x30aa3f));
    }
    const _0x4bf5a = {
      bubbles: !0
    };
    _0x2e7840.dispatchEvent(new Event("change", _0x4bf5a));
  };
  async function _0x227edf(_0x546b32, _0x2c7135) {
    const _0xae647a = _0x546b32 instanceof HTMLInputElement || _0x546b32 instanceof HTMLTextAreaElement;
    const _0x147372 = String(_0x2c7135 ?? "");
    if (!_0xae647a) {
      _0x546b32.textContent = "";
      _0x431033(_0x546b32, "");
      await _0x1bfd09(120);
      try {
        document.execCommand("insertText", !1, _0x147372);
      } catch {}
      if (String((_0x546b32.textContent || "").trim()) !== _0x147372) {
        _0x546b32.textContent = _0x147372;
      }
      _0x431033(_0x546b32, _0x147372);
      await _0x1bfd09(180);
      return _0x5455d4(_0x546b32) === _0x147372;
    }
    _0x494460(_0x546b32, "");
    _0x431033(_0x546b32, "");
    await _0x1bfd09(120);
    _0x494460(_0x546b32, _0x147372);
    _0x431033(_0x546b32, _0x147372);
    await _0x1bfd09(180);
    if (_0x5455d4(_0x546b32) === _0x147372) {
      return !0;
    }
    try {
      _0x546b32.focus();
      _0x546b32.setSelectionRange(0, _0x5455d4(_0x546b32).length);
      _0x546b32.setRangeText(_0x147372, 0, _0x5455d4(_0x546b32).length, "end");
      _0x431033(_0x546b32, _0x147372);
      await _0x1bfd09(180);
      if (_0x5455d4(_0x546b32) === _0x147372) {
        return !0;
      }
    } catch {}
    _0x494460(_0x546b32, "");
    _0x431033(_0x546b32, "");
    await _0x1bfd09(120);
    for (const _0x1fbadc of _0x147372) {
      const _0x474cd7 = _0x5455d4(_0x546b32);
      _0x494460(_0x546b32, _0x474cd7 + _0x1fbadc);
      try {
        const _0x496058 = {
          bubbles: !0,
          key: _0x1fbadc
        };
        _0x546b32.dispatchEvent(new KeyboardEvent("keydown", _0x496058));
      } catch {}
      _0x431033(_0x546b32, _0x1fbadc);
      try {
        const _0x33c870 = {
          bubbles: !0,
          key: _0x1fbadc
        };
        _0x546b32.dispatchEvent(new KeyboardEvent("keyup", _0x33c870));
      } catch {}
      await _0x1bfd09(25);
    }
    await _0x1bfd09(180);
    return _0x5455d4(_0x546b32) === _0x147372;
  }
  const _0x2152e9 = _0x21a723 => {
    if (chrome.runtime?.id) {
      chrome.runtime.sendMessage({
        type: "LOG",
        text: String(_0x21a723)
      }).catch(() => {});
    }
  };
  const _0x5b1506 = () => {
    if (chrome.runtime?.id) {
      const _0x1421db = {
        type: "UPDATE_COUNTERS",
        round: _0x3d4765.round,
        success: _0x3d4765.success,
        failed: _0x3d4765.failed
      };
      chrome.runtime.sendMessage(_0x1421db).catch(() => {});
      try {
        if (_0x3d4765.myTabId) {
          chrome.storage.local.set({
            ["TCCTR_" + _0x3d4765.myTabId]: {
              round: _0x3d4765.round,
              success: _0x3d4765.success,
              failed: _0x3d4765.failed
            }
          });
        }
      } catch (_0xfff0bb) {}
    }
  };
  const _0x110ac7 = _0x25c111 => {
    _0x3d4765.progress = _0x25c111;
    if (chrome.runtime?.id) {
      chrome.runtime.sendMessage({
        type: "UPDATE_PROGRESS",
        ..._0x25c111
      }).catch(() => {});
    }
  };
  const _0x4a25ff = () => {
    if (chrome.runtime?.id) {
      chrome.runtime.sendMessage({
        type: "CONTENT_HEARTBEAT",
        round: _0x3d4765.round,
        success: _0x3d4765.success,
        failed: _0x3d4765.failed,
        visibility: document.visibilityState,
        isRunning: _0x3d4765.isRunning,
        token: _0x3d4765.token,
        tabId: _0x3d4765.myTabId,
        progress: _0x3d4765.progress,
        ts: Date.now()
      }).catch(() => {});
    }
  };
  async function _0x49ac80({
    mfb: _0x524b2d,
    wwwfb: _0x3baf70,
    tiktok: _0x204a97
  }) {
    const _0xd45523 = _0x3d4765.config?.platform || "mfb";
    return async function (_0x1ac0a2) {
      try {
        const _0x567da0 = Object.prototype.hasOwnProperty.call(_0x1ac0a2 || {}, "inputValue");
        let _0x54237e = null;
        if ((_0x1ac0a2.selector || _0x1ac0a2.ariaLabel || _0x1ac0a2.text) && (_0x54237e = await async function ({
          selector: _0x37e977,
          ariaLabel: _0x2057bb,
          text: _0x16bd80,
          timeout: _0x4a3a17 = 5000,
          interval: _0x4f93cd = 300,
          retries: _0x56b196 = 3,
          scrollOnSearch: _0x1a6750 = !1
        }) {
          _0x5651b7 = _0x4a3a17;
          const _0x5eccce = _0x4474c6() ? Math.max(Math.floor(_0x5651b7 * 4), 15000) : _0x5651b7;
          var _0x5651b7;
          const _0x5d27c8 = _0x4360c6(_0x4f93cd);
          let _0x59b193 = 0;
          while (_0x59b193 < _0x56b196) {
            const _0x5893b1 = Date.now();
            try {
              while (Date.now() - _0x5893b1 < _0x5eccce) {
                if (!_0x3d4765.isRunning) {
                  throw new Error("STOP_SIGNAL");
                }
                let _0x2e93de = null;
                if (_0x37e977) {
                  _0x2e93de = [...document.querySelectorAll(_0x37e977)].find(_0x54a9f8 => _0x54a9f8.offsetParent !== null || _0x54a9f8.getBoundingClientRect().height > 0);
                } else if (_0x2057bb) {
                  _0x2e93de = [...document.querySelectorAll("[aria-label=\"" + _0x2057bb + "\"]")].find(_0x2346be => _0x2346be.offsetParent !== null);
                } else if (_0x16bd80) {
                  _0x2e93de = [...document.querySelectorAll("span")].find(_0x4aa0ef => _0x4aa0ef.textContent.trim() === _0x16bd80 && _0x4aa0ef.offsetParent !== null) || [...document.querySelectorAll("button")].find(_0x39291a => _0x39291a.textContent.trim().replace(/[\u2018\u2019]/g, "'") === _0x16bd80.replace(/[\u2018\u2019]/g, "'") && _0x39291a.getBoundingClientRect().height > 0) || (() => {
                    const _0x4a96f0 = _0xc4ecde => _0xc4ecde.replace(/[\u2018\u2019]/g, "'");
                    const _0x174a26 = [...document.querySelectorAll("div,li,label,p")].filter(_0x1d5832 => _0x4a96f0(_0x1d5832.textContent.trim()) === _0x4a96f0(_0x16bd80) && _0x1d5832.getBoundingClientRect().height > 0);
                    const _0x165a1f = _0x174a26.find(_0x35d51b => !_0x174a26.some(_0x1eaace => _0x35d51b !== _0x1eaace && _0x35d51b.contains(_0x1eaace)));
                    if (_0x165a1f) {
                      return _0x165a1f.closest("button,a,input") || _0x165a1f.parentElement || _0x165a1f;
                    } else {
                      return null;
                    }
                  })();
                }
                if (_0x2e93de) {
                  _0x2152e9("Found: " + (_0x37e977 || _0x2057bb || _0x16bd80) + " (attempt " + (_0x59b193 + 1) + ")");
                  return _0x2e93de;
                }
                if (_0x1a6750) {
                  window.scrollBy(0, 500);
                }
                await _0x1bfd09(_0x5d27c8);
              }
              throw new Error("Timeout");
            } catch (_0x5ab12e) {
              if (_0x5ab12e.message === "STOP_SIGNAL") {
                throw _0x5ab12e;
              }
              _0x59b193++;
              _0x2152e9("Retry " + _0x59b193 + "/" + _0x56b196 + ": " + (_0x37e977 || _0x2057bb || _0x16bd80));
              if (_0x59b193 >= _0x56b196) {
                throw _0x5ab12e;
              }
              await _0x1bfd09(_0x5d27c8);
            }
          }
        }(_0x1ac0a2), !_0x54237e)) {
          throw new Error("Element không tìm thấy: " + JSON.stringify(_0x1ac0a2));
        }
        let _0x3d95e6 = _0x54237e;
        if (_0x3d95e6 && _0x1ac0a2.clickParentSelector) {
          const _0x345bc6 = _0x3d95e6.closest?.(_0x1ac0a2.clickParentSelector);
          if (_0x345bc6) {
            _0x3d95e6 = _0x345bc6;
            _0x2152e9("Use parent click target: " + _0x1ac0a2.clickParentSelector);
          }
        }
        let _0x3de091 = 0;
        const _0x281dba = _0x1ac0a2.maxClickRetries || 5;
        let _0x3d4ee9 = !1;
        const _0x3f7073 = {
          bubbles: !0
        };
        if (_0x567da0) {
          let _0x23a6f1;
          _0x23a6f1 = _0x1ac0a2.inputValue === null || _0x1ac0a2.inputValue === "" ? _0x3d4765.config && _0x3d4765.config.userInputValue != null ? _0x3d4765.config.userInputValue : "" : _0x1ac0a2.inputValue;
          if (_0x23a6f1 == null) {
            _0x23a6f1 = "";
          }
          _0x23a6f1 = String(_0x23a6f1);
          let _0x2a9ef6 = null;
          if (_0x1ac0a2.selector) {
            _0x2a9ef6 = document.querySelector(_0x1ac0a2.selector);
          } else if (_0x1ac0a2.ariaLabel) {
            _0x2a9ef6 = document.querySelector("input[aria-label=\"" + _0x1ac0a2.ariaLabel + "\"], textarea[aria-label=\"" + _0x1ac0a2.ariaLabel + "\"], [contenteditable=\"true\"][aria-label=\"" + _0x1ac0a2.ariaLabel + "\"], [role=\"textbox\"][aria-label=\"" + _0x1ac0a2.ariaLabel + "\"]") || document.querySelector("[aria-label=\"" + _0x1ac0a2.ariaLabel + "\"]");
            if (_0x2a9ef6 && !(_0x2a9ef6 instanceof HTMLInputElement) && !(_0x2a9ef6 instanceof HTMLTextAreaElement) && !_0x2a9ef6.isContentEditable && _0x2a9ef6.getAttribute("role") !== "textbox") {
              const _0x2e8b5c = _0x2a9ef6.querySelector("input, textarea, [contenteditable=\"true\"], [role=\"textbox\"]");
              if (_0x2e8b5c) {
                _0x2a9ef6 = _0x2e8b5c;
              }
            }
            if ((!_0x2a9ef6 || _0x2a9ef6.getAttribute("aria-label") !== _0x1ac0a2.ariaLabel) && _0x54237e) {
              const _0x21ba6e = (_0x54237e.matches && _0x54237e.matches("input, textarea, [contenteditable=\"true\"], [role=\"textbox\"]") ? _0x54237e : null) || (_0x54237e.querySelector ? _0x54237e.querySelector("input, textarea, [contenteditable=\"true\"], [role=\"textbox\"]") : null);
              if (_0x21ba6e) {
                _0x2a9ef6 = _0x21ba6e;
              }
            }
          }
          if (!_0x2a9ef6) {
            throw new Error("Re-query input failed for input value");
          }
          {
            _0x2152e9("⌨ Nhập liệu: \"" + _0x23a6f1 + "\" vào <" + _0x2a9ef6.tagName + ">");
            _0x2a9ef6.scrollIntoView({
              block: "center"
            });
            _0x2a9ef6.click();
            await _0x1bfd09(300);
            if (!_0x2f3e29(_0x2a9ef6)) {
              const _0x65343b = document.activeElement;
              if (_0x2f3e29(_0x65343b)) {
                _0x2a9ef6 = _0x65343b;
              }
            }
            if (!_0x2f3e29(_0x2a9ef6) && _0x2a9ef6.querySelector) {
              const _0x5ecbf1 = _0x2a9ef6.querySelector("input, textarea, [contenteditable=\"true\"], [role=\"textbox\"]");
              if (_0x5ecbf1) {
                _0x2a9ef6 = _0x5ecbf1;
              }
            }
            if (!_0x2f3e29(_0x2a9ef6)) {
              throw new Error("Element tìm được không phải ô nhập liệu");
            }
            _0x2a9ef6.focus();
            let _0x4b6d31 = !1;
            for (let _0xbc7d36 = 0; _0xbc7d36 < 3 && !_0x4b6d31; _0xbc7d36++) {
              _0x4b6d31 = await _0x227edf(_0x2a9ef6, _0x23a6f1);
              if (_0x1ac0a2.ariaLabel) {
                _0x59318b(_0x1ac0a2.ariaLabel, _0x23a6f1);
              }
              if (!_0x4b6d31) {
                _0x2152e9("⌨ Giá trị hiện tại sau nhập: \"" + _0x5455d4(_0x2a9ef6) + "\"");
                _0x2152e9("⌨ Retry nhập liệu lần " + (_0xbc7d36 + 2) + "/3");
                _0x2a9ef6.focus();
                await _0x1bfd09(220);
              }
            }
            if (!_0x4b6d31) {
              throw new Error("Nhập liệu chưa ăn (verify fail)");
            }
            const _0x1b51bf = await _0x227edf(_0x2a9ef6, _0x23a6f1);
            if (_0x1ac0a2.ariaLabel) {
              _0x59318b(_0x1ac0a2.ariaLabel, _0x23a6f1);
            }
            if (!_0x1b51bf) {
              _0x2152e9("⌨ Lần nhập thứ 2 chưa ổn định.");
            }
            await _0x1bfd09(180);
            const _0x442acf = _0x1ac0a2.ariaLabel ? ((_0x51f284, _0x13ad77) => {
              const _0x5236d3 = _0x309426(_0x51f284);
              const _0x51dcae = _0x5236d3?.getAttribute("data-init-markup-text");
              const _0x11890c = _0x5455d4(_0x13ad77);
              return String(_0x51dcae != null && _0x51dcae !== "" ? _0x51dcae : _0x11890c || "");
            })(_0x1ac0a2.ariaLabel, _0x2a9ef6) : _0x5455d4(_0x2a9ef6);
            if (!String(_0x442acf).includes(_0x23a6f1)) {
              throw new Error("Giá trị chưa giữ sau lần nhập 2: \"" + _0x442acf + "\"");
            }
            if (_0x1ac0a2.postMessage) {
              const _0x12ae07 = await _0x593f27(_0x2a9ef6, _0x1ac0a2.ariaLabel);
              _0x2152e9("⌨ Focus trước ESC: " + (_0x12ae07 ? "OK" : "FAIL"));
              if (!_0x12ae07 && _0x1ac0a2.ariaLabel) {
                _0x59318b(_0x1ac0a2.ariaLabel, _0x23a6f1);
                await _0x1bfd09(120);
                await _0x593f27(_0x2a9ef6, _0x1ac0a2.ariaLabel);
              }
              await _0x1bfd09(300);
              _0x2152e9("📩 Sending postMessage (Focused): " + JSON.stringify(_0x1ac0a2.postMessage));
              await _0x247d44(_0x1ac0a2.postMessage);
              await _0x1bfd09(600);
            }
            const _0x440355 = {
              bubbles: !0,
              key: "Enter"
            };
            if (_0x1ac0a2.pressEnter) {
              _0x2a9ef6.dispatchEvent(new KeyboardEvent("keydown", _0x440355));
            }
            _0x3d4ee9 = !0;
          }
        } else if (_0x1ac0a2.specialClick === "searchResult") {
          const _0x2ad33b = _0x3d95e6;
          if (_0x2ad33b) {
            const _0x5dbad1 = _0x2ad33b.querySelector("div[aria-describedby=\"" + _0x2ad33b.id + "\"]") || _0x2ad33b.querySelector("div[tabindex=\"-1\"]") || _0x2ad33b;
            const _0x468b11 = {
              bubbles: !0
            };
            _0x2152e9("🖱 Special Click (Search Result) vào: " + _0x5dbad1.tagName);
            ["mousedown", "mouseup", "click"].forEach(_0x34ee46 => _0x5dbad1.dispatchEvent(new MouseEvent(_0x34ee46, _0x468b11)));
            _0x3d4ee9 = !0;
            await _0x1bfd09(500);
          }
        } else if (_0x1ac0a2.specialClick === "menuRow") {
          if (_0x3d95e6) {
            _0x3d95e6.scrollIntoView({
              block: "center"
            });
            ["mousedown", "mouseup", "click"].forEach(_0x3c4cc5 => _0x3d95e6.dispatchEvent(new MouseEvent(_0x3c4cc5, _0x3f7073)));
            await _0x1bfd09(_0x1ac0a2.waitAfter || _0x38dca4);
            _0x3d4ee9 = _0x1ac0a2.verifySelector ? !!document.querySelector(_0x1ac0a2.verifySelector) : _0x1ac0a2.verifyText ? !![...document.querySelectorAll("span")].find(_0x23a6d2 => _0x23a6d2.textContent.trim() === _0x1ac0a2.verifyText) : !_0x1ac0a2.checkAfterClick || _0x1ac0a2.checkAfterClick();
            _0x3de091 = 1;
            _0x2152e9("🖱 Click thử " + _0x3de091 + ": " + (_0x1ac0a2.text || _0x1ac0a2.ariaLabel || "Element") + " -> " + (_0x3d4ee9 ? "OK" : "Fail"));
          }
        } else {
          while (!_0x3d4ee9 && _0x3de091 < _0x281dba) {
            if (!_0x3d4765.isRunning) {
              throw new Error("STOP_SIGNAL");
            }
            _0x3d95e6.scrollIntoView({
              block: "center"
            });
            _0x3d95e6.click();
            await _0x1bfd09(_0x1ac0a2.waitAfter || _0x38dca4);
            _0x3d4ee9 = _0x1ac0a2.verifySelector ? !!document.querySelector(_0x1ac0a2.verifySelector) : !_0x1ac0a2.checkAfterClick || _0x1ac0a2.checkAfterClick();
            _0x3de091++;
            _0x2152e9("🖱 Click thử " + _0x3de091 + ": " + (_0x1ac0a2.text || _0x1ac0a2.ariaLabel || "Element") + " -> " + (_0x3d4ee9 ? "OK" : "Fail"));
            if (!_0x3d4ee9 && _0x3de091 < _0x281dba) {
              await _0x1bfd09(1000);
            }
          }
        }
        if (!_0x3d4ee9) {
          throw new Error("Action failed");
        }
        if (_0x1ac0a2.postMessage && !_0x567da0) {
          _0x2152e9("📩 Sending postMessage: " + JSON.stringify(_0x1ac0a2.postMessage));
          await _0x247d44(_0x1ac0a2.postMessage);
        }
        if (!_0x567da0) {
          _0x2152e9("✅ Click OK: " + (_0x1ac0a2.text || _0x1ac0a2.ariaLabel || _0x1ac0a2.selector));
        }
      } catch (_0x5a3d7a) {
        if (_0x1ac0a2.optional) {
          _0x2152e9("⚠ [Optional] Bỏ qua bước: " + (_0x1ac0a2.text || _0x1ac0a2.ariaLabel) + " (Không thấy hoặc lỗi)");
          return;
        }
        throw _0x5a3d7a;
      }
    }(_0xd45523 === "mfb" ? _0x524b2d : _0xd45523 === "wwwfb" ? _0x3baf70 : _0xd45523 === "tiktok" ? _0x204a97 || _0x524b2d : _0x524b2d);
  }
  async function _0x5923d9() {
    const _0x1c5b04 = _0x3d4765.config?.steps;
    if (!_0x1c5b04 || !Array.isArray(_0x1c5b04) || _0x1c5b04.length === 0) {
      throw new Error("Không tìm thấy kịch bản (Steps) trong Config!");
    }
    const _0x559a44 = _0x3d4765.config?.platform || "mfb";
    _0x2152e9("🚀 Đang chạy Process: " + _0x1c5b04.length + " bước. Platform: " + _0x559a44);
    const _0xde0170 = _0x1c5b04.filter(_0x38e3a5 => {
      const _0x18dc13 = Array.isArray(_0x38e3a5.platforms) ? _0x38e3a5.platforms : null;
      const _0x53bdd2 = Array.isArray(_0x38e3a5.skipPlatforms) ? _0x38e3a5.skipPlatforms : null;
      return (!_0x18dc13 || !!_0x18dc13.includes(_0x559a44)) && (!_0x53bdd2 || !_0x53bdd2.includes(_0x559a44));
    }).reduce((_0x232645, _0xe22cb8) => _0x232645 + Math.max(1, Number((_0xe22cb8[_0x559a44] || _0xe22cb8.mfb || {}).repeat || _0xe22cb8.repeat || 1)), 0);
    let _0x7e04b5 = 0;
    _0x110ac7({
      round: _0x3d4765.round + 1,
      current: 0,
      total: _0xde0170,
      percent: 0,
      label: "Bắt đầu vòng"
    });
    for (let _0x29a107 = 0; _0x29a107 < _0x1c5b04.length; _0x29a107++) {
      const _0x4d4585 = _0x1c5b04[_0x29a107];
      const _0x183df5 = Array.isArray(_0x4d4585.platforms) ? _0x4d4585.platforms : null;
      const _0x3e9e99 = Array.isArray(_0x4d4585.skipPlatforms) ? _0x4d4585.skipPlatforms : null;
      if (_0x183df5 && !_0x183df5.includes(_0x559a44)) {
        _0x2152e9("⏭ Bỏ qua bước " + (_0x29a107 + 1) + ": chỉ chạy cho " + _0x183df5.join(", "));
        continue;
      }
      if (_0x3e9e99 && _0x3e9e99.includes(_0x559a44)) {
        _0x2152e9("⏭ Bỏ qua bước " + (_0x29a107 + 1) + ": không chạy cho " + _0x559a44);
        continue;
      }
      const _0xde1cca = _0x4d4585[_0x559a44] || _0x4d4585.mfb;
      const _0x44eb22 = _0xde1cca?.repeat || _0x4d4585.repeat || 1;
      for (let _0x5ab022 = 0; _0x5ab022 < _0x44eb22 && _0x3d4765.isRunning; _0x5ab022++) {
        if (_0x44eb22 > 1) {
          _0x2152e9("🔄 Bước " + (_0x29a107 + 1) + " (" + _0x559a44 + "): Lặp lần " + (_0x5ab022 + 1) + "/" + _0x44eb22);
        }
        await _0x49ac80({
          mfb: _0x4d4585.mfb,
          wwwfb: _0x4d4585.wwwfb,
          tiktok: _0x4d4585.tiktok
        });
        _0x7e04b5++;
        _0x110ac7({
          round: _0x3d4765.round + 1,
          current: _0x7e04b5,
          total: _0xde0170,
          percent: _0xde0170 > 0 ? Math.round(_0x7e04b5 / _0xde0170 * 100) : 100,
          label: "Bước " + (_0x29a107 + 1) + "/" + _0x1c5b04.length
        });
        const _0x15ecc6 = _0xde1cca?.waitAfter || _0x4d4585.waitAfter || _0x38dca4;
        await _0x1bfd09(_0x15ecc6);
      }
    }
  }
  async function _0x5cf11b() {
    if (!_0x3d4765.isRunning && !_0x3d4765.startLock) {
      _0x3d4765.startLock = !0;
      try {
        const _0x1dc2b3 = await chrome.runtime.sendMessage({
          type: "WHO_AM_I"
        }).catch(() => null);
        if (!_0x1dc2b3 || !_0x1dc2b3.tabId) {
          return;
        }
        _0x3d4765.myTabId = _0x1dc2b3.tabId;
        const _0x4fcae0 = "TCRUN_" + _0x3d4765.myTabId;
        const _0x5d3bb8 = "TCCFG_" + _0x3d4765.myTabId;
        const _0x1b0981 = "TCCTR_" + _0x3d4765.myTabId;
        const _0x9e5a43 = await chrome.storage.local.get([_0x4fcae0, _0x5d3bb8, _0x1b0981]).catch(() => ({}));
        if (!_0x9e5a43[_0x4fcae0]) {
          return;
        }
        const _0x2381e3 = _0x9e5a43[_0x5d3bb8] || {};
        const _0x4f9c4b = _0x9e5a43[_0x1b0981] || {};
        _0x3d4765.isRunning = !0;
        _0x3d4765.token = _0x2381e3.token || "";
        _0x3d4765.targetUrl = _0x2381e3.targetUrl || location.href;
        _0x3d4765.reloadEvery = Number(_0x2381e3.reloadEvery || 3);
        _0x3d4765.config = _0x2381e3.config || null;
        _0x3d4765.round = _0x4f9c4b.round || 0;
        _0x3d4765.success = _0x4f9c4b.success || 0;
        _0x3d4765.failed = _0x4f9c4b.failed || 0;
        try {
          if (!location.href.startsWith(_0x3d4765.targetUrl)) {
            try {
              const _0x5db965 = new URL(location.href).origin;
              const _0x1287ae = new URL(_0x3d4765.targetUrl).origin;
              if (_0x5db965 !== _0x1287ae) {
                _0x2152e9("🔀 Redirect theo link nhập: " + _0x3d4765.targetUrl);
                location.href = _0x3d4765.targetUrl;
                return;
              }
            } catch {
              _0x2152e9("🔀 Redirect theo link nhập: " + _0x3d4765.targetUrl);
              location.href = _0x3d4765.targetUrl;
              return;
            }
          }
        } catch (_0x24c899) {}
        _0x3d4765.round = _0x38dca4.APP_ROUND || 0;
        _0x3d4765.success = _0x38dca4.APP_SUCCESS || 0;
        _0x3d4765.failed = _0x38dca4.APP_FAILED || 0;
        _0x2152e9("⚡ Content Script đã khởi động lại trên Tab " + _0x3d4765.myTabId + ". Tiếp tục Round " + _0x3d4765.round + ".");
        _0x4a25ff();
        (async function () {
          for (_0x2152e9("🔁 Bắt đầu vòng lặp. Hiện tại round: " + _0x3d4765.round + ". Reload mỗi: " + _0x3d4765.reloadEvery); _0x3d4765.isRunning && chrome.runtime?.id;) {
            if (_0x3d4765.targetUrl && !location.href.startsWith(_0x3d4765.targetUrl)) {
              try {
                const _0x4b7ecf = new URL(location.href).origin;
                const _0x297225 = new URL(_0x3d4765.targetUrl).origin;
                if (_0x4b7ecf !== _0x297225) {
                  _0x2152e9("🔀 Đang ở sai trang. Redirect về: " + _0x3d4765.targetUrl);
                  location.href = _0x3d4765.targetUrl;
                  return;
                }
              } catch {
                _0x2152e9("🔀 Đang ở sai trang. Redirect về: " + _0x3d4765.targetUrl);
                location.href = _0x3d4765.targetUrl;
                return;
              }
            }
            ;
            _0x2152e9("▶ Bắt đầu Rount #" + (_0x3d4765.round + 1));
            try {
              await _0x5923d9();
              _0x110ac7({
                round: _0x3d4765.round + 1,
                current: _0x3d4765.progress.total || 0,
                total: _0x3d4765.progress.total || 0,
                percent: 100,
                label: "Hoàn thành vòng"
              });
              _0x3d4765.success++;
              _0x2152e9("🎉 Hoàn thành Round #" + (_0x3d4765.round + 1));
            } catch (_0x474877) {
              if (_0x474877.message === "STOP_SIGNAL") {
                break;
              }
              _0x3d4765.failed++;
              _0x2152e9("⚠️ Thất bại Round #" + (_0x3d4765.round + 1) + ": " + _0x474877.message);
            }
            _0x3d4765.round++;
            _0x5b1506();
            if (_0x3d4765.reloadEvery > 0 && _0x3d4765.round % _0x3d4765.reloadEvery === 0) {
              _0x2152e9("🔄 Đã chạy đủ " + _0x3d4765.reloadEvery + " lần. Đang reload trang...");
              await _0x1bfd09(1000);
              location.href = _0x3d4765.targetUrl;
              return;
            }
            _0x2152e9("⏳ Đợi 2 giây...");
            await _0x1bfd09(2000);
          }
        })();
      } finally {
        _0x3d4765.startLock = !1;
      }
    }
  }
  chrome.runtime.onMessage.addListener((_0x3e23a6, _0x476587, _0x3b42bc) => {
    const _0x26055d = {
      ok: !0,
      isRunning: _0x3d4765.isRunning,
      tabId: _0x3d4765.myTabId,
      visibility: document.visibilityState
    };
    if (_0x3e23a6.type === "PING") {
      _0x3b42bc(_0x26055d);
      return !1;
    }
    if (_0x3e23a6.type === "CMD_START") {
      if (!_0x3d4765.isRunning) {
        _0x5cf11b();
      }
    } else if (_0x3e23a6.type === "CMD_STOP") {
      _0x3d4765.isRunning = false;
      _0x2152e9("🛑 Content Script nhận lệnh DỞNG.");
    }
  });
  setInterval(() => {
    if (_0x3d4765.isRunning) {
      _0x4a25ff();
    }
  }, 15000);
  document.addEventListener("visibilitychange", () => {
    if (_0x3d4765.isRunning) {
      _0x4a25ff();
    }
  });
  setTimeout(() => {
    if (chrome.runtime?.id) {
      _0x5cf11b();
    }
  }, 1000);
})();
(function () {
  if (window.__HL_APPEAL_LOADED) {
    return;
  }
  window.__HL_APPEAL_LOADED = true;
  const _0x31a348 = "https://www.facebook.com/api/graphql/";
  const _0x443ad8 = "26923919743880772";
  const _0x2878a4 = "CometIXSupportInboxItemsListScreenQuery";
  const _0x21e381 = "c3VwcG9ydF9pbmJveF9pdGVtc19saXN0X3ZpZXdfbW9kZWw6eyJ0YWJfdHlwZSI6IlJFUE9SVFMiLCJzZXJpYWxpemVkX3N0YXRlIjoiIn0=";
  const _0x59066b = "24199358732986612";
  const _0x47991 = "useIXSupportInboxItemActionMutation";
  function _0x4ac24f(_0xaa48e2) {
    return String(_0xaa48e2 || "").replace(/\\u003D/g, "=").replace(/\\\\u003D/g, "=").replace(/\\\//g, "/").replace(/\\"/g, "\"");
  }
  function _0x5aa498(_0x1478f4) {
    const _0x35dc5b = document.cookie.match(new RegExp("(?:^|; )" + _0x1478f4 + "=([^;]*)"));
    if (_0x35dc5b) {
      return decodeURIComponent(_0x35dc5b[1]);
    } else {
      return "";
    }
  }
  function _0x44bc32(_0x1bd15a) {
    const _0x2d4846 = [document.documentElement.innerHTML || ""];
    for (const _0x3f314e of Array.from(document.scripts)) {
      const _0x157c90 = _0x3f314e.textContent || "";
      if (_0x157c90) {
        _0x2d4846.push(_0x157c90);
      }
    }
    for (const _0x2e5af0 of _0x2d4846) {
      for (const _0x5cf7c4 of _0x1bd15a) {
        const _0x146c21 = _0x2e5af0.match(_0x5cf7c4);
        if (_0x146c21 && _0x146c21[1]) {
          return _0x4ac24f(_0x146c21[1]);
        }
      }
    }
    return "";
  }
  function _0x59d737() {
    const _0x3b6310 = _0x5aa498("c_user");
    const _0x543dc1 = (document.querySelector("input[name=\"fb_dtsg\"]") || {}).value || _0x44bc32([/"DTSGInitialData"[\s\S]*?"token"\s*:\s*"([^"]+)"/, /\["DTSGInitialData",\[\],\{"token"\s*:\s*"([^"]+)"/, /name="fb_dtsg"\s+value="([^"]+)"/, /"fb_dtsg"\s*:\s*"([^"]+)"/, /"token"\s*:\s*"([^"]+)","async_get_token"/]);
    const _0x5dea3c = (document.querySelector("input[name=\"lsd\"]") || {}).value || _0x44bc32([/"LSD"[\s\S]*?"token"\s*:\s*"([^"]+)"/, /\["LSD",\[\],\{"token"\s*:\s*"([^"]+)"/, /"lsd"\s*:\s*"([^"]+)"/]);
    if (!_0x3b6310 || !_0x543dc1) {
      return null;
    }
    let _0x41918b = 0;
    for (const _0x23be3f of _0x543dc1) {
      _0x41918b += _0x23be3f.charCodeAt(0);
    }
    const _0x15d96f = {
      user: _0x3b6310,
      fbDtsg: _0x543dc1,
      lsd: _0x5dea3c,
      jazoest: "2" + _0x41918b
    };
    return _0x15d96f;
  }
  async function _0xf24a3b(_0x524300, _0x587981, _0x390b62, _0x1646f0, _0x277ff1) {
    const _0x2c3b46 = new URLSearchParams();
    _0x2c3b46.set("av", _0x524300.user);
    _0x2c3b46.set("__user", _0x524300.user);
    _0x2c3b46.set("__a", "1");
    _0x2c3b46.set("__req", "1");
    _0x2c3b46.set("dpr", "1");
    _0x2c3b46.set("__ccg", "EXCELLENT");
    _0x2c3b46.set("__rev", "");
    _0x2c3b46.set("__s", "");
    _0x2c3b46.set("__hsi", "");
    _0x2c3b46.set("__dyn", "");
    _0x2c3b46.set("__csr", "");
    _0x2c3b46.set("__comet_req", "15");
    _0x2c3b46.set("fb_dtsg", _0x524300.fbDtsg);
    _0x2c3b46.set("jazoest", _0x524300.jazoest);
    _0x2c3b46.set("lsd", _0x524300.lsd || "");
    _0x2c3b46.set("__spin_r", "");
    _0x2c3b46.set("__spin_b", "trunk");
    _0x2c3b46.set("__spin_t", String(Math.floor(Date.now() / 1000)));
    _0x2c3b46.set("fb_api_caller_class", "RelayModern");
    _0x2c3b46.set("fb_api_req_friendly_name", _0x587981);
    _0x2c3b46.set("variables", JSON.stringify(_0x1646f0));
    _0x2c3b46.set("doc_id", _0x390b62);
    const _0x492922 = await fetch(_0x31a348, {
      method: "POST",
      credentials: "include",
      referrer: _0x277ff1 || "https://www.facebook.com/",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        accept: "*/*",
        "accept-language": "vi-VN,vi;q=0.9",
        "x-fb-friendly-name": _0x587981,
        ...(_0x524300.lsd ? {
          "x-fb-lsd": _0x524300.lsd
        } : {})
      },
      body: _0x2c3b46.toString()
    });
    if (!_0x492922.ok) {
      throw new Error("HTTP " + _0x492922.status);
    }
    return _0x492922.text();
  }
  function _0x33e58d(_0x5a83c2) {
    const _0x421893 = [];
    const _0x409376 = String(_0x5a83c2 || "").replace(/^for\s*\(;;\);\s*/, "");
    try {
      _0x421893.push(JSON.parse(_0x409376));
    } catch {}
    for (const _0x15e41a of _0x409376.split(/\r?\n/)) {
      const _0x4a6b17 = _0x15e41a.trim();
      if (_0x4a6b17 && (_0x4a6b17[0] === "{" || _0x4a6b17[0] === "[")) {
        try {
          _0x421893.push(JSON.parse(_0x4a6b17));
        } catch {}
      }
    }
    let _0x254c51 = false;
    let _0x475ef8 = false;
    let _0x52c37d = 0;
    let _0x1d1cea = -1;
    for (let _0x2ed56a = 0; _0x2ed56a < _0x409376.length; _0x2ed56a++) {
      const _0x24df08 = _0x409376[_0x2ed56a];
      if (_0x254c51) {
        if (_0x475ef8) {
          _0x475ef8 = false;
        } else if (_0x24df08 === "\\") {
          _0x475ef8 = true;
        } else if (_0x24df08 === "\"") {
          _0x254c51 = false;
        }
        continue;
      }
      if (_0x24df08 === "\"") {
        _0x254c51 = true;
        continue;
      }
      if (_0x24df08 === "{" || _0x24df08 === "[") {
        if (_0x52c37d === 0) {
          _0x1d1cea = _0x2ed56a;
        }
        _0x52c37d++;
        continue;
      }
      if ((_0x24df08 === "}" || _0x24df08 === "]") && _0x52c37d > 0) {
        _0x52c37d--;
        if (_0x52c37d === 0 && _0x1d1cea >= 0) {
          try {
            _0x421893.push(JSON.parse(_0x409376.slice(_0x1d1cea, _0x2ed56a + 1)));
          } catch {}
          _0x1d1cea = -1;
        }
      }
    }
    return _0x421893;
  }
  function _0xab6061(_0x41e55f, _0x4e8b22) {
    if (Array.isArray(_0x41e55f)) {
      for (const _0x5d352a of _0x41e55f) {
        const _0x4b6453 = _0xab6061(_0x5d352a, _0x4e8b22);
        if (_0x4b6453 != null) {
          return _0x4b6453;
        }
      }
      return null;
    }
    if (!_0x41e55f || typeof _0x41e55f !== "object") {
      return null;
    }
    if (Object.prototype.hasOwnProperty.call(_0x41e55f, _0x4e8b22)) {
      return _0x41e55f[_0x4e8b22];
    }
    for (const _0x4e565c of Object.values(_0x41e55f)) {
      const _0x411c4f = _0xab6061(_0x4e565c, _0x4e8b22);
      if (_0x411c4f != null) {
        return _0x411c4f;
      }
    }
    return null;
  }
  function _0x2e350a(_0x39880f) {
    for (const _0x5d51e7 of _0x33e58d(_0x39880f)) {
      const _0x35fac2 = _0xab6061(_0x5d51e7, "page_info");
      if (_0x35fac2 && typeof _0x35fac2 === "object" && _0x35fac2.end_cursor) {
        return _0x35fac2.end_cursor;
      }
    }
    const _0x5dd481 = String(_0x39880f || "").match(/"end_cursor"\s*:\s*"([^"]+)"/);
    if (_0x5dd481?.[1]) {
      return _0x5dd481[1];
    }
    const _0x503b8a = String(_0x39880f || "").match(/"cursor"\s*:\s*"([^"]+)"/);
    return _0x503b8a?.[1] || "";
  }
  function _0x1b6c7c(_0x25be67) {
    const _0x42b985 = [];
    const _0x32ce46 = new Set();
    const _0x157e63 = _0x3b993e => {
      if (_0x3b993e && !_0x32ce46.has(_0x3b993e)) {
        _0x32ce46.add(_0x3b993e);
        _0x42b985.push(_0x3b993e);
      }
    };
    const _0x331962 = _0x2eda5b => {
      if (Array.isArray(_0x2eda5b)) {
        _0x2eda5b.forEach(_0x331962);
        return;
      }
      if (!_0x2eda5b || typeof _0x2eda5b !== "object") {
        return;
      }
      if (typeof _0x2eda5b.support_inbox_item_id === "string") {
        _0x157e63(_0x2eda5b.support_inbox_item_id);
      }
      Object.values(_0x2eda5b).forEach(_0x331962);
    };
    for (const _0x2f3d3f of _0x33e58d(_0x25be67)) {
      const _0x5962a6 = _0x2f3d3f?.data?.node?.sinbox_items_list_connection?.edges;
      if (Array.isArray(_0x5962a6)) {
        for (const _0x21c641 of _0x5962a6) {
          _0x157e63(_0x21c641?.node?.support_inbox_item_id);
        }
      }
      _0x331962(_0x2f3d3f);
    }
    return _0x42b985;
  }
  function _0x21414e(_0x1a0338) {
    const _0x133b49 = [];
    for (const _0x4448b2 of _0x33e58d(_0x1a0338)) {
      const _0x26c63f = _0x4448b2?.errors;
      if (!Array.isArray(_0x26c63f)) {
        continue;
      }
      for (const _0x33d846 of _0x26c63f) {
        _0x133b49.push(_0x33d846?.message || JSON.stringify(_0x33d846));
      }
    }
    return _0x133b49;
  }
  function _0x2eae9d(_0x5c4f84) {
    return _0x33e58d(_0x5c4f84).some(_0x10c9be => {
      const _0x7a0143 = _0x10c9be?.data?.support_inbox_item_action_execute;
      return _0x7a0143 === "ACTION_SUCCESS" || _0x7a0143 === "ACTION_SUCCESS_NEEDS_REFETCH";
    });
  }
  function _0x26423b(_0x477dc6) {
    if (_0x2eae9d(_0x477dc6)) {
      return {
        fbOk: true,
        notAppealable: false,
        fbErr: null
      };
    }
    const _0x15b1f0 = _0x21414e(_0x477dc6);
    const _0xec5932 = _0x15b1f0.join("; ") || _0x33e58d(_0x477dc6).map(_0x5133b5 => _0x5133b5?.data?.support_inbox_item_action_execute || "").filter(Boolean).join("; ") || "";
    const _0x8cdf4a = _0xec5932.toLowerCase();
    const _0x3c64fb = _0x8cdf4a.includes("not available") || _0x8cdf4a.includes("cannot") || _0x8cdf4a.includes("action_not") || _0x8cdf4a.includes("already") || _0x8cdf4a.includes("no longer") || _0x8cdf4a.includes("not supported") || _0x8cdf4a.includes("field_exception");
    return {
      fbOk: false,
      notAppealable: _0x3c64fb,
      fbErr: _0xec5932 || "FB từ chối (không rõ lý do)"
    };
  }
  function _0x1ceeba(_0x1fed20) {
    try {
      chrome.runtime.sendMessage({
        type: "APPEAL_LOG",
        text: String(_0x1fed20)
      }).catch(() => {});
    } catch {}
  }
  async function _0x100a72() {
    _0x1ceeba("🔑 Bước 1/4: Đang lấy auth từ trang Facebook...");
    const _0x4ad6f0 = _0x59d737();
    if (!_0x4ad6f0) {
      throw new Error("Không lấy được auth (c_user/fb_dtsg). Hãy mở trang facebook.com đã đăng nhập.");
    }
    _0x1ceeba("✅ Auth OK — user: " + _0x4ad6f0.user + " | lsd: " + (_0x4ad6f0.lsd ? _0x4ad6f0.lsd.slice(0, 8) + "…" : "(không có)") + " | URL: " + location.href);
    _0x1ceeba("📄 Bước 2/4: Đang quét Support Inbox...");
    const _0x4ccf43 = new Set();
    const _0x36e2cf = [];
    let _0x1dc4f6 = "";
    let _0x599417 = 1;
    let _0x1a7d9b = "";
    while (true) {
      _0x1ceeba("  🔎 Đang tải trang " + _0x599417 + "...");
      let _0x4aeeca;
      try {
        const _0x51323a = {
          after: _0x1dc4f6 || null,
          first: 6,
          scale: 1,
          id: _0x21e381
        };
        _0x4aeeca = await _0xf24a3b(_0x4ad6f0, _0x2878a4, _0x443ad8, _0x51323a, "https://www.facebook.com/support/");
      } catch (_0x4c23bc) {
        _0x1ceeba("  ⚠️ Trang " + _0x599417 + " lỗi: " + (_0x4c23bc?.message || _0x4c23bc) + " — dừng quét.");
        break;
      }
      if (_0x599417 === 1) {
        _0x1a7d9b = String(_0x4aeeca || "").slice(0, 1200);
      }
      const _0x487ce8 = _0x36e2cf.length;
      for (const _0x1d1ec6 of _0x1b6c7c(_0x4aeeca)) {
        if (!_0x4ccf43.has(_0x1d1ec6)) {
          _0x4ccf43.add(_0x1d1ec6);
          _0x36e2cf.push(_0x1d1ec6);
        }
      }
      _0x1ceeba("  📋 Trang " + _0x599417 + ": " + (_0x36e2cf.length - _0x487ce8) + " item mới (tổng: " + _0x36e2cf.length + ")");
      _0x1dc4f6 = _0x2e350a(_0x4aeeca);
      if (!_0x1dc4f6 || _0x599417 >= 200) {
        break;
      }
      _0x599417++;
      await new Promise(_0x483677 => setTimeout(_0x483677, 300));
    }
    if (!_0x36e2cf.length) {
      _0x1ceeba("❌ Không tìm thấy item nào trong Support Inbox.");
      _0x1ceeba("🔍 Debug 1200 ký tự đầu response:");
      _0x1ceeba(_0x1a7d9b || "(trống)");
      const _0xa762f5 = {
        found: 0,
        pages: _0x599417,
        results: []
      };
      return _0xa762f5;
    }
    _0x1ceeba("✅ Bước 3/4: Tìm thấy " + _0x36e2cf.length + " item(s). Bắt đầu appeal...");
    const _0x542bfc = [];
    for (let _0x52bacf = 0; _0x52bacf < _0x36e2cf.length; _0x52bacf++) {
      const _0x104024 = _0x36e2cf[_0x52bacf];
      _0x1ceeba("  ⚔️ (" + (_0x52bacf + 1) + "/" + _0x36e2cf.length + ") Đang appeal item " + _0x104024 + "...");
      try {
        const _0x12f48b = {
          support_inbox_item_action_name: "APPEAL_REPORT_DECISION",
          support_inbox_item_id: _0x104024
        };
        const _0x18a2b3 = await _0xf24a3b(_0x4ad6f0, _0x47991, _0x59066b, _0x12f48b, "https://www.facebook.com/support/?item_id=" + _0x104024);
        const {
          fbOk: _0x6d9bf3,
          notAppealable: _0x2dfd49,
          fbErr: _0x5aa098
        } = _0x26423b(_0x18a2b3);
        if (_0x6d9bf3) {
          _0x1ceeba("    ✅ ID " + _0x104024 + " — Kháng cáo thành công");
        } else if (_0x2dfd49) {
          _0x1ceeba("    ⛔ ID " + _0x104024 + " — Không có nút kháng: " + _0x5aa098);
        } else {
          _0x1ceeba("    ⚠️ ID " + _0x104024 + " — FB từ chối: " + _0x5aa098);
        }
        const _0x4cdf46 = {
          id: _0x104024,
          ok: true,
          fbOk: _0x6d9bf3,
          notAppealable: _0x2dfd49,
          fbErr: _0x5aa098
        };
        _0x542bfc.push(_0x4cdf46);
      } catch (_0x22dcb9) {
        _0x1ceeba("    ❌ ID " + _0x104024 + " — Lỗi: " + (_0x22dcb9?.message || _0x22dcb9));
        _0x542bfc.push({
          id: _0x104024,
          ok: false,
          fbOk: false,
          notAppealable: false,
          error: String(_0x22dcb9?.message || _0x22dcb9)
        });
      }
      await new Promise(_0x43f18a => setTimeout(_0x43f18a, 400));
    }
    _0x1ceeba("🎉 Bước 4/4: Hoàn tất!");
    const _0x5e7b22 = {
      found: _0x36e2cf.length,
      pages: _0x599417,
      results: _0x542bfc
    };
    return _0x5e7b22;
  }
  async function _0x28cc4b(_0xd7068b) {
    const _0x2341c9 = _0x59d737();
    if (!_0x2341c9) {
      throw new Error("Không lấy được auth. Hãy mở facebook.com đã đăng nhập.");
    }
    const _0x2ba647 = [];
    for (const _0x1a3bdb of _0xd7068b) {
      try {
        const _0x295a4f = await _0xf24a3b(_0x2341c9, _0x47991, _0x59066b, {
          support_inbox_item_action_name: "APPEAL_REPORT_DECISION",
          support_inbox_item_id: _0x1a3bdb
        }, "https://www.facebook.com/support/?item_id=" + _0x1a3bdb);
        const {
          fbOk: _0x4c846c,
          notAppealable: _0x4a0981,
          fbErr: _0x24ed06
        } = _0x26423b(_0x295a4f);
        const _0x5a6f63 = {
          id: _0x1a3bdb,
          ok: true,
          fbOk: _0x4c846c,
          notAppealable: _0x4a0981,
          fbErr: _0x24ed06
        };
        _0x2ba647.push(_0x5a6f63);
      } catch (_0x12fe1d) {
        _0x2ba647.push({
          id: _0x1a3bdb,
          ok: false,
          fbOk: false,
          notAppealable: false,
          error: String(_0x12fe1d?.message || _0x12fe1d)
        });
      }
      await new Promise(_0x20761f => setTimeout(_0x20761f, 400));
    }
    const _0x2269f8 = {
      fb_dtsg_found: !!_0x2341c9.fbDtsg,
      userId_found: !!_0x2341c9.user,
      lsd_found: !!_0x2341c9.lsd,
      results: _0x2ba647
    };
    return _0x2269f8;
  }
  chrome.runtime.onMessage.addListener(function (_0x3ae670, _0x5058a7, _0x2ba86f) {
    if (_0x3ae670.type === "AUTO_APPEAL") {
      (async () => {
        try {
          const _0x3674ce = await _0x100a72();
          const _0x524200 = {
            ok: true,
            ..._0x3674ce
          };
          _0x2ba86f(_0x524200);
        } catch (_0xcf83d8) {
          _0x1ceeba("❌ Lỗi nghiêm trọng: " + (_0xcf83d8?.message || _0xcf83d8));
          _0x2ba86f({
            ok: false,
            error: String(_0xcf83d8?.message || _0xcf83d8)
          });
        }
      })();
      return true;
    }
    if (_0x3ae670.type === "APPEAL") {
      const {
        itemIds: _0x15b95c
      } = _0x3ae670;
      if (!_0x15b95c?.length) {
        _0x2ba86f({
          ok: false,
          error: "Thiếu itemIds"
        });
        return false;
      }
      (async () => {
        try {
          const _0x3d33ca = await _0x28cc4b(_0x15b95c);
          const _0x50cf40 = {
            ok: true,
            ..._0x3d33ca
          };
          _0x2ba86f(_0x50cf40);
        } catch (_0x526c54) {
          _0x2ba86f({
            ok: false,
            error: String(_0x526c54?.message || _0x526c54)
          });
        }
      })();
      return true;
    }
  });
})();
(function () {
  if (window.__HL_SEARCH_CMT_LOADED) {
    return;
  }
  window.__HL_SEARCH_CMT_LOADED = true;
  let _0x59fb52 = false;
  function _0x2f086c(_0x5b68a2) {
    try {
      chrome.runtime.sendMessage({
        type: "SEARCH_CMT_LOG",
        text: String(_0x5b68a2)
      }).catch(() => {});
    } catch {}
  }
  const _0x43fed3 = _0x454c1f => new Promise(_0x40e96c => setTimeout(_0x40e96c, _0x454c1f));
  function _0x28a51b(_0x2fa39b) {
    return String(_0x2fa39b || "").replace(/\{([^}]+)\}/g, (_0x498080, _0x4303da) => {
      const _0x266ddd = _0x4303da.split("|");
      return _0x266ddd[Math.floor(Math.random() * _0x266ddd.length)];
    });
  }
  function _0x5f501b(_0x185064) {
    const _0x1a63d1 = String(_0x185064 || "").split(/\n/).map(_0x211871 => _0x211871.trim()).filter(Boolean);
    if (!_0x1a63d1.length) {
      return "";
    }
    return _0x28a51b(_0x1a63d1[Math.floor(Math.random() * _0x1a63d1.length)]);
  }
  function _0x39b276() {
    const _0x485cd7 = [];
    document.querySelectorAll("[aria-label=\"Comment\"],[aria-label=\"Leave a comment\"]").forEach(_0x5b3778 => {
      if (!_0x5b3778.offsetParent) {
        return;
      }
      if (_0x5b3778.getAttribute("type") === "submit") {
        return;
      }
      if (_0x5b3778.closest("form[method]")) {
        return;
      }
      if (_0x5b3778.dataset.hlScDone) {
        return;
      }
      _0x485cd7.push(_0x5b3778);
    });
    if (_0x485cd7.length) {
      return _0x485cd7;
    }
    document.querySelectorAll("[role=\"button\"]").forEach(_0x5f1893 => {
      if (!_0x5f1893.offsetParent || _0x5f1893.dataset.hlScDone) {
        return;
      }
      const _0x30af49 = (_0x5f1893.textContent || "").trim();
      if (_0x30af49 === "Comment" || _0x30af49 === "Leave a comment") {
        _0x485cd7.push(_0x5f1893);
      }
    });
    return _0x485cd7;
  }
  function _0x3af80e(_0x27fda5) {
    let _0x3e85c9 = _0x27fda5;
    for (let _0x65a7e0 = 0; _0x65a7e0 < 20; _0x65a7e0++) {
      if (!_0x3e85c9.parentElement) {
        break;
      }
      _0x3e85c9 = _0x3e85c9.parentElement;
      if (_0x3e85c9.getAttribute("role") === "article") {
        return _0x3e85c9;
      }
      const _0x16eced = _0x3e85c9.getAttribute("data-pagelet") || "";
      if (_0x16eced.startsWith("FeedUnit") || _0x16eced.startsWith("Story")) {
        return _0x3e85c9;
      }
    }
    let _0x17ef17 = _0x27fda5;
    for (let _0x109abb = 0; _0x109abb < 7 && _0x17ef17.parentElement; _0x109abb++) {
      _0x17ef17 = _0x17ef17.parentElement;
    }
    return _0x17ef17;
  }
  async function _0x4052c4(_0x3e22ba, _0x3f37c9) {
    const _0x4b3622 = Date.now() + _0x3f37c9;
    while (Date.now() < _0x4b3622) {
      const _0x57549e = document.activeElement;
      if (_0x57549e && _0x57549e.isContentEditable && _0x57549e.getAttribute("role") === "textbox") {
        return _0x57549e;
      }
      let _0x34238d = _0x3e22ba;
      for (let _0x9e7162 = 0; _0x9e7162 < 8 && _0x34238d.parentElement; _0x9e7162++) {
        _0x34238d = _0x34238d.parentElement;
      }
      const _0x298c1b = _0x34238d.querySelector("[contenteditable=\"true\"][role=\"textbox\"]");
      if (_0x298c1b && _0x298c1b.offsetParent) {
        return _0x298c1b;
      }
      const _0x5eced0 = [...document.querySelectorAll("[contenteditable=\"true\"][role=\"textbox\"]")].filter(_0x3fb994 => _0x3fb994.offsetParent);
      if (_0x5eced0.length) {
        return _0x5eced0[_0x5eced0.length - 1];
      }
      await _0x43fed3(200);
    }
    return null;
  }
  async function _0x4cf0f3(_0x56039d, _0x3c5634) {
    _0x56039d.focus();
    await _0x43fed3(120);
    document.execCommand("selectAll", false, null);
    await _0x43fed3(60);
    const _0x5f4984 = document.execCommand("insertText", false, _0x3c5634);
    if (!_0x5f4984) {
      _0x56039d.textContent = _0x3c5634;
      const _0x4b5fec = {
        bubbles: true,
        data: _0x3c5634,
        inputType: "insertText"
      };
      _0x56039d.dispatchEvent(new InputEvent("input", _0x4b5fec));
    }
    await _0x43fed3(180);
  }
  async function _0xf5cab3(_0x1bb6aa, _0x4b3101, _0x1c62fb) {
    _0x1bb6aa.focus();
    await _0x43fed3(120);
    document.execCommand("selectAll", false, null);
    await _0x43fed3(60);
    for (const _0x2f3052 of _0x4b3101) {
      if (_0x59fb52) {
        break;
      }
      document.execCommand("insertText", false, _0x2f3052);
      const _0x5526bf = _0x1c62fb * 0.4;
      await _0x43fed3(_0x1c62fb - _0x5526bf + Math.random() * _0x5526bf * 2);
    }
    await _0x43fed3(150);
  }
  function _0x32e090(_0x40c2a6) {
    ["keydown", "keyup"].forEach(_0x584f59 => {
      _0x40c2a6.dispatchEvent(new KeyboardEvent(_0x584f59, {
        key: "Enter",
        code: "Enter",
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true
      }));
    });
  }
  async function _0xfeb61b() {
    const _0x34cb64 = Math.floor(Math.random() * 200) - 100;
    const _0x19c30e = {
      top: _0x34cb64,
      behavior: "smooth"
    };
    window.scrollBy(_0x19c30e);
    await _0x43fed3(200 + Math.random() * 300);
  }
  chrome.runtime.onMessage.addListener(function (_0x91bfe7, _0x3296a9, _0x2b9a72) {
    if (_0x91bfe7.type === "SEARCH_CMT_STOP") {
      _0x59fb52 = true;
      _0x2f086c("🛑 Nhận lệnh dừng...");
      _0x2b9a72({
        ok: true
      });
      return false;
    }
    if (_0x91bfe7.type === "SEARCH_CMT_COLLECT") {
      function _0x423384(_0x4b14e5) {
        try {
          const _0x34cd27 = new URL(_0x4b14e5);
          if (_0x34cd27.hostname !== "www.facebook.com" && _0x34cd27.hostname !== "facebook.com") {
            return false;
          }
          const _0x4dca96 = _0x34cd27.pathname;
          if (/\/(reel|reels|watch|video|videos|photo|photos|marketplace|messages|ads|inbox|live|stories|events|gaming|fundraiser|pages|groups|hashtag)([/?#]|$)/i.test(_0x4dca96)) {
            return false;
          }
          if (/^\/[^/]+\/posts\/[^/]/.test(_0x4dca96)) {
            return true;
          }
          if (_0x4dca96 === "/permalink.php" && _0x34cd27.searchParams.has("story_fbid")) {
            return true;
          }
          if (_0x4dca96 === "/story.php" && _0x34cd27.searchParams.has("story_fbid")) {
            return true;
          }
          return false;
        } catch {
          return false;
        }
      }
      function _0x1235bd(_0x2a37ee) {
        try {
          const _0x5e0a9c = new URL(_0x2a37ee);
          const _0x3c0cda = _0x5e0a9c.pathname;
          if (_0x3c0cda === "/permalink.php" || _0x3c0cda === "/story.php") {
            const _0x4fd618 = _0x5e0a9c.searchParams.get("story_fbid") || "";
            const _0x239797 = _0x5e0a9c.searchParams.get("id") || "";
            return _0x5e0a9c.origin + _0x3c0cda + "?story_fbid=" + _0x4fd618 + (_0x239797 ? "&id=" + _0x239797 : "");
          }
          return _0x5e0a9c.origin + _0x3c0cda;
        } catch {
          return _0x2a37ee;
        }
      }
      const _0xa8c76e = [];
      const _0x4d6053 = new Set();
      for (const _0x4bf53d of document.querySelectorAll("a[href]")) {
        if (!_0x423384(_0x4bf53d.href)) {
          continue;
        }
        const _0x399cdc = _0x1235bd(_0x4bf53d.href);
        if (!_0x4d6053.has(_0x399cdc)) {
          _0x4d6053.add(_0x399cdc);
          _0xa8c76e.push(_0x399cdc);
        }
      }
      const _0x34a9c3 = {
        urls: _0xa8c76e
      };
      _0x2b9a72(_0x34a9c3);
      return false;
    }
    if (_0x91bfe7.type === "SEARCH_CMT_SCROLL") {
      window.scrollBy({
        top: 1200 + Math.random() * 400,
        behavior: "smooth"
      });
      _0x2b9a72({
        ok: true
      });
      return false;
    }
    if (_0x91bfe7.type === "SEARCH_CMT_ONE_ON_SEARCH") {
      const _0x1a3310 = _0x91bfe7.cfg || {};
      (async () => {
        try {
          const _0x1a7c75 = [...document.querySelectorAll("[aria-posinset]")].filter(_0x148ff1 => {
            if (_0x148ff1.dataset.hlScDone || !_0x148ff1.offsetParent) {
              return false;
            }
            const _0x6570ba = _0x148ff1.getBoundingClientRect();
            return _0x6570ba.height > 80;
          });
          if (!_0x1a7c75.length) {
            _0x2b9a72({
              ok: false,
              done: true
            });
            return;
          }
          const _0x939a20 = _0x1a7c75[0];
          _0x939a20.dataset.hlScDone = "1";
          if (_0x1a3310.skipRate > 0 && Math.random() * 100 < _0x1a3310.skipRate) {
            _0x2b9a72({
              ok: false,
              skip: true
            });
            return;
          }
          _0x939a20.scrollIntoView({
            behavior: "smooth",
            block: "center"
          });
          await _0x43fed3(700);
          if (_0x1a3310.randomScroll) {
            await _0xfeb61b();
          }
          let _0x2d53bf = _0x939a20.querySelector("[aria-label=\"Comment\"],[aria-label=\"Leave a comment\"],[aria-label=\"Bình luận\"],[aria-label=\"Để lại bình luận\"],[aria-label=\"bình luận\"],[aria-label=\"để lại bình luận\"]");
          if (!_0x2d53bf) {
            const _0x1b85dd = _0x939a20.querySelector("[data-ad-rendering-role=\"comment_button\"]");
            if (_0x1b85dd) {
              _0x2d53bf = _0x1b85dd.closest("[role=\"button\"]") || _0x1b85dd;
            }
          }
          if (!_0x2d53bf) {
            _0x2d53bf = [..._0x939a20.querySelectorAll("[role=\"button\"]")].find(_0x374d87 => {
              if (!_0x374d87.offsetParent || _0x374d87.getAttribute("type") === "submit") {
                return false;
              }
              if (_0x374d87.closest("form[method]")) {
                return false;
              }
              const _0x5782da = (_0x374d87.getAttribute("aria-label") || _0x374d87.textContent || "").toLowerCase().trim();
              return _0x5782da === "comment" || _0x5782da === "leave a comment" || _0x5782da === "bình luận" || _0x5782da === "để lại bình luận";
            });
          }
          if (!_0x2d53bf) {
            _0x2f086c("⚠️ Bài này không có nút Comment (ẩn hoặc bị khóa)");
            _0x2b9a72({
              ok: false,
              reason: "no_comment_btn"
            });
            return;
          }
          _0x2d53bf.click();
          await _0x43fed3(1300);
          const _0x174d6d = await _0x4052c4(_0x2d53bf, 5000);
          if (!_0x174d6d) {
            _0x2b9a72({
              ok: false,
              reason: "no_textbox"
            });
            return;
          }
          const _0xb5da11 = _0x5f501b(_0x1a3310.commentText || "");
          if (!_0xb5da11) {
            _0x2b9a72({
              ok: false,
              reason: "empty_comment"
            });
            return;
          }
          if (_0x1a3310.simulateType) {
            await _0xf5cab3(_0x174d6d, _0xb5da11, _0x1a3310.typeSpeed || 80);
          } else {
            await _0x4cf0f3(_0x174d6d, _0xb5da11);
          }
          await _0x43fed3(300 + Math.random() * 200);
          _0x32e090(_0x174d6d);
          await _0x43fed3(800 + Math.random() * 400);
          const _0x191ff3 = {
            ok: true,
            comment: _0xb5da11
          };
          _0x2b9a72(_0x191ff3);
        } catch (_0x4c7a8b) {
          _0x2b9a72({
            ok: false,
            reason: String(_0x4c7a8b?.message || _0x4c7a8b)
          });
        }
      })();
      return true;
    }
    if (_0x91bfe7.type === "SEARCH_CMT_ONE") {
      const _0x59f68a = _0x91bfe7.cfg || {};
      (async () => {
        try {
          const {
            commentText = "",
            simulateType = false,
            typeSpeed = 80,
            noEmptyLine = true,
            randomScroll = true
          } = _0x59f68a;
          if (randomScroll) {
            await _0xfeb61b();
          }
          const _0x110d95 = [...document.querySelectorAll("[aria-label=\"Comment\"],[aria-label=\"Leave a comment\"]")].find(_0x2b95b => _0x2b95b.offsetParent && _0x2b95b.getAttribute("type") !== "submit" && !_0x2b95b.closest("form[method]"));
          if (_0x110d95) {
            _0x110d95.click();
            await _0x43fed3(1200);
          }
          let _0x30633d = null;
          const _0x4d7fa6 = Date.now() + 4500;
          while (Date.now() < _0x4d7fa6) {
            const _0x2afff1 = [...document.querySelectorAll("[contenteditable=\"true\"][role=\"textbox\"]")].filter(_0x4f907b => _0x4f907b.offsetParent);
            if (_0x2afff1.length) {
              _0x30633d = _0x2afff1[0];
              break;
            }
            await _0x43fed3(300);
          }
          if (!_0x30633d) {
            _0x2b9a72({
              ok: false,
              reason: "no_textbox"
            });
            return;
          }
          const _0x47434e = _0x5f501b(commentText) + (noEmptyLine ? "​" : "");
          if (simulateType) {
            await _0xf5cab3(_0x30633d, _0x47434e, typeSpeed);
          } else {
            await _0x4cf0f3(_0x30633d, _0x47434e);
          }
          await _0x43fed3(300 + Math.random() * 200);
          _0x32e090(_0x30633d);
          await _0x43fed3(800 + Math.random() * 400);
          const _0xf2a876 = {
            ok: true,
            comment: _0x47434e
          };
          _0x2b9a72(_0xf2a876);
        } catch (_0x2c480f) {
          _0x2b9a72({
            ok: false,
            reason: String(_0x2c480f?.message || _0x2c480f)
          });
        }
      })();
      return true;
    }
  });
})();

