/* 《空盒子》冬至限定篇 — mobile web visual-novel port.
   Engine + state + screens. Story instructions are generated from the PC event
   scripts by build_story.py; the PC game files are never modified. */
(function () {
  "use strict";

  var bgm = null;
  var bgmName = "";
  var bgmUnlockBound = false;
  function bindBgmUnlock() {
    if (bgmUnlockBound) return;
    bgmUnlockBound = true;
    var resume = function () {
      if (bgm && bgm.paused) {
        try {
          var p = bgm.play();
          if (p && p.catch) p.catch(function () {});
        } catch (e) {}
      }
    };
    document.addEventListener("pointerdown", resume, true);
    document.addEventListener("touchstart", resume, true);
    document.addEventListener("click", resume, true);
  }
  function stopBgm() {
    if (bgm) {
      try { bgm.pause(); bgm.currentTime = 0; } catch (e) {}
      bgm = null;
      bgmName = "";
      try { document.documentElement.dataset.bgm = ""; } catch (e) {}
    }
  }
  function playBgm(path) {
    var name = String(path || "").split("/").pop();
    if (!name) return;
    if (bgm && bgmName === name) {
      if (bgm.paused) {
        try {
          var pr0 = bgm.play();
          if (pr0 && pr0.catch) pr0.catch(function () { bindBgmUnlock(); });
        } catch (e0) {}
      }
      return;
    }
    stopBgm();
    try {
      var a = new Audio("assets/audio/" + name);
      a.preload = "auto";
      a.loop = true;
      a.volume = 0.55;
      bgm = a;
      bgmName = name;
      try { document.documentElement.dataset.bgm = name; } catch (e) {}
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () { bindBgmUnlock(); });
      bindBgmUnlock();
    } catch (e) {
      bgm = null;
      bgmName = "";
    }
  }

  var IMG = {
    "winter_load_scarf": "assets/winter/portrait_load_scarf.webp",
    "winter_load_noscarf": "assets/winter/portrait_load_noscarf.webp",
    "winter_zj_winter": "assets/winter/portrait_zuojian_winter.webp",
    "winter_lc_winter": "assets/winter/portrait_linchuang_winter.webp",
    "winter_lc_inner": "assets/winter/portrait_linchuang_inner.webp",
    "winter_poster_load": "assets/winter/poster_load_winter.jpg",

    "winter_bg_snow_road": "assets/winter/bg_snow_road.jpg",
    "winter_bg_snow_road_morning": "assets/winter/bg_snow_road_morning.jpg",
    "winter_bg_bar_evening": "assets/winter/bg_bar_evening.jpg",
    "winter_bg_bar_snow": "assets/winter/bg_bar_snow.jpg",
    "winter_bg_art_studio": "assets/winter/bg_art_studio.jpg",
    "winter_bg_office_snow": "assets/winter/office_snow.jpg",
    "winter_bg_office_morning": "assets/winter/office_morning.jpg",
    "winter_bg_office_evening": "assets/winter/office_evening.jpg",
    "winter_bg_office_evening_snow": "assets/winter/office_evening_snow.jpg",
    "winter_bg_office_dark_snow": "assets/winter/office_dark_snow.jpg",
    "winter_bg_office_dawn": "assets/winter/office_dawn.jpg",

    "winter_gift_load": "assets/winter/gift_load.jpg",
    "winter_gift_zuojian": "assets/winter/gift_zuojian.jpg",
    "winter_left_bar_evening": "assets/winter/snow_branch/left_bar_evening.jpg",

    "winter_snow_load_tree": "assets/winter/snow_branch/load_window_tree.jpg",
    "winter_snow_load_cat": "assets/winter/snow_branch/load_window_cat.jpg",
    "winter_snow_load_love": "assets/winter/snow_branch/load_window_love.jpg",
    "winter_snow_lc_prompt": "assets/winter/snow_branch/lc_board_prompt.jpg",
    "winter_snow_lc_tree_scene": "assets/winter/snow_branch/lc_board_tree_scene.jpg",
    "winter_snow_lc_tree_cg": "assets/winter/snow_branch/lc_board_tree_cg.jpg",
    "winter_snow_lc_rabbit_scene": "assets/winter/snow_branch/lc_board_rabbit_scene.jpg",
    "winter_snow_lc_rabbit_cg": "assets/winter/snow_branch/lc_board_rabbit_cg.jpg",
    "winter_snow_lc_love_scene": "assets/winter/snow_branch/lc_board_love_scene.jpg",
    "winter_snow_lc_love_cg": "assets/winter/snow_branch/lc_board_love_cg.jpg",
    "winter_snow_left_heart": "assets/winter/snow_branch/left_snow_heart.jpg",
    "winter_snow_left_cat": "assets/winter/snow_branch/left_snow_cat.jpg",
    "winter_snow_left_love": "assets/winter/snow_branch/left_snow_love.jpg",
    "winter_snow_left_gift": "assets/winter/snow_branch/left_gift.jpg",
    "winter_snow_left_before": "assets/winter/snow_branch/left_before_gift.webp",
    "winter_snow_left_after": "assets/winter/snow_branch/left_after_gift.webp",

    "winter_cg_first_snow": "assets/winter/cg_first_snow.jpg",
    "winter_cg_snow_walk": "assets/winter/cg_snow_walk.jpg",
    "winter_cg_three_dinner": "assets/winter/cg_three_dinner_dumpling.jpg",
    "winter_cg_three_dinner_noscarf": "assets/winter/cg_three_dinner_dumpling.jpg",
    "winter_cg_three_dinner_eat_left": "assets/winter/cg_three_dinner_eat_left.jpg",
    "winter_cg_three_dinner_eat_linch": "assets/winter/cg_three_dinner_eat_linch.jpg",
    "winter_cg_three_dinner_eat_load": "assets/winter/cg_three_dinner_eat_load.jpg",
    "winter_cg_scarf": "assets/winter/cg_scarf.jpg",
    "winter_cg_omelet": "assets/winter/cg_omelet_load.jpg",
    "winter_cg_omelet_plate": "assets/winter/cg_omelet.jpg",
    "winter_cg_window_confession": "assets/winter/cg_window_confession_clean.jpg",
    "winter_cg_window_confession_noscarf": "assets/winter/cg_window_confession_clean.jpg",
    "winter_cg_next_snow": "assets/winter/cg_next_snow.jpg",

    /* LC studio images */
    "winter_lc_studio_braid_shuangmawei": "assets/winter/lc_studio/braid_shuangmawei.jpg",
    "winter_lc_studio_done_shuangmawei": "assets/winter/lc_studio/done_shuangmawei.webp",
    "winter_lc_studio_gift_shuangmawei": "assets/winter/lc_studio/gift_shuangmawei.jpg",
    "winter_lc_studio_wear_shuangmawei": "assets/winter/lc_studio/wear_shuangmawei.jpg",
    "winter_lc_studio_final_shuangmawei": "assets/winter/lc_studio/final_shuangmawei.webp",
    "winter_lc_studio_braid_danmawei": "assets/winter/lc_studio/braid_danmawei.jpg",
    "winter_lc_studio_done_danmawei": "assets/winter/lc_studio/done_danmawei.webp",
    "winter_lc_studio_gift_danmawei": "assets/winter/lc_studio/gift_danmawei.jpg",
    "winter_lc_studio_wear_danmawei": "assets/winter/lc_studio/wear_danmawei.jpg",
    "winter_lc_studio_final_danmawei": "assets/winter/lc_studio/final_danmawei.webp",
    "winter_lc_studio_braid_wanzi": "assets/winter/lc_studio/braid_wanzi.jpg",
    "winter_lc_studio_done_wanzi": "assets/winter/lc_studio/done_wanzi.webp",
    "winter_lc_studio_gift_wanzi": "assets/winter/lc_studio/gift_wanzi.jpg",
    "winter_lc_studio_wear_wanzi": "assets/winter/lc_studio/wear_wanzi.jpg",
    "winter_lc_studio_final_wanzi": "assets/winter/lc_studio/final_wanzi.webp",
    "winter_lc_studio_braid_danwanzi": "assets/winter/lc_studio/braid_danwanzi.jpg",
    "winter_lc_studio_done_danwanzi": "assets/winter/lc_studio/done_danwanzi.webp",
    "winter_lc_studio_gift_danwanzi": "assets/winter/lc_studio/gift_danwanzi.jpg",
    "winter_lc_studio_wear_danwanzi": "assets/winter/lc_studio/wear_danwanzi.jpg",
    "winter_lc_studio_final_danwanzi": "assets/winter/lc_studio/final_danwanzi.webp",
    "winter_lc_studio_spare_danwanzi": "assets/winter/lc_studio/spare_danwanzi_wear_cg.jpg",

    /* original game images used by the event */
    "load front1_smile": "assets/original/load_front1_smile.webp",
    "bedroom": "assets/winter/base_bedroom.jpg",
    "bedroom_": "assets/winter/base_bedroom_night.jpg",
    "livingroom": "assets/winter/base_livingroom.jpg",
    "livingroom_": "assets/winter/base_livingroom_night.jpg",
    "kt3": "assets/original/kt3.jpg",
    "xueshan": "assets/original/xueshan.jpg",
    "zjhx": "assets/original/cgzjhx.jpg",
    "cgzjx1": "assets/original/cgzjx1.jpg",
    "cgzjx2": "assets/original/cgzjx2.jpg",
    "cgzjx3": "assets/original/cgzjx3.jpg",
    "cgzjx4": "assets/original/cgzjx4.jpg",
    "xh": "assets/original/xh.webp",
    "snowball": "assets/original/xq.webp"
  };
  if (window.WINTER_WEBP_OK === false) {
    for (var _ik in IMG) {
      if (/\.webp$/i.test(IMG[_ik])) IMG[_ik] = IMG[_ik].replace(/\.webp$/i, ".png");
    }
    if (window.WPDIMS) {
      for (var _dk in window.WPDIMS) {
        if (/\.webp$/i.test(_dk)) {
          window.WPDIMS[_dk.replace(/\.webp$/i, ".png")] = window.WPDIMS[_dk];
        }
      }
    }
  }

  /* Transform values taken from the PC game's Ren'Py definitions. */
  var TR = {
    "front_l": { z: 0.295, ax: 0.5, ay: 0.68, x: 960, y: 1080 },
    "winter_load_center": { z: 0.1886, ax: 0.5, ay: 0.68, x: 960, y: 770 },
    "winter_load_noscarf_center": { z: 0.5156, ax: 0.5, ay: 0.68, x: 960, y: 770 },
    "winter_zj_center": { z: 0.29, ax: 0.5, ay: 0.68, x: 960, y: 1130 },
    "winter_lc_center": { z: 0.30, ax: 0.5, ay: 0.68, x: 960, y: 1130 },
    "winter_lc_studio_sprite_center": { z: 0.45, ax: 0.5, ay: 1.0, x: 960, y: 1130 },
    "winter_snow_left_gift_sprite": { z: 0.50, ax: 0.5, ay: 1.0, x: 960, y: 1130 },
    "cg_full": { z: 0.5, ax: 0, ay: 0, x: 0, y: 0 },
    "gift_load": { z: 1920 / 2080, ax: 0.5, ay: 0.5, x: 960, y: 540 }
  };

  var SPEAKERS = { "n": "", "a": "我", "load": "Load", "z": "左见", "c": "林创" };

  var CG_LIST = [
    { id: "first_snow", name: "初雪", scene: "办公室窗边", condition: "进入活动", image: "winter_cg_first_snow" },
    { id: "snow_walk", name: "雪地散步", scene: "室外雪景", condition: "选择 Load", image: "winter_cg_snow_walk" },
    { id: "three_dinner", name: "三人吃饺子", scene: "冬至晚餐", condition: "进入晚餐阶段", image: "winter_cg_three_dinner", no_scarf: "winter_cg_three_dinner_noscarf" },
    { id: "scarf", name: "围巾", scene: "Load 戴上围巾", condition: "送出围巾", image: "winter_cg_scarf" },
    { id: "omelet", name: "厚蛋烧", scene: "和 Load 吃冬至晚餐", condition: "送出围巾后一起吃晚餐", image: "winter_cg_omelet", no_scarf: "winter_cg_omelet_plate" },
    { id: "window_confession", name: "窗边告白", scene: "夜晚窗边", condition: "完成最终剧情", image: "winter_cg_window_confession", no_scarf: "winter_cg_window_confession" },
    { id: "next_snow", name: "下一场雪", scene: "家中", condition: "完成隐藏后日谈", image: "winter_cg_next_snow" }
  ];

  var LC_STYLES = {
    shuangmawei: { label: "双马尾", braid: "shuangmawei", done: "shuangmawei", gift: "shuangmawei", wear: "shuangmawei", final: "shuangmawei", wear_zoom: 1.5 },
    danmawei: { label: "单马尾", braid: "danmawei", done: "danmawei", gift: "danmawei", wear: "danmawei", final: "danmawei", wear_zoom: 1.5 },
    wanzi: { label: "丸子头", braid: "wanzi", done: "wanzi", gift: "wanzi", wear: "wanzi", final: "wanzi", wear_zoom: 1.0 },
    danwanzi: { label: "单丸子头", braid: "danwanzi", done: "danwanzi", gift: "danwanzi", wear: "danwanzi", final: "danwanzi", wear_zoom: 1.5 }
  };

  var DEFAULTS = {
    winter_event_started: false,
    winter_event_active: false,
    winter_stage: 0,
    winter_route_load: false,
    winter_snow_active: false,
    winter_initial_choice: "",
    winter_walk_load: false,
    winter_walk_left: false,
    winter_walk_linch: false,
    winter_meet_character: "",
    winter_load_snow_done: false,
    winter_linch_snow_done: false,
    winter_left_snow_done: false,
    winter_load_writing_done: false,
    winter_linch_writing_done: false,
    winter_left_writing_done: false,
    winter_left_ski_done: false,
    winter_left_paint_done: false,
    winter_load_writing_choice: "",
    winter_linch_writing_choice: "",
    winter_left_writing_choice: "",
    winter_left_gift_done: false,
    winter_lc_studio_done: false,
    winter_lc_studio_style: "",
    winter_left_load: false,
    winter_left_left: false,
    winter_left_linch: false,
    winter_pursuit_load_done: false,
    winter_pursuit_left_done: false,
    winter_pursuit_linch_done: false,
    winter_token_load: false,
    winter_token_left: false,
    winter_token_linch: false,
    winter_token_roll_left_stage: 0,
    winter_token_roll_linch_stage: 0,
    winter_gift_load: false,
    winter_no_gift_load: false,
    winter_dumpling_roll: false,
    winter_dumpling_load: false,
    winter_omelet_load: false,
    winter_wish_load: false,
    winter_dumpling_choice: "",
    winter_dumpling_scene_done: false,
    winter_final_cg: false,
    winter_album_unlocked: false,
    winter_afterstory_unlocked: false,
    winter_afterstory_seen: false,
    winter_three_dinner_done: false,
    winter_held_hand: false,
    winter_asked_prison: false,
    winter_prison_choice: "",
    winter_wish_choice: "",
    winter_window_choice: "",
    winter_new_tokens: [],
    winter_tracking_role: "",
    winter_abort_title: false,
    winter_title_choice: "",
    winter_quick_menu_backup: true
  };

  var P_DEFAULTS = {
    winter_cg_unlocked: [],
    winter_album_unlocked: false,
    winter_scarf_gifted: false
  };

  var STATE_KEY = "lc_h5_winter_pc_state_v1";
  var PERSIST_KEY = "lc_h5_winter_pc_persist_v1";

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return v && typeof v === "object" ? v : fallback;
    } catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  var S = Object.assign({}, DEFAULTS, loadJSON(STATE_KEY, {}));
  var P = Object.assign({}, P_DEFAULTS, loadJSON(PERSIST_KEY, {}));
  if (!Array.isArray(P.winter_cg_unlocked)) P.winter_cg_unlocked = [];
  if (!Array.isArray(S.winter_new_tokens)) S.winter_new_tokens = [];

  var Story = null;
  var autoMode = false;
  var autoTimer = null;
  var sayResolve = null;
  var currentMenuResolve = null;
  var currentHubResolve = null;
  var currentTitleResolve = null;
  var currentAlbumResolve = null;
  var currentCgPopResolve = null;
  var currentBg = "";

  var $ = function (id) { return document.getElementById(id); };
  var body = document.body;
  var stageWrap, stage, bgEl, fitEl, fitImg, spritesEl, itemEl, snowEl, dialogEl, nameEl, textEl, advanceEl;
  var choicesEl, titleEl, hubEl, albumEl, cgpopEl, topbarEl, pagebgEl, hintEl;
  var hintShown = false;

  function isPortrait() { return window.innerHeight > window.innerWidth; }

  function layout() {
    body.classList.toggle("portrait", isPortrait());
    body.classList.toggle("landscape", !isPortrait());
    var vw = window.innerWidth, vh = window.innerHeight;
    var scale, x = 0, y = 0;
    if (isPortrait()) {
      scale = vw / 1920;
      stageWrap.style.height = (1080 * scale) + "px";
      stage.style.transform = "translate(0px,0px) scale(" + scale + ")";
    } else {
      scale = Math.min(vw / 1920, vh / 1080);
      x = (vw - 1920 * scale) / 2;
      y = (vh - 1080 * scale) / 2;
      stageWrap.style.height = vh + "px";
      stage.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
    }
  }

  function saveState() { saveJSON(STATE_KEY, S); }
  function savePersistent() { saveJSON(PERSIST_KEY, P); }
  function exitToChat() {
    stopBgm();
    savePersistent();
    // Returning through history preserves the chat app's login/state. If the
    // event was opened directly (no chat referrer), fall back to its index.
    if (window.history.length > 1 && document.referrer && document.referrer.indexOf("index.html") >= 0) {
      window.history.back();
    } else {
      window.location.href = "../index.html";
    }
  }

  function setSnow(level) {
    snowEl.innerHTML = "";
    if (!level) return;
    var n = level === "heavy" ? 85 : 45;
    for (var i = 0; i < n; i++) {
      var p = document.createElement("i");
      var size = (level === "heavy" ? 2.5 : 2) + Math.random() * 4.5;
      p.style.left = (Math.random() * 100) + "%";
      p.style.width = size + "px";
      p.style.height = size + "px";
      p.style.animationDuration = ((level === "heavy" ? 4.5 : 7) + Math.random() * 7) + "s";
      p.style.animationDelay = (-Math.random() * 10) + "s";
      p.style.opacity = (0.45 + Math.random() * 0.5).toFixed(2);
      p.style.filter = level === "heavy" ? "blur(.4px)" : "none";
      snowEl.appendChild(p);
    }
  }

  function clearSprites() { spritesEl.innerHTML = ""; }
  function hideItem() { itemEl.style.display = "none"; itemEl.innerHTML = ""; }
  function hideFit() { fitEl.style.display = "none"; fitImg.removeAttribute("src"); }
  function clearStage() {
    clearSprites();
    hideItem();
    hideFit();
    bgEl.style.display = "none";
    bgEl.removeAttribute("src");
    if (pagebgEl) pagebgEl.style.backgroundImage = "none";
    setSnow(null);
    currentBg = "";
  }

  function setBg(name) {
    if (!name || name === "winter_gift_backdrop" || name === "winter_studio_gift_backdrop") {
      bgEl.style.display = "none";
      bgEl.removeAttribute("src");
      currentBg = "";
      return;
    }
    var src = IMG[name] || name;
    bgEl.src = src;
    bgEl.style.display = "block";
    currentBg = name;
    if (pagebgEl) pagebgEl.style.backgroundImage = "url('" + src + "')";
  }

  function setScene(name, snow, transition) {
    clearStage();
    setBg(name);
    setSnow(snow);
  }

  function cgImage(id) {
    var item = null;
    for (var i = 0; i < CG_LIST.length; i++) if (CG_LIST[i].id === id) item = CG_LIST[i];
    if (!item) return "";
    if (item.no_scarf && !S.winter_gift_load) return item.no_scarf;
    return item.image;
  }

  function unlockCg(id) {
    if (!P.winter_cg_unlocked) P.winter_cg_unlocked = [];
    if (P.winter_cg_unlocked.indexOf(id) < 0) P.winter_cg_unlocked.push(id);
    savePersistent();
  }
  function unlockAlbum() {
    S.winter_album_unlocked = true;
    P.winter_album_unlocked = true;
    savePersistent();
  }

  function showItem(name) {
    itemEl.innerHTML = "";
    var im = document.createElement("img");
    im.src = IMG[name] || name;
    im.alt = "";
    itemEl.appendChild(im);
    itemEl.style.display = "block";
  }

  function positionSprite(im, transformName) {
    var tr = TR[transformName];
    if (!tr) tr = { z: 1, ax: 0, ay: 0, x: 0, y: 0 };
    var src = im.getAttribute("data-src") || "";
    var rel = src;
    var dims = window.WPDIMS ? window.WPDIMS[rel] : null;
    if (!dims) {
      // Natural dimensions fallback; the precomputed map covers all game assets.
      im.onload = function () {
        im.onload = null;
        var w = im.naturalWidth, h = im.naturalHeight;
        applySprite(im, tr, w, h);
      };
      return;
    }
    applySprite(im, tr, dims[0], dims[1]);
  }
  function applySprite(im, tr, w, h) {
    var dw = w * tr.z, dh = h * tr.z;
    im.style.width = dw + "px";
    im.style.height = dh + "px";
    im.style.left = (tr.x - tr.ax * dw) + "px";
    im.style.top = (tr.y - tr.ay * dh) + "px";
  }

  function showImage(name, opts) {
    opts = opts || {};
    var at = opts.at_list && opts.at_list.length ? opts.at_list[0] : null;
    var tag = opts.tag || name.split(" ")[0];

    if (name === "snowball") {
      var old = spritesEl.querySelector('[data-tag="snowball"]');
      if (old) old.remove();
      var b = document.createElement("img");
      b.src = IMG[name];
      b.alt = "";
      b.dataset.tag = "snowball";
      b.dataset.src = IMG[name];
      b.style.cssText = "width:180px;height:auto;left:800px;top:780px;opacity:0;animation:wpThrow 0.9s ease-out forwards;";
      spritesEl.appendChild(b);
      return;
    }

    var existing = spritesEl.querySelector('[data-tag="' + tag + '"]');
    if (existing) existing.remove();
    var im = document.createElement("img");
    var src = IMG[name] || name;
    im.src = src;
    im.alt = "";
    im.dataset.tag = tag;
    im.dataset.src = src;
    spritesEl.appendChild(im);

    var transform = at;
    if (!transform) {
      if (name === "load front1_smile") transform = "front_l";
      else if (name.indexOf("cgzjx") === 0) transform = "cg_full";
      else if (name === "xh") transform = "full";
      else transform = "cg_full";
    }
    if (transform === "throw_snowball") {
      im.style.cssText = "width:180px;height:auto;left:800px;top:780px;";
      return;
    }
    if (transform === "full") {
      im.style.left = "0px";
      im.style.top = "0px";
      im.style.width = "1920px";
      im.style.height = "1080px";
      im.style.objectFit = "fill";
      return;
    }
    positionSprite(im, transform);
  }

  function hideImage(tag) {
    var nodes = spritesEl.querySelectorAll('[data-tag]');
    for (var i = 0; i < nodes.length; i++) if (nodes[i].dataset.tag === tag) nodes[i].remove();
  }

  function showFitCg(name, backdrop) {
    clearSprites();
    hideItem();
    bgEl.style.display = "none";
    bgEl.removeAttribute("src");
    currentBg = "";
    setSnow(null);
    fitImg.src = IMG[name] || name;
    fitEl.style.display = "block";
    if (pagebgEl) pagebgEl.style.backgroundImage = "url('" + fitImg.src + "')";
  }

  function showLoadGift() {
    clearStage();
    setBg("kt3");
    var im = document.createElement("img");
    var src = IMG["winter_gift_load"];
    im.src = src;
    im.alt = "";
    im.dataset.tag = "winter_gift_load";
    im.dataset.src = src;
    spritesEl.appendChild(im);
    applySprite(im, TR.gift_load, window.WPDIMS[src][0], window.WPDIMS[src][1]);
    if (pagebgEl) pagebgEl.style.backgroundImage = "url('" + src + "')";
  }

  function lcStyleData() {
    return LC_STYLES[S.winter_lc_studio_style] || null;
  }
  function lcStudioImage(key) {
    var d = lcStyleData();
    if (!d) return "";
    return "winter_lc_studio_" + key + "_" + d[key];
  }
  function lcStudioWearZoom() {
    var d = lcStyleData();
    return d ? d.wear_zoom : 1.5;
  }
  function lcStudioCgScene(name, zoom, backdrop) {
    if (!name) return;
    showFitCg(name, backdrop);
  }
  function lcStudioSpriteScene(name) {
    if (!name) return;
    setScene("winter_bg_art_studio", null, false);
    showImage(name, { at_list: ["winter_lc_studio_sprite_center"] });
  }

  function tokenChance(stage) {
    var walks = 0;
    if (S.winter_walk_load) walks++;
    if (S.winter_walk_left) walks++;
    if (S.winter_walk_linch) walks++;
    if (stage >= 4) return 1.0;
    if (stage === 3) return Math.min(1.0, 0.70 + 0.10 * walks);
    if (stage === 2) return Math.min(0.60, 0.40 + 0.10 * walks);
    return 0.30;
  }
  function tokenTry(role, stage) {
    var got, done, roll;
    if (role === "left") { got = "winter_token_left"; done = "winter_walk_left"; roll = "winter_token_roll_left_stage"; }
    else if (role === "linch") { got = "winter_token_linch"; done = "winter_walk_linch"; roll = "winter_token_roll_linch_stage"; }
    else return false;
    if (S[got] || !S[done]) return false;
    if (Number(S[roll] || 0) >= stage) return false;
    S[roll] = stage;
    if (stage >= 4 || Math.random() < tokenChance(stage)) {
      S[got] = true;
      savePersistent();
      return true;
    }
    return false;
  }
  function tryTokensForStage(stage) {
    var out = [];
    if (tokenTry("left", stage)) out.push("left");
    if (tokenTry("linch", stage)) out.push("linch");
    return out;
  }
  function tokenStatusText() {
    return "信物：左见苹果项链（" + (S.winter_token_left ? "已获得" : "未获得") +
      "） · 林创定制发卡（" + (S.winter_token_linch ? "已获得" : "未获得") + "）";
  }
  function trackingRoleFor(target) {
    if (target !== "load" && S.winter_left_load && !S.winter_pursuit_load_done) return "load";
    if (target !== "left" && S.winter_left_left && !S.winter_pursuit_left_done) {
      if (Math.random() < 0.5) return "left";
    }
    if (target !== "linch" && S.winter_left_linch && !S.winter_pursuit_linch_done) {
      if (Math.random() < 0.5) return "linch";
    }
    return "";
  }

  /* ----- dialogue / choice primitives ----- */
  function clearAuto() {
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
  }
  function scheduleAuto(text) {
    clearAuto();
    if (!autoMode) return;
    var ms = Math.min(6500, 1400 + String(text).length * 26);
    autoTimer = setTimeout(function () { autoTimer = null; advance(); }, ms);
  }
  function advance() {
    if (sayResolve) {
      clearAuto();
      var r = sayResolve;
      sayResolve = null;
      r();
    }
  }
  function showHintOnce() {
    if (hintShown || !hintEl || !isPortrait()) return;
    hintShown = true;
    hintEl.classList.add("show");
    setTimeout(function () { hintEl.classList.remove("show"); }, 5000);
  }
  function say(who, text) {
    clearAuto();
    showHintOnce();
    choicesEl.classList.remove("open");
    dialogEl.style.visibility = "visible";
    nameEl.textContent = SPEAKERS[who] || "";
    textEl.textContent = text;
    return new Promise(function (resolve) {
      sayResolve = resolve;
      scheduleAuto(text);
    });
  }
  function menu(options) {
    clearAuto();
    if (sayResolve) { var r = sayResolve; sayResolve = null; r(); }
    dialogEl.style.visibility = "hidden";
    currentMenuResolve = null;
    choicesEl.innerHTML = "";
    options.forEach(function (label, idx) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "wp-choice";
      b.textContent = label;
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        choicesEl.classList.remove("open");
        dialogEl.style.visibility = "visible";
        var rr = currentMenuResolve;
        currentMenuResolve = null;
        if (rr) rr(idx);
      });
      choicesEl.appendChild(b);
    });
    choicesEl.classList.add("open");
    return new Promise(function (resolve) { currentMenuResolve = resolve; });
  }

  /* ----- title / album / hub ----- */
  function showTitle() {
    stopBgm();
    closeAllOverlaysExcept(titleEl);
    topbarEl.classList.add("hide");
    titleEl.classList.add("open");
    return new Promise(function (resolve) {
      currentTitleResolve = resolve;
    });
  }
  function hideTitle() {
    titleEl.classList.remove("open");
    currentTitleResolve = null;
    topbarEl.classList.remove("hide");
  }
  function finishTitle(choice) {
    S.winter_title_choice = choice;
    var r = currentTitleResolve;
    currentTitleResolve = null;
    hideTitle();
    if (r) r();
  }

  function albumImage(item) {
    if (!P.winter_cg_unlocked || P.winter_cg_unlocked.indexOf(item.id) < 0) return "";
    var img = item.image;
    if (item.no_scarf && !S.winter_gift_load) img = item.no_scarf;
    return IMG[img] || "";
  }
  function showAlbum() {
    closeAllOverlaysExcept(albumEl);
    topbarEl.classList.add("hide");
    var cards = CG_LIST.map(function (item) {
      var src = albumImage(item);
      var unlocked = !!src;
      return '<div class="wp-album-item' + (unlocked ? '' : ' locked') + '" data-cg="' + item.id + '">' +
        '<div class="wp-album-thumb">' +
        (unlocked ? '<img loading="lazy" src="' + src + '" alt="">' : '<span class="locked-label">未解锁</span>') +
        '</div><div class="wp-album-meta"><div class="wp-album-name">' + item.name + '</div>' +
        '<div class="wp-album-cond">' + item.scene + ' · ' + item.condition + '</div></div></div>';
    }).join("");
    albumEl.innerHTML = '<div class="wp-album-card">' +
      '<div class="wp-album-head"><b>冬至限定相册</b><button type="button" class="wp-close" id="wp-album-close">返回</button></div>' +
      '<div class="wp-album-sub">已解锁 CG 会跨存档保留。点击已解锁的 CG 可以放大查看。</div>' +
      '<div class="wp-album-grid">' + cards + '</div></div>';
    albumEl.classList.add("open");
    albumEl.querySelectorAll(".wp-album-item:not(.locked)").forEach(function (el) {
      el.addEventListener("click", function () { openCgPop(el.dataset.cg); });
    });
    var closeBtn = $("wp-album-close");
    if (closeBtn) closeBtn.addEventListener("click", function () { finishAlbum(); });
    return new Promise(function (resolve) { currentAlbumResolve = resolve; });
  }
  function finishAlbum() {
    var r = currentAlbumResolve;
    currentAlbumResolve = null;
    albumEl.classList.remove("open");
    topbarEl.classList.remove("hide");
    if (r) r();
  }
  function openCgPop(id) {
    var item = null;
    for (var i = 0; i < CG_LIST.length; i++) if (CG_LIST[i].id === id) item = CG_LIST[i];
    if (!item) return;
    var src = albumImage(item);
    if (!src) return;
    cgpopEl.innerHTML = '<div class="wp-cgpop-card">' +
      '<img class="wp-cgpop-img" src="' + src + '" alt="">' +
      '<div class="wp-cgpop-foot"><span>' + item.name + ' · ' + item.scene + '</span>' +
      '<button type="button" class="wp-close" id="wp-cgpop-close">关闭</button></div></div>';
    cgpopEl.classList.add("open");
    var b = $("wp-cgpop-close");
    if (b) b.addEventListener("click", function () { cgpopEl.classList.remove("open"); });
  }
  function showHub(stage) {
    closeAllOverlaysExcept(hubEl);
    topbarEl.classList.add("hide");
    setHubStage(stage);
    var title = "", sub = "", note = "", opts = [];
    if (stage === 2) {
      title = "冬至 · 一起看雪";
      sub = "第二阶段：一起看雪。选择去找谁，进入对应角色的专属场景。";
      note = "完成看雪事件后，对应选项会关闭；已获得的信物不会重复发放。画板/雪地/玻璃的写字 CG 根据所选内容出现。";
      opts = [
        { key: "walk_load", label: "去找 Load", desc: "和 Load 看雪，回到办公室窗边，在蒙雾的玻璃上留下冬至的字。", done: S.winter_load_snow_done || S.winter_walk_load, enabled: true },
        { key: "walk_linch", label: "去找林创", desc: "在林创画室的画板上画画或写字，画完之后直接接上编发/礼物互动。", done: S.winter_linch_snow_done || S.winter_walk_linch, enabled: true },
        { key: "walk_left", label: "去找左见", desc: "先去酒吧门口和左见集合，再和他去滑雪、画画、在雪地上写字；画画后会送他冬至礼物。", done: S.winter_left_snow_done || S.winter_walk_left, enabled: true },
        { key: "home", label: "回家", desc: "回到家，直接进入晚餐阶段。", done: false, enabled: true }
      ];
    } else if (stage === 3) {
      title = "冬至 · 晚餐"; sub = "第三阶段：晚餐。Load 在等你入座。";
      note = "三人晚餐特别篇需要先和左见、林创都看过雪；Load 专属晚餐仍可单独进行。";
      opts = [
        { key: "dinner_load", label: "和 Load 吃冬至晚餐", desc: "厚蛋烧、饺子、围巾……Load 已经把餐桌准备好了。", done: false, enabled: true },
        { key: "three_dinner", label: "三人晚餐（特别篇）", desc: "左见和林创也来了。需先完成两人的看雪事件。", done: S.winter_three_dinner_done, enabled: !!(S.winter_walk_left && S.winter_walk_linch) }
      ];
    } else if (stage === 4) {
      title = "冬至 · 夜晚"; sub = "第四阶段：夜晚。晚餐结束了，窗外又重新下起雪来。";
      note = "最后阶段：进入窗边剧情后，会触发最终 CG 并解锁冬至限定相册。";
      opts = [
        { key: "final_window", label: "走到窗边", desc: "进入最终窗边告白剧情。之后无法回到晚餐阶段。", done: false, enabled: true }
      ];
    } else {
      title = "冬至 · 尾声"; sub = "主线已经完成。雪停之前，还可以再看看这个家。";
      note = "相册 CG 解锁记录会跨存档保留；活动阶段与对话进度保存在当前存档。";
      opts = [
        { key: "album", label: "打开冬至相册", desc: "查看本次冬至已经解锁的 CG。", done: false, enabled: !!P.winter_album_unlocked },
        { key: "afterstory", label: "隐藏后日谈：下一场雪", desc: "回到家中，发现桌上的小盒子。", done: S.winter_afterstory_seen, enabled: !!S.winter_afterstory_unlocked && !S.winter_afterstory_seen }
      ];
    }
    var html = '<div class="wp-hub-card"><div class="wp-hub-title">' + title + '</div>' +
      '<div class="wp-hub-subtitle">' + sub + '</div>' +
      '<div class="wp-hub-status">' + tokenStatusText() + '</div>';
    opts.forEach(function (o) {
      var disabled = !o.enabled || !!o.done;
      html += '<button type="button" class="wp-hub-option' + (disabled ? ' disabled' : '') + '" data-key="' + o.key + '"' + (disabled ? ' disabled' : '') + '>' +
        '<div class="wp-hub-line"><span class="wp-hub-label">' + o.label + '</span>' +
        (o.done ? '<span class="wp-hub-done">已完成</span>' : '') + '</div>' +
        '<div class="wp-hub-desc">' + o.desc + '</div></button>';
    });
    html += '<div class="wp-hub-note">' + note + '</div>' +
      '<button type="button" class="wp-hub-exit" id="wp-hub-exit">暂时离开（返回主页）</button></div>';
    hubEl.innerHTML = html;
    hubEl.classList.add("open");
    saveState();
    hubEl.querySelectorAll(".wp-hub-option:not(.disabled)").forEach(function (el) {
      el.addEventListener("click", function () {
        var key = el.dataset.key;
        hubEl.classList.remove("open");
        topbarEl.classList.remove("hide");
        var rr = currentHubResolve;
        currentHubResolve = null;
        if (rr) rr(key);
      });
    });
    var ex = $("wp-hub-exit");
    if (ex) ex.addEventListener("click", function () {
      hubEl.classList.remove("open");
      var rr = currentHubResolve;
      currentHubResolve = null;
      if (rr) rr("exit");
    });
    return new Promise(function (resolve) { currentHubResolve = resolve; });
  }
  function setHubStage(stage) {
    var bg = { 2: "winter_bg_office_snow", 3: "winter_bg_office_evening", 4: "winter_bg_office_dark_snow", 5: "winter_bg_office_dawn" }[stage] || "winter_bg_office_dawn";
    setScene(bg, stage === 5 ? null : "light", false);
    hubEl.style.backgroundImage = "url('" + (IMG[bg] || "") + "')";
  }

  function closeAllOverlaysExcept(which) {
    [titleEl, hubEl, albumEl, cgpopEl].forEach(function (el) {
      if (el !== which) el.classList.remove("open");
    });
    choicesEl.classList.remove("open");
  }

  /* ----- story engine ----- */
  function callLabel(name) {
    if (!Story || typeof Story[name] !== "function") {
      console.error("Missing story label:", name);
      return Promise.resolve();
    }
    return Story[name]();
  }

  var W = {
    say: say,
    menu: menu,
    call: callLabel,
    showTitle: showTitle,
    showAlbum: showAlbum,
    setScene: setScene,
    showImage: showImage,
    hideImage: hideImage,
    showFitCg: showFitCg,
    cgScene: function (id, transition) { setScene(cgImage(id), null, transition); },
    showLoadGift: showLoadGift,
    unlockCg: unlockCg,
    unlockAlbum: unlockAlbum,
    tokenTry: tokenTry,
    tryTokensForStage: tryTokensForStage,
    tokenStatusText: tokenStatusText,
    trackingRoleFor: trackingRoleFor,
    showItem: showItem,
    hideItem: hideItem,
    lcStudioImage: lcStudioImage,
    lcStudioWearZoom: lcStudioWearZoom,
    lcStudioCgScene: lcStudioCgScene,
    lcStudioSpriteScene: lcStudioSpriteScene,
    clearLayer: clearStage,
    setSnow: setSnow,
    playSound: function (path) {
      try {
        var a = new Audio("assets/audio/" + String(path).split("/").pop());
        a.volume = 0.8;
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function () {});
      } catch (e) {}
    },
    playMusic: playBgm,
    stopMusic: stopBgm,
    currentMusic: function () { return bgmName; },
    pause: function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); },
    vpunch: function () {},
    withStatement: function () {}
  };

  function hubLoop() {
    function next() {
      var stage = S.winter_stage;
      if (stage < 2) { stage = 2; S.winter_stage = 2; }
      if (stage === 3 || stage === 4) {
        setHubStage(stage);
        var tokens = W.tryTokensForStage(stage);
        if (tokens.length) {
          S.winter_new_tokens = tokens;
          saveState();
          return callLabel("winter_token_arrivals").then(function () { return showHub(stage); }).then(handle);
        }
      }
      return showHub(stage).then(handle);
    }
    function handle(choice) {
      if (choice === "exit") { saveState(); exitToChat(); return Promise.resolve(); }
      var stage = S.winter_stage;
      if (stage === 2) {
        if (choice === "walk_load" || choice === "walk_linch" || choice === "walk_left") {
          var target = choice.slice(5);
          var role = trackingRoleFor(target);
          S.winter_tracking_role = role;
          if (role) {
            return callLabel("winter_tracking_" + role).then(function () { return next(); });
          }
          var label = choice === "walk_load" ? "winter_load_snow_walk" : (choice === "walk_linch" ? "winter_linch_snow" : "winter_left_snow");
          return callLabel(label).then(function () { return next(); });
        }
        if (choice === "home") {
          return callLabel("winter_load_bedroom_wish").then(function () { return next(); });
        }
      } else if (stage === 3) {
        if (choice === "dinner_load") return callLabel("winter_load_dinner").then(function () { return next(); });
        if (choice === "three_dinner") return callLabel("winter_three_dinner_scene").then(function () { return next(); });
      } else if (stage === 4) {
        if (choice === "final_window") return callLabel("winter_load_final").then(function () { return next(); });
      } else if (stage === 5) {
        if (choice === "album") return showAlbum().then(function () { return next(); });
        if (choice === "afterstory") return callLabel("winter_load_afterstory").then(function () { return next(); });
      }
      return next();
    }
    return next();
  }

  function startFresh() {
    S.winter_event_active = true;
    S.winter_abort_title = false;
    S.winter_title_choice = "";
    S.winter_new_tokens = [];
    S.winter_tracking_role = "";
    setScene("winter_bg_office_evening_snow", null, false);
    return callLabel("winter_load_intro").then(function () {
      if (S.winter_abort_title) {
        S.winter_abort_title = false;
        S.winter_event_active = false;
        exitToChat();
        return;
      }
      S.winter_route_load = true;
      S.winter_snow_active = true;
      if (S.winter_stage < 2) S.winter_stage = 2;
      return hubLoop();
    });
  }

  function boot() {
    stageWrap = $("wp-stage-wrap");
    stage = $("wp-stage");
    bgEl = $("wp-bg");
    fitEl = $("wp-fit");
    fitImg = $("wp-fit-img");
    spritesEl = $("wp-sprites");
    itemEl = $("wp-item");
    snowEl = $("wp-snow");
    dialogEl = $("wp-dialog");
    nameEl = $("wp-name");
    textEl = $("wp-text");
    advanceEl = $("wp-advance");
    choicesEl = $("wp-choices");
    titleEl = $("wp-title");
    hubEl = $("wp-hub");
    albumEl = $("wp-album");
    cgpopEl = $("wp-cgpop");
    topbarEl = $("wp-topbar");
    pagebgEl = $("wp-pagebg");
    hintEl = $("wp-hint");

    layout();
    window.addEventListener("resize", layout);
    setSnow(null);

    var startBtn = $("wp-title-start");
    var cancelBtn = $("wp-title-cancel");
    if (startBtn) startBtn.addEventListener("click", function (e) { e.stopPropagation(); finishTitle("start"); });
    if (cancelBtn) cancelBtn.addEventListener("click", function (e) { e.stopPropagation(); finishTitle("cancel"); });

    var backBtn = $("wp-back");
    if (backBtn) backBtn.addEventListener("click", function (e) { e.stopPropagation(); exitToChat(); });
    var autoBtn = $("wp-auto");
    if (autoBtn) autoBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      autoMode = !autoMode;
      autoBtn.classList.toggle("on", autoMode);
      autoBtn.textContent = autoMode ? "自动中" : "自动";
      if (autoMode && sayResolve) scheduleAuto(textEl.textContent);
      if (!autoMode) clearAuto();
    });

    function tapAdvance(e) {
      if (e.target.closest && e.target.closest("button")) return;
      if (titleEl.classList.contains("open") || hubEl.classList.contains("open") ||
          albumEl.classList.contains("open") || cgpopEl.classList.contains("open") ||
          choicesEl.classList.contains("open")) return;
      advance();
    }
    stageWrap.addEventListener("click", tapAdvance);
    dialogEl.addEventListener("click", tapAdvance);

    Story = window.WinterStoryFactory(S, P, W);
    if (S.winter_event_started) {
      S.winter_route_load = true;
      S.winter_snow_active = true;
      if (S.winter_stage < 2) S.winter_stage = 2;
      closeAllOverlaysExcept(null);
      hubLoop();
    } else {
      startFresh();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
