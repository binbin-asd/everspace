/* 冬至活动兼容层：图片兜底、低配降级、资源诊断日志。 */
(function () {
  "use strict";
  var VERSION = "v9";
  var FALLBACK_BG = "assets/winter/fallback_bg.jpg";
  var webpOk = false;
  try {
    var _wc = document.createElement("canvas");
    webpOk = !!(_wc.getContext && _wc.getContext("2d") && _wc.toDataURL("image/webp").indexOf("data:image/webp") === 0);
  } catch (e) { webpOk = false; }
  window.WINTER_WEBP_OK = webpOk;
  if (!webpOk) document.documentElement.classList.add("no-webp");
  var FALLBACK_SPRITE = webpOk ? "assets/winter/fallback_sprite.webp" : "assets/winter/fallback_sprite.png";
  var LOG_KEY = "winter_res_log_" + VERSION;
  var DIAG_KEY = "winter_last_diag_" + VERSION;
  var log = [];
  try { log = JSON.parse(localStorage.getItem(LOG_KEY) || "[]") || []; } catch (e) { log = []; }
  function now() { try { return new Date().toISOString(); } catch (e) { return ""; } }
  function record(name, path, status, reason) {
    var entry = {
      name: name || "",
      path: path || "",
      status: status,
      reason: reason || "",
      time: now(),
      ua: navigator.userAgent || ""
    };
    log.push(entry);
    if (log.length > 300) log = log.slice(-300);
    try { localStorage.setItem(LOG_KEY, JSON.stringify(log)); } catch (e) {}
    try { console.warn("[WINTER-RES] " + JSON.stringify(entry)); } catch (e) {}
  }
  function lowDevice() {
    try {
      var mem = navigator.deviceMemory;
      if (mem && Number(mem) <= 2) return true;
      var ua = navigator.userAgent || "";
      var m = /Android\s+([0-9]+)/i.exec(ua);
      if (m && Number(m[1]) <= 8) return true;
      var c = /Chrome\/([0-9]+)/i.exec(ua);
      if (c && Number(c[1]) < 75) return true;
      if (navigator.hardwareConcurrency && Number(navigator.hardwareConcurrency) <= 2) return true;
    } catch (e) {}
    return false;
  }
  var safeMode = false;
  var forcedLow = false;
  try {
    safeMode = localStorage.getItem("winter_safe_mode") === "1";
    forcedLow = localStorage.getItem("winter_low_spec") === "1";
  } catch (e) {}
  var low = safeMode || forcedLow || lowDevice();
  window.WINTER_SAFE_MODE = safeMode;
  window.WINTER_LOW_SPEC = low;
  if (low) document.documentElement.classList.add("low-spec");
  if (safeMode) document.documentElement.classList.add("safe-mode");
  function setLowSpec() {
    window.WINTER_LOW_SPEC = true;
    document.documentElement.classList.add("low-spec");
    try { localStorage.setItem("winter_low_spec", "1"); } catch (e) {}
    var snow = document.getElementById("wp-snow");
    if (snow) snow.innerHTML = "";
    hideBlackLayers();
  }
  function hideBlackLayers() {
    document.documentElement.classList.add("static-fallback");
    var snow = document.getElementById("wp-snow");
    if (snow) snow.innerHTML = "";
    var cg = document.getElementById("wp-cgpop");
    if (cg && cg.classList.contains("open")) {
      var img = cg.querySelector("img");
      if (!img || !img.complete || !img.naturalWidth || img.dataset.wpFallbackApplied) cg.classList.remove("open");
    }
  }
  function showErrorBanner(message) {
    if (!document.body) return;
    var el = document.getElementById("wp-error-banner");
    if (!el) {
      el = document.createElement("div");
      el.id = "wp-error-banner";
      el.setAttribute("role", "alert");
      document.body.appendChild(el);
    }
    el.textContent = String(message || "资源加载失败");
    el.classList.add("show");
    try { console.error("[WINTER-ERROR] " + el.textContent); } catch (e) {}
  }
  function hideErrorBanner() {
    var el = document.getElementById("wp-error-banner");
    if (el) el.classList.remove("show");
  }
  window.addEventListener("error", function (ev) {
    var msg = ev && ev.message ? ev.message : "脚本异常";
    showErrorBanner("资源加载失败：" + msg);
    record("script", "", "fail", msg);
  });
  window.addEventListener("unhandledrejection", function (ev) {
    var msg = ev && ev.reason ? String(ev.reason) : "Promise 异常";
    showErrorBanner("资源加载失败：" + msg);
    record("promise", "", "fail", msg);
  });
  function srcOf(img) {
    return img.getAttribute("data-src") || img.currentSrc || img.src || "";
  }
  function relativePath(p) {
    p = String(p || "").split("?")[0].split("#")[0];
    if (p.indexOf("assets/") === 0) return p;
    var i = p.lastIndexOf("/assets/");
    if (i >= 0) return p.slice(i + 1);
    return p.replace(/^.*\//, "");
  }
  function nameOf(img, path) {
    return img.getAttribute("data-tag") || img.getAttribute("data-src") || path || "";
  }
  function isBackground(img) {
    if (img.id === "wp-bg" || img.id === "wp-fit-img") return true;
    try {
      return !!(img.closest("#wp-album") || img.closest("#wp-cgpop"));
    } catch (e) { return false; }
  }
  function applyFallback(img, reason) {
    var path = relativePath(srcOf(img));
    var name = nameOf(img, path);
    if (img.dataset.wpFallbackApplied) {
      img.dataset.wpFallbackFailed = "1";
      img.style.visibility = "hidden";
      record(name, path, "fallback-failed", reason);
      showErrorBanner("资源加载失败：" + name + " / " + path);
      hideBlackLayers();
      return;
    }
    if (reason !== "timeout" && !img.dataset.wpRetry && !img.dataset.wpDiag) {
      img.dataset.wpRetry = "1";
      record(name, path, "retry", reason);
      var sep = path.indexOf("?") >= 0 ? "&" : "?";
      img.src = path + sep + "_retry=" + Date.now();
      return;
    }
    img.dataset.wpFallbackApplied = "1";
    setLowSpec();
    img.classList.add("wp-img-failed");
    var fb = isBackground(img) ? FALLBACK_BG : FALLBACK_SPRITE;
    record(name, path, "fallback", reason + " -> " + fb);
    showErrorBanner("资源加载失败：" + name + " / " + path + "（已使用占位图）");
    if (path.indexOf(fb) >= 0 || img.src.indexOf(fb) >= 0) {
      img.style.visibility = "hidden";
      return;
    }
    img.src = fb;
  }
  document.addEventListener("error", function (ev) {
    var t = ev.target;
    if (t && t.tagName === "IMG" && !t.dataset.wpDiag) {
      applyFallback(t, "onerror");
    }
  }, true);
  function trackImage(img) {
    if (!img || img.dataset.wpTracked || img.dataset.wpDiag) return;
    img.dataset.wpTracked = "1";
    var timer = setTimeout(function () {
      if (!img.complete && !img.dataset.wpFallbackApplied) {
        applyFallback(img, "timeout");
      }
    }, 3000);
    img.addEventListener("load", function () { clearTimeout(timer); }, { once: true });
    img.addEventListener("error", function () { clearTimeout(timer); }, { once: true });
  }
  function trackTree(root) {
    if (!root) return;
    if (root.tagName === "IMG") trackImage(root);
    if (root.querySelectorAll) {
      var imgs = root.querySelectorAll("img");
      for (var i = 0; i < imgs.length; i++) trackImage(imgs[i]);
    }
  }
  if (window.MutationObserver) {
    try {
      new MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) {
          var added = list[i].addedNodes;
          for (var j = 0; j < added.length; j++) trackTree(added[j]);
        }
      }).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }
  function category(path) {
    if (path.indexOf("/cg") >= 0 || path.indexOf("cg_") >= 0) return "CG";
    if (path.indexOf("portrait") >= 0 || path.indexOf("/sp/") >= 0) return "立绘";
    if (path.indexOf("/bg") >= 0 || path.indexOf("base_") >= 0 || path.indexOf("office") >= 0 ||
        path.indexOf("bar_") >= 0 || path.indexOf("livingroom") >= 0 || path.indexOf("bedroom") >= 0 ||
        path.indexOf("/original/") >= 0) return "背景";
    return "图片";
  }
  function runDiagnostics() {
    var overlay = document.getElementById("wp-diag-overlay");
    if (!overlay) return;
    var keys = Object.keys(window.WPDIMS || {}).sort();
    var rows = [], rowObjs = [];
    overlay.innerHTML = "";
    var card = document.createElement("div");
    card.className = "wp-diag-card";
    var head = document.createElement("div");
    head.className = "wp-diag-head";
    var title = document.createElement("div");
    title.className = "wp-diag-title";
    title.textContent = "冬至资源自检 · " + keys.length + " 项";
    var close = document.createElement("button");
    close.type = "button";
    close.id = "wp-diag-close";
    close.textContent = "关闭";
    head.appendChild(title); head.appendChild(close); card.appendChild(head);
    var summary = document.createElement("div");
    summary.className = "wp-diag-summary";
    summary.textContent = "检测中…（失败项会标红；全部失败时请截图本页）";
    card.appendChild(summary);
    var list = document.createElement("div");
    list.className = "wp-diag-list";
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var row = document.createElement("div");
      row.className = "wp-diag-row";
      var cat = document.createElement("span"); cat.className = "wp-diag-cat"; cat.textContent = category(k);
      var p = document.createElement("span"); p.className = "wp-diag-path"; p.textContent = k;
      var st = document.createElement("span"); st.className = "wp-diag-status"; st.textContent = "等待";
      row.appendChild(cat); row.appendChild(p); row.appendChild(st);
      list.appendChild(row);
      rows.push({ key: k, el: st, status: "wait", reason: "" });
    }
    card.appendChild(list);
    var foot = document.createElement("div");
    foot.className = "wp-diag-foot";
    foot.textContent = "日志格式：[WINTER-RES] {name,path,status,reason,time}；本页可上下滚动。";
    card.appendChild(foot);
    overlay.appendChild(card);
    overlay.classList.add("open");
    close.addEventListener("click", function () { overlay.classList.remove("open"); });
    var next = 0, finished = 0, ok = 0, failed = 0;
    function updateSummary() {
      summary.textContent = "完成 " + finished + " / " + keys.length + " · 成功 " + ok + " · 失败 " + failed + " · 低配模式 " + (window.WINTER_LOW_SPEC ? "开" : "关");
    }
    function runOne(index) {
      var item = rows[index];
      if (!item) return;
      item.el.textContent = "检测中";
      var img = new Image();
      img.dataset.wpDiag = "1";
      var finishedThis = false;
      var timer = setTimeout(function () {
        if (finishedThis) return;
        finishedThis = true;
        item.status = "fail"; item.reason = "timeout";
        item.el.textContent = "失败 超时";
        item.el.className = "wp-diag-status fail";
        failed++; finished++; updateSummary();
        setLowSpec();
        record(item.key, item.key, "fail", "timeout");
        nextTick();
      }, 3000);
      img.onload = function () {
        if (finishedThis) return;
        clearTimeout(timer); finishedThis = true;
        item.status = "ok";
        item.el.textContent = "成功";
        item.el.className = "wp-diag-status ok";
        ok++; finished++; updateSummary(); nextTick();
      };
      img.onerror = function () {
        if (finishedThis) return;
        clearTimeout(timer); finishedThis = true;
        item.status = "fail"; item.reason = "onerror";
        item.el.textContent = "失败 onerror";
        item.el.className = "wp-diag-status fail";
        failed++; finished++; updateSummary();
        setLowSpec();
        record(item.key, item.key, "fail", "onerror");
        nextTick();
      };
      img.src = item.key;
    }
    function nextTick() {
      if (next >= rows.length) {
        if (finished >= rows.length) {
          try { localStorage.setItem(DIAG_KEY, JSON.stringify({ time: now(), total: keys.length, ok: ok, failed: failed, low: !!window.WINTER_LOW_SPEC })); } catch (e) {}
        }
        return;
      }
      var i = next++;
      setTimeout(function () { runOne(i); }, 20);
    }
    // Keep at most two image decoders busy on low-end devices.
    for (var c = 0; c < 2; c++) nextTick();
  }
  function setLowSpecOnLoad() {
    if (window.WINTER_LOW_SPEC) setLowSpec();
    else if (safeMode) setSafeMode(true);
  }
  function updateSafeButton() {
    var b = document.getElementById("wp-safe");
    if (!b) return;
    b.textContent = window.WINTER_SAFE_MODE ? "安全模式：开" : "安全模式";
    b.classList.toggle("on", !!window.WINTER_SAFE_MODE);
  }
  function setSafeMode(on) {
    try { localStorage.setItem("winter_safe_mode", on ? "1" : "0"); } catch (e) {}
    window.WINTER_SAFE_MODE = !!on;
    document.documentElement.classList.toggle("safe-mode", !!on);
    if (on) {
      setLowSpec();
    } else {
      var stillLow = false;
      try {
        localStorage.removeItem("winter_low_spec");
        stillLow = lowDevice();
      } catch (e) { stillLow = lowDevice(); }
      window.WINTER_LOW_SPEC = stillLow;
      document.documentElement.classList.toggle("low-spec", stillLow);
      if (!stillLow) document.documentElement.classList.remove("static-fallback");
    }
    updateSafeButton();
  }
  function bootWatchdog() {
    setTimeout(function () {
      var title = document.getElementById("wp-title");
      if (title && title.classList.contains("open")) return;
      var overlays = ["wp-album", "wp-cgpop", "wp-diag-overlay"];
      for (var i = 0; i < overlays.length; i++) {
        var o = document.getElementById(overlays[i]);
        if (o && o.classList.contains("open")) return;
      }
      var bg = document.getElementById("wp-bg");
      var fit = document.getElementById("wp-fit-img");
      var bgOk = bg && bg.style.display !== "none" && bg.complete && bg.naturalWidth > 0;
      var fitOk = fit && fit.complete && fit.naturalWidth > 0;
      if (!bgOk && !fitOk) {
        hideBlackLayers();
        showErrorBanner("资源加载失败：背景图（3秒超时）");
        record("background", "", "fail", "boot-timeout");
      }
    }, 3000);
  }
  document.addEventListener("DOMContentLoaded", function () {
    trackTree(document.body);
    var d1 = document.getElementById("wp-diag");
    var d2 = document.getElementById("wp-title-diag");
    if (d1) d1.addEventListener("click", runDiagnostics);
    if (d2) d2.addEventListener("click", runDiagnostics);
    var safeBtn = document.getElementById("wp-safe");
    if (safeBtn) {
      safeBtn.addEventListener("click", function () { setSafeMode(!window.WINTER_SAFE_MODE); });
    }
    var closeErr = document.getElementById("wp-error-close");
    if (closeErr) closeErr.addEventListener("click", hideErrorBanner);
    if (location.search.indexOf("diag=1") >= 0) setTimeout(runDiagnostics, 400);
    setLowSpecOnLoad();
    updateSafeButton();
    bootWatchdog();
  });
  window.WinterCompat = {
    version: VERSION,
    runDiagnostics: runDiagnostics,
    getLogs: function () { return log.slice(); },
    setLowSpec: setLowSpec,
    setSafeMode: setSafeMode,
    isLowSpec: function () { return !!window.WINTER_LOW_SPEC; },
    webp: function () { return webpOk; }
  };
})();
