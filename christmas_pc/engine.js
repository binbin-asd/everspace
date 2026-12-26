(function () {
  "use strict";

  var STORY = window.CHRISTMAS_STORY || { labels: {}, start: "ch01" };
  var IMG = window.CHRISTMAS_IMAGES || {};
  var PKEY = "lc_h5_christmas_persist_v1";
  var EXPRS = { angry: 1, blush: 1, happy: 1, open: 1, smile: 1 };
  var NAMES = { n: "", a: "我", load: "L", z: "左见", c: "林创" };
  var SINGLE_ROLE = {
    ch_l: "load", ch_l_casual: "load", ch_left: "z", ch_left_thief: "z", ch_lc: "c"
  };
  var GROUP_BASE = { load: "ch_l", z: "ch_left", c: "ch_lc" };
  var GROUP_HAT = { load: "ch_l_hat", z: "ch_left_hat", c: "ch_lc_hat" };
  var EXPR_BASE = { load: "ch_l_expr_", z: "ch_left_expr_", c: "ch_lc_expr_" };
  var EXPR_HAT = { load: "ch_l_hat_expr_", z: "ch_left_hat_expr_", c: "ch_lc_hat_expr_" };

  var stage = document.getElementById("cp-stage");
  var root = document.getElementById("cp");
  var bgEl = document.getElementById("cp-bg");
  var layerEl = document.getElementById("cp-sprites");
  var cgEl = document.getElementById("cp-cg");
  var cgBack = document.getElementById("cp-cg-back");
  var cgFront = document.getElementById("cp-cg-front");
  var noteEl = document.getElementById("cp-note");
  var dialogEl = document.getElementById("cp-dialog");
  var nameEl = document.getElementById("cp-name");
  var textEl = document.getElementById("cp-text");
  var choicesEl = document.getElementById("cp-choices");
  var endEl = document.getElementById("cp-end");

  var state = {};
  var mode = "";
  var hat = false;
  var singleName = "";
  var singleRole = "";
  var present = [];
  var appeared = {};
  var active = null;
  var expr = {};
  var spriteCache = {};
  var waiting = null;
  var audio = null;
  var audioSrc = "";
  var pendingAudio = "";
  var cgActive = false;
  var cgFadeTimer = null;

  function readJSON(key, fallback) {
    try {
      var s = localStorage.getItem(key);
      if (!s) return fallback;
      var v = JSON.parse(s);
      return v && typeof v === "object" ? v : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, v) {
    try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {}
  }
  var P = readJSON(PKEY, { cg_unlocked: [] });
  if (!Array.isArray(P.cg_unlocked)) P.cg_unlocked = [];
  if (!P.completed && P.cg_unlocked.length >= 21) {
    P.completed = true;
    writeJSON(PKEY, P);
  }

  function unlockCG(name) {
    if (!name) return;
    if (P.cg_unlocked.indexOf(name) < 0) {
      P.cg_unlocked.push(name);
      writeJSON(PKEY, P);
    }
  }

  function fit() {
    var vw = window.innerWidth || document.documentElement.clientWidth || 1280;
    var vh = window.innerHeight || document.documentElement.clientHeight || 720;
    var s = Math.min(vw / 1920, vh / 1080);
    var x = (vw - 1920 * s) / 2;
    var y = (vh - 1080 * s) / 2;
    stage.style.transform = "translate(" + x + "px," + y + "px) scale(" + s + ")";
  }

  function hideNode(el) { if (el) el.style.display = "none"; }
  function showNode(el) { if (el) el.style.display = "block"; }

  function exprImage(role, value, useHat) {
    if (!value || !EXPRS[value]) return "";
    return "assets/sp/expr/" + (useHat ? EXPR_HAT[role] : EXPR_BASE[role]) + value + ".png";
  }

  function imageFor(role) {
    if (mode === "single") {
      if (singleName === "ch_l_casual" && expr[role]) {
        return "assets/sp/expr/ch_l_casual_expr_" + expr[role] + ".png";
      }
      if (singleName !== "ch_left_thief" && expr[role] && SINGLE_ROLE[singleName] === role) {
        return exprImage(role, expr[role], false);
      }
      return IMG[singleName] || "";
    }
    if (expr[role]) {
      var e = exprImage(role, expr[role], hat);
      if (e) return e;
    }
    return IMG[hat ? GROUP_HAT[role] : GROUP_BASE[role]] || "";
  }

  function spriteNode(role) {
    if (!spriteCache[role]) {
      var im = document.createElement("img");
      im.alt = "";
      im.draggable = false;
      layerEl.appendChild(im);
      spriteCache[role] = im;
    }
    return spriteCache[role];
  }

  function renderSprites() {
    if (!layerEl) return;
    if (cgActive) {
      layerEl.style.display = "none";
      return;
    }
    layerEl.style.display = "block";
    var roles = mode === "group" ? ["load", "z", "c"] : (mode === "single" ? [singleRole] : []);
    ["load", "z", "c"].forEach(function (role) {
      var im = spriteNode(role);
      if (!im) return;
      if (roles.indexOf(role) < 0 || !appeared[role]) {
        im.style.display = "none";
        return;
      }
      var src = imageFor(role);
      if (im.getAttribute("data-src") !== src) {
        im.src = src;
        im.setAttribute("data-src", src);
      }
      if (mode === "single") {
        var zoom = singleName === "ch_l_casual" ? 1.32 : 1.1;
        im.style.height = (1080 * zoom) + "px";
        im.style.left = "50%";
        im.style.top = "0px";
        im.style.opacity = "1";
      } else {
        var x = role === "load" ? 0.19 : (role === "z" ? 0.5 : 0.81);
        im.style.height = "1188px";
        im.style.left = (x * 100) + "%";
        im.style.top = "162px";
        im.style.opacity = active === role ? "1" : "0.2";
      }
      im.style.display = "block";
    });
  }

  function setBg(name) {
    cgActive = false;
    hideNode(cgEl);
    if (cgFadeTimer) { clearTimeout(cgFadeTimer); cgFadeTimer = null; }
    showNode(bgEl);
    if (IMG[name]) bgEl.src = IMG[name];
    renderSprites();
  }

  function setAll(useHat) {
    mode = "group";
    hat = !!useHat;
    singleName = "";
    singleRole = "";
    present = ["load", "z", "c"];
    appeared = {};
    active = null;
    expr = {};
    renderSprites();
  }

  function setSingle(name) {
    var r = SINGLE_ROLE[name] || "";
    mode = "single";
    hat = false;
    singleName = name;
    singleRole = r;
    present = r ? [r] : [];
    appeared = {};
    active = null;
    expr = {};
    renderSprites();
  }

  function speak(role, value) {
    if (present.indexOf(role) >= 0) {
      appeared[role] = true;
      active = role;
      if (value && EXPRS[value]) expr[role] = value;
    } else {
      active = null;
    }
    renderSprites();
  }

  function showCG(name, modeName, fade) {
    var src = IMG[name];
    if (!src) return;
    cgActive = true;
    layerEl.style.display = "none";
    showNode(cgEl);
    if (modeName === "snow") {
      showNode(bgEl);
      bgEl.src = IMG.ch_bg_home_eve_evening || "";
    } else {
      hideNode(bgEl);
    }
    unlockCG(name);
    if (fade && cgFront.src) {
      cgBack.src = cgFront.src;
      showNode(cgBack);
      cgFront.style.transition = "none";
      cgFront.style.opacity = "0";
      cgFront.src = src;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          cgFront.style.transition = "opacity 1.2s ease";
          cgFront.style.opacity = "1";
        });
      });
      if (cgFadeTimer) clearTimeout(cgFadeTimer);
      cgFadeTimer = setTimeout(function () {
        if (cgBack) hideNode(cgBack);
      }, 1400);
    } else {
      hideNode(cgBack);
      cgFront.style.transition = "none";
      cgFront.style.opacity = "1";
      cgFront.src = src;
    }
  }

  function normalizeAudioPath(p) {
    return (p || "").replace(/^christmas_event\//, "");
  }

  function playMusic(path) {
    var src = normalizeAudioPath(path);
    if (!src || src === audioSrc) return;
    audioSrc = src;
    if (audio) {
      try { audio.pause(); } catch (e) {}
    }
    try {
      audio = new Audio(src);
      audio.loop = true;
      audio.volume = 0.55;
      pendingAudio = src;
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) { audio = null; }
  }

  function tryResumeAudio() {
    if (audio && audio.paused) {
      try {
        var p = audio.play();
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    }
  }

  function showNote(text) {
    if (!noteEl) return;
    noteEl.textContent = text || "";
    noteEl.style.display = text ? "block" : "none";
  }
  function hideNote() { if (noteEl) noteEl.style.display = "none"; }

  function delay(ms) {
    return new Promise(function (res) { setTimeout(res, ms); });
  }

  function advance() {
    if (waiting) {
      var r = waiting;
      waiting = null;
      r();
    }
  }

  function say(role, text) {
    hideNote();
    showNode(dialogEl);
    dialogEl.classList.add("show");
    var nm = NAMES[role] || "";
    nameEl.textContent = nm;
    nameEl.style.display = nm ? "block" : "none";
    textEl.textContent = text || "";
    return new Promise(function (res) { waiting = res; });
  }

  function evalCond(cond) {
    if (!cond) return true;
    var js = cond
      .replace(/\band\b/g, "&&")
      .replace(/\bnot\b/g, "!")
      .replace(/\bor\b/g, "||");
    try {
      return !!Function("s", "with(s){return (" + js + ");}")(state);
    } catch (e) { return false; }
  }

  function menu(options) {
    return new Promise(function (res) {
      choicesEl.innerHTML = "";
      var shown = 0;
      (options || []).forEach(function (opt) {
        if (!evalCond(opt.cond)) return;
        shown++;
        var b = document.createElement("button");
        b.type = "button";
        b.className = "cp-choice";
        b.textContent = opt.text;
        b.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          choicesEl.classList.remove("show");
          choicesEl.innerHTML = "";
          res(opt.target);
        });
        choicesEl.appendChild(b);
      });
      if (!shown) {
        choicesEl.classList.remove("show");
        res("");
        return;
      }
      choicesEl.classList.add("show");
    });
  }

  function returnToChat() {
    try {
      if (window.history.length > 1 && document.referrer && document.referrer.indexOf("index.html") >= 0) {
        window.history.back();
      } else {
        window.location.href = "../index.html";
      }
    } catch (e) { window.location.href = "../index.html"; }
  }

  function endStory() {
    if (!P.completed) {
      P.completed = true;
      writeJSON(PKEY, P);
    }
    return new Promise(function (res) {
      choicesEl.classList.remove("show");
      choicesEl.innerHTML = "";
      hideNode(dialogEl);
      endEl.style.display = "flex";
      endEl.classList.add("show");
      function replay(e) {
        e.preventDefault(); e.stopPropagation();
        endEl.classList.remove("show");
        hideNode(endEl);
        res("replay");
      }
      function leave(e) {
        e.preventDefault(); e.stopPropagation();
        res("leave");
        returnToChat();
      }
      var r = document.getElementById("cp-replay");
      var l = document.getElementById("cp-leave");
      if (r) r.onclick = replay;
      if (l) l.onclick = leave;
    });
  }

  async function runLabel(label) {
    var ops = STORY.labels[label] || [];
    for (var i = 0; i < ops.length; i++) {
      var op = ops[i];
      if (!op) continue;
      switch (op.op) {
        case "set":
          state[op.name] = op.value;
          break;
        case "speak":
          speak(op.role, op.expr);
          break;
        case "say":
          await say(op.role, op.text);
          break;
        case "menu": {
          var target = await menu(op.options);
          if (target) return target;
          break;
        }
        case "jump":
          return op.target;
        case "ifjump":
          if (evalCond(op.cond) && op.target) return op.target;
          break;
        case "music":
          playMusic(op.path);
          break;
        case "bg":
          setBg(op.name);
          break;
        case "all":
          setAll(op.hat);
          break;
        case "single":
          setSingle(op.name);
          break;
        case "cg":
          showCG(op.name, "full", false);
          break;
        case "cg_fade":
          showCG(op.name, "full", true);
          break;
        case "snow_cg":
          showCG(op.name, "snow", false);
          break;
        case "pause":
          await delay(Math.max(0, (op.seconds || 0) * 1000));
          break;
        case "note":
          showNote(op.text);
          break;
        case "hide_note":
          hideNote();
          break;
        default:
          break;
      }
    }
    return null;
  }

  async function startStory() {
    var label = STORY.start || "ch01";
    while (label) {
      if (label === "christmas_end") {
        var pick = await endStory();
        if (pick === "replay") {
          state = {};
          label = STORY.start || "ch01";
          continue;
        }
        return;
      }
      var next = await runLabel(label);
      if (!next) return;
      if (next === "christmas_end") {
        label = "christmas_end";
      } else {
        label = next;
      }
    }
  }

  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest("#cp-back,#cp-choices button,#cp-end button")) return;
    if (e.target && e.target.closest && e.target.closest("#cp-dialog")) {
      advance();
      return;
    }
    if (e.target && e.target.closest && e.target.closest("#cp-stage")) advance();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === " " || e.key === "Enter") {
      if (choicesEl.classList.contains("show") || endEl.classList.contains("show")) return;
      e.preventDefault();
      advance();
    }
  });
  root.addEventListener("pointerdown", tryResumeAudio, true);
  window.addEventListener("resize", fit);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", fit);

  var back = document.getElementById("cp-back");
  if (back) back.addEventListener("click", function (e) {
    e.preventDefault(); e.stopPropagation();
    returnToChat();
  });

  fit();
  startStory().catch(function (e) {
    try { console.error("christmas story error", e); } catch (x) {}
  });
})();
