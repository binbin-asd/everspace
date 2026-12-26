(function () {
  "use strict";

  var SPEAKERS = { "n": "", "a": "我", "load": "Load" };

  var STORY = [
    ["n", "门终于关上了。"],
    ["n", "L站在玄关，确认两人的脚步声渐渐远去，才转身看向我。"],
    ["load", "呼……总算只剩我们两个了。"],
    ["a", "你刚才不是还聊得挺开心的吗？"],
    ["load", "嗯，作为东道主，总得好好招待客人吧。"],
    ["n", "他走到我身边，轻轻拉住我的袖口。"],
    ["load", "不过，刚才你有好几次都没听见我说话。"],
    ["a", "有吗？"],
    ["load", "有哦。我记得很清楚。"],
    ["n", "他笑着看了我一会儿。"],
    ["load", "接下来，能把时间留给我了吗？"],

    ["cg", 1],
    ["n", "L端来一小锅热气腾腾的火锅，在我面前坐下。"],
    ["load", "刚才吃饱了吗？"],
    ["a", "差不多了。"],
    ["load", "那……应该还放得下一点甜的东西吧？"],
    ["a", "你还准备了别的？"],
    ["n", "他双手收在胸前，目光落在冒着热气的小锅上。"],
    ["load", "嗯。其实，晚饭结束以后，我还想单独给你做点东西。"],

    ["cg", 2],
    ["a", "等一下，你该不会从一开始就在等他们走吧？"],
    ["n", "L眨了眨眼睛。"],
    ["load", "……这么明显吗？"],
    ["a", "真的啊？"],
    ["load", "也没有一直在想。"],
    ["n", "他移开视线，过了一会儿，又偷偷看向我。"],
    ["load", "只是刚才有一点吃醋。你一直在和他们聊天，我也想和你说说话。"],
    ["load", "所以，给我一个补偿的机会，好不好？"],

    ["cg", 3],
    ["n", "见我点头，L的嘴角终于扬了起来。"],
    ["load", "那就约好了。接下来的时间，只陪我一个人。"],
    ["a", "你今天怎么这么黏人呀？"],
    ["load", "今天才发现吗？"],
    ["n", "他轻轻笑了一声。"],
    ["load", "我一直都很想和你单独待着。"],
    ["load", "对了，你先坐一会儿。我很快就回来。"],

    ["cg", 4],
    ["n", "过了一会儿，L穿着围裙走了出来。"],
    ["n", "白色的围裙系在深色衣服外面，胸前还打了一个小小的蝴蝶结。"],
    ["load", "铛铛。今天的饭后甜点是厚蛋烧。"],
    ["a", "火锅都吃完了，你还特意给我做这个？"],
    ["load", "嗯。刚才人多，都没找到机会。"],
    ["n", "他把刚出锅的厚蛋烧切成整齐的小块，露出里面层层叠叠的金黄色。"],
    ["load", "我加了一点糖。记得你喜欢甜一些的口味，希望这次也合你的胃口。"],
    ["n", "他夹起一小块，仔细吹了吹。"],
    ["load", "来，张嘴。"],

    ["cg", 5],
    ["n", "我张开嘴，吃下了他递来的厚蛋烧。"],
    ["n", "温热的蛋香在嘴里散开，软软的，还带着一点甜味。"],
    ["a", "好吃！"],
    ["n", "L的眼睛一下子弯了起来，脸颊也染上了淡淡的红色。"],
    ["load", "真的？那再吃一块。"],
    ["n", "我忍不住笑着问他。"],
    ["a", "你自己不尝尝吗？"],
    ["load", "唔……那你也喂我一次，好不好？"],
    ["n", "我夹起一块厚蛋烧，递到他嘴边。"],
    ["n", "L乖乖吃了下去。"],
    ["n", "他又夹起一块，递到我嘴边，眼睛始终望着我。"],
    ["load", "还想吃吗？剩下的都是你的。"],
    ["a", "那你呢？"],
    ["load", "我这样看着你吃，也很开心。"],

    ["base"],
    ["n", "他停了一下，声音轻轻的。"],
    ["load", "……不过，明天也陪我一起吃饭，好吗？"],
    ["n", "我点点头。"],
    ["n", "L笑得更开心了。"],
    ["load", "嗯，约定了。"],

    ["end"]
  ];

  var el = {
    bg: document.getElementById("hp-bg"),
    cg: document.getElementById("hp-cg"),
    sprite: document.getElementById("hp-sprite"),
    dialog: document.getElementById("hp-dialog"),
    name: document.getElementById("hp-name"),
    text: document.getElementById("hp-text"),
    advance: document.getElementById("hp-advance"),
    title: document.getElementById("hp-title"),
    end: document.getElementById("hp-end"),
    auto: document.getElementById("hp-auto")
  };

  var idx = 0;
  var showingText = false;
  var autoMode = false;
  var autoTimer = null;

  // Preload the CGs/background so transitions do not flash.
  ["bg.jpg", "load_scarf.png", "cg1.png", "cg2.png", "cg3.png", "cg4.png", "cg5.png"].forEach(function (src) {
    var image = new Image();
    image.src = src;
  });

  function lockLandscape() {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.lock === "function") {
        window.AndroidBridge.lock("landscape");
      }
    } catch (e) {}
  }

  function goBack() {
    try {
      if (window.history.length > 1 && document.referrer && document.referrer.indexOf("index.html") >= 0) {
        window.history.back();
        return;
      }
    } catch (e) {}
    window.location.href = "../index.html";
  }

  function showBase() {
    el.bg.style.display = "block";
    el.sprite.style.display = "block";
    el.cg.style.display = "none";
  }

  function showCg(n) {
    el.bg.style.display = "none";
    el.sprite.style.display = "none";
    el.cg.src = "cg" + n + ".png?v=9";
    el.cg.style.display = "block";
  }

  function finish() {
    showingText = false;
    stopAuto();
    el.dialog.style.display = "none";
    el.end.classList.add("open");
  }

  function showCurrent() {
    while (idx < STORY.length) {
      var step = STORY[idx];
      var type = step[0];
      if (type === "cg") {
        showCg(step[1]);
        idx += 1;
        continue;
      }
      if (type === "base") {
        showBase();
        idx += 1;
        continue;
      }
      if (type === "end") {
        idx += 1;
        finish();
        return;
      }
      showingText = true;
      var name = SPEAKERS[type] || "";
      el.name.textContent = name;
      el.name.style.display = name ? "block" : "none";
      el.text.textContent = step[1];
      el.dialog.style.display = "block";
      return;
    }
    finish();
  }

  function advance() {
    if (!showingText) return;
    idx += 1;
    showingText = false;
    showCurrent();
  }

  function startStory() {
    idx = 0;
    showingText = false;
    stopAuto();
    el.title.classList.remove("open");
    el.end.classList.remove("open");
    el.dialog.style.display = "none";
    showBase();
    showCurrent();
  }

  function startAuto() {
    if (autoTimer) return;
    autoMode = true;
    if (el.auto) el.auto.textContent = "停止";
    autoTimer = setInterval(function () {
      if (showingText) advance();
    }, 2600);
  }

  function stopAuto() {
    autoMode = false;
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    if (el.auto) el.auto.textContent = "自动";
  }

  function toggleAuto() {
    if (autoMode) stopAuto();
    else startAuto();
  }

  document.getElementById("hp-start").addEventListener("click", function (e) {
    e.preventDefault();
    startStory();
  });
  document.getElementById("hp-title-back").addEventListener("click", function (e) {
    e.preventDefault();
    goBack();
  });
  document.getElementById("hp-back").addEventListener("click", function (e) {
    e.preventDefault();
    goBack();
  });
  document.getElementById("hp-auto").addEventListener("click", function (e) {
    e.preventDefault();
    e.stopPropagation();
    toggleAuto();
  });
  document.getElementById("hp-replay").addEventListener("click", function (e) {
    e.preventDefault();
    startStory();
  });
  document.getElementById("hp-end-back").addEventListener("click", function (e) {
    e.preventDefault();
    goBack();
  });
  el.dialog.addEventListener("click", function (e) {
    e.preventDefault();
    advance();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
      e.preventDefault();
      advance();
    } else if (e.key === "Escape") {
      goBack();
    }
  });

  lockLandscape();
  showBase();
  el.dialog.style.display = "none";
})();
