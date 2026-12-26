/* V3 entry bridge for the PC winter-event web port.
   - Replaces the old 3.0 winter button reliably (survives login/menu rebuilds).
   - Intercepts any remaining #winter-btn click with a capture listener so the
     old 3.0 date-gated panel can never run.
   - Adds "强制冬至模式" and time-slot test controls to the chat settings sheet.
   - The new winter page itself has no real-date/time gate. */
(function () {
  "use strict";

  var BUILD = "v9-20261223";
  var NEW_URL = "winter_pc/index.html?v=9";
  var HOTPOT_URL = "hotpot/index.html?v=9";
  var CHRISTMAS_URL = "christmas_pc/index.html?v=1";
  var FORCE_KEY = "lc_h5_winter_test_force";
  var SLOT_KEY = "lc_h5_winter_test_slot";
  var DEFAULT_SLOT = "00:00-11:59";

  function getForce() {
    try { return localStorage.getItem(FORCE_KEY) !== "0"; } catch (e) { return true; }
  }
  function getSlot() {
    try { return localStorage.getItem(SLOT_KEY) || DEFAULT_SLOT; } catch (e) { return DEFAULT_SLOT; }
  }
  function saveSetting(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }
  function lockLandscape() {
    // The event page is designed for landscape. If opened from portrait,
    // rotate the Android activity to landscape automatically.
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.lock === "function") {
        window.AndroidBridge.lock("landscape");
      }
    } catch (e) {}
  }
  function openNew() {
    lockLandscape();
    window.location.href = NEW_URL;
  }
  function openHotpot() {
    lockLandscape();
    window.location.href = HOTPOT_URL;
  }
  function openChristmas() {
    lockLandscape();
    window.location.href = CHRISTMAS_URL;
  }

  function winterCompleted() {
    try {
      var s = JSON.parse(localStorage.getItem("lc_h5_winter_pc_state_v1") || "{}");
      return !!(s && (s.winter_final_cg || s.winter_afterstory_seen));
    } catch (e) { return false; }
  }

  function christmasCompleted() {
    try {
      var p = JSON.parse(localStorage.getItem("lc_h5_christmas_persist_v1") || "{}");
      if (p && p.completed) return true;
      if (p && Array.isArray(p.cg_unlocked) && p.cg_unlocked.length >= 21) return true;
    } catch (e) {}
    return false;
  }

  function replaceWinterButton() {
    var oldBtn = document.getElementById("winter-btn");
    if (!oldBtn) return;
    if (oldBtn.dataset.winterPcEntry === "1") return;

    // Clone the existing button so the old 3.0 listeners are not carried over.
    var btn = oldBtn.cloneNode(true);
    btn.dataset.winterPcEntry = "1";
    btn.removeAttribute("onclick");
    btn.removeAttribute("aria-haspopup");
    btn.setAttribute("title", "冬至限定篇");
    // Visible in both portrait and landscape layouts.
    try { btn.style.setProperty("display", "flex", "important"); } catch (e) {}
    var label = btn.querySelector("b");
    if (label) label.textContent = "冬至限定篇";
    if (oldBtn.parentNode) oldBtn.parentNode.replaceChild(btn, oldBtn);
    // 已经玩过冬至的玩家，主界面的冬至按钮不再显示。
    var done = winterCompleted();
    try { btn.style.setProperty("display", done ? "none" : "flex", "important"); } catch (e) {}
    var wrap = btn.closest ? btn.closest(".mbwrap") : btn.parentNode;
    if (wrap) {
      try { wrap.style.setProperty("display", done ? "none" : "", "important"); } catch (e) {}
    }
  }

  // Capture phase: even if the old 3.0 code re-attaches or delegates handlers,
  // every click on #winter-btn goes to the new page and never opens the old UI.
  document.addEventListener("click", function (e) {
    var target = e.target && e.target.closest ? e.target.closest("#winter-btn") : null;
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    openNew();
  }, true);

  function installSettings() {
    var card = document.querySelector("#settings .card");
    if (!card || document.getElementById("winter-pc-test-section")) return;

    var section = document.createElement("div");
    section.id = "winter-pc-test-section";
    section.style.cssText = "margin:14px 0 16px;padding:12px 13px;border:1px solid rgba(125,160,255,.42);border-radius:12px;background:rgba(125,160,255,.08);text-align:left;";
    section.innerHTML =
      '<div style="font-weight:700;font-size:14px;margin-bottom:6px;">冬至限定篇 · 测试开关</div>' +
      '<div style="font-size:11.5px;line-height:1.55;opacity:.78;margin-bottom:8px;">新冬至页已移除日期门槛，任何日期都可直接玩。以下开关用于测试/兼容旧版3.0逻辑；强制冬至默认开启。</div>' +
      '<div style="display:flex;align-items:center;gap:8px;margin:8px 0;">' +
        '<input type="checkbox" id="winter-force-toggle" style="width:18px;height:18px;">' +
        '<label for="winter-force-toggle" style="font-size:13px;flex:1;">强制冬至模式（忽略日期）</label>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;margin:8px 0;">' +
        '<label for="winter-time-slot" style="font-size:13px;flex:1;">测试时间段</label>' +
        '<select id="winter-time-slot" style="font-size:13px;padding:5px 7px;border-radius:7px;background:#151b2b;color:#e9eefc;border:1px solid rgba(125,160,255,.4);">' +
          '<option value="00:00-11:59">00:00-11:59</option>' +
          '<option value="12:00-18:59">12:00-18:59</option>' +
          '<option value="19:00-23:59">19:00-23:59</option>' +
          '<option value="23:59">23:59</option>' +
        '</select>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px;">' +
        '<button type="button" id="winter-pc-settings-open" style="border:0;border-radius:9px;padding:9px 14px;background:#4f7fe8;color:#fff;font-size:13px;font-weight:700;">打开冬至限定篇（新）</button>' +
        '<span id="winter-pc-build" style="font-size:11px;opacity:.7;">' + BUILD + '</span>' +
      '</div>';

    var sub = card.querySelector("p.sub");
    if (sub && sub.nextSibling) card.insertBefore(section, sub.nextSibling);
    else card.insertBefore(section, card.firstChild);

    var force = section.querySelector("#winter-force-toggle");
    var slot = section.querySelector("#winter-time-slot");
    if (force) {
      force.checked = getForce();
      force.addEventListener("change", function () {
        saveSetting(FORCE_KEY, force.checked ? "1" : "0");
      });
    }
    if (slot) {
      slot.value = getSlot();
      slot.addEventListener("change", function () {
        saveSetting(SLOT_KEY, slot.value || DEFAULT_SLOT);
      });
    }
    var openBtn = section.querySelector("#winter-pc-settings-open");
    if (openBtn) openBtn.addEventListener("click", function (e) {
      e.preventDefault();
      openNew();
    });
  }

  function ensureHotpotButton() {
    var winter = document.getElementById("winter-btn");
    if (!winter) return;
    var winterWrap = winter.closest ? winter.closest(".mbwrap") : winter.parentNode;
    if (!winterWrap || !winterWrap.parentNode) return;
    var hp = document.getElementById("hotpot-btn");
    if (hp) {
      var hpWrap = hp.closest ? hp.closest(".mbwrap") : hp.parentNode;
      if (hpWrap && hpWrap.previousElementSibling !== winterWrap) {
        winterWrap.parentNode.insertBefore(hpWrap, winterWrap.nextSibling);
      }
      return;
    }
    var wrap = document.createElement("div");
    wrap.className = "mbwrap";
    wrap.id = "hotpot-wrap";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mode-btn";
    btn.id = "hotpot-btn";
    btn.title = "火锅彩蛋";
    btn.innerHTML = "<b>火锅彩蛋</b>";
    try { btn.style.setProperty("display", "flex", "important"); } catch (e) {}
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      openHotpot();
    });
    wrap.appendChild(btn);
    winterWrap.parentNode.insertBefore(wrap, winterWrap.nextSibling);
  }

  function ensureChristmasButton() {
    var existing = document.getElementById("christmas-btn");
    // 圣诞番外不再按日期消失；玩过（完成）之后按钮才消失。
    if (christmasCompleted()) {
      if (existing) {
        var ew = existing.closest ? existing.closest(".mbwrap") : existing.parentNode;
        if (ew) { try { ew.style.setProperty("display", "none", "important"); } catch (e) {} }
        try { existing.style.setProperty("display", "none", "important"); } catch (e) {}
      }
      return;
    }
    if (existing) {
      try { existing.style.setProperty("display", "flex", "important"); } catch (e) {}
      var exw = existing.closest ? existing.closest(".mbwrap") : existing.parentNode;
      if (exw) { try { exw.style.setProperty("display", "flex", "important"); } catch (e) {} }
      return;
    }
    var winter = document.getElementById("winter-btn");
    var hotpot = document.getElementById("hotpot-btn");
    var anchor = hotpot || winter;
    if (!anchor || !anchor.parentNode) return;
    var anchorWrap = anchor.closest ? anchor.closest(".mbwrap") : anchor.parentNode;
    if (!anchorWrap || !anchorWrap.parentNode) return;
    var wrap = document.createElement("div");
    wrap.className = "mbwrap";
    wrap.id = "christmas-wrap";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mode-btn";
    btn.id = "christmas-btn";
    btn.title = "圣诞番外";
    btn.innerHTML = "<b>圣诞番外</b>";
    try { btn.style.setProperty("display", "flex", "important"); } catch (e) {}
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      openChristmas();
    });
    wrap.appendChild(btn);
    anchorWrap.parentNode.insertBefore(wrap, anchorWrap.nextSibling);
  }

  function installCgAlbumButton() {
    var tools = document.querySelector(".ins-tools");
    if (!tools || document.getElementById("ins-cg-btn")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "ins-tool";
    b.id = "ins-cg-btn";
    b.textContent = "CG回忆";
    b.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      window.location.href = "cg_album.html";
    });
    tools.appendChild(b);
  }

  function tick() {
    replaceWinterButton();
    // 冬至测试区已从设置中移除，不再注入。
    var oldTest = document.getElementById("winter-pc-test-section");
    if (oldTest) oldTest.remove();
    ensureHotpotButton();
    ensureChristmasButton();
    installCgAlbumButton();
  }

  function init() {
    try { document.documentElement.dataset.winterBuild = BUILD; } catch (e) {}
    tick();
    // The page may rebuild its menu after the password gate / a mode switch.
    // Keep replacing and re-inserting the test section as needed.
    var root = document.documentElement;
    if (window.MutationObserver) {
      try {
        var mo = new MutationObserver(tick);
        mo.observe(root, { childList: true, subtree: true });
      } catch (e) {}
    }
    setTimeout(tick, 300);
    setTimeout(tick, 1200);
    setInterval(tick, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(init, 0); });
  } else {
    setTimeout(init, 0);
  }
  window.addEventListener("load", init);
})();
