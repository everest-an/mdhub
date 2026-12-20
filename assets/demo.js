/* MDHUB hero product tour: auto-playing UI demo with scene tabs (zero dependencies) */
(function () {
  "use strict";
  const demo = document.getElementById("heroDemo");
  const viewport = document.getElementById("demoViewport");
  const canvas = document.getElementById("demoCanvas");
  const progress = document.getElementById("demoProgress");
  const crumb = document.getElementById("demoCrumb");
  if (!demo || !viewport || !canvas) return;

  const BASE_W = 760;
  const BASE_H = 586;
  const DURATION = 4800;
  const LABELS = ["文档协作", "版本对比", "审阅发布", "AI 问答"];
  const tabs = Array.from(demo.querySelectorAll("[data-demo-tab]"));
  const panels = Array.from(demo.querySelectorAll("[data-scene-panel]"));
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let index = 0;
  let timer = null;
  let stateTimers = [];
  let remaining = DURATION;
  let startedAt = 0;
  let paused = false;

  // Scale the fixed 760px design canvas to fit its container (keeps layout pixel-accurate).
  function resize() {
    const w = viewport.clientWidth || BASE_W;
    const scale = w / BASE_W;
    canvas.style.transform = "scale(" + scale + ")";
    viewport.style.height = Math.round(BASE_H * scale) + "px";
  }
  window.addEventListener("resize", resize);
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(viewport);
  resize();

  function clearStateTimers() {
    stateTimers.forEach((t) => clearTimeout(t));
    stateTimers = [];
  }

  function restartProgress() {
    if (!progress) return;
    progress.classList.remove("run");
    progress.style.animationDuration = DURATION + "ms";
    if (!reduced) {
      void progress.offsetWidth;
      progress.classList.add("run");
    }
  }

  function applyScene(i) {
    index = i;
    canvas.dataset.scene = String(i);
    panels.forEach((p, n) => p.classList.toggle("active", n === i));
    tabs.forEach((t, n) => {
      const on = n === i;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (crumb) crumb.textContent = LABELS[i];
    demo.classList.remove("demo-approved", "demo-published", "demo-answered");
    clearStateTimers();
    if (reduced) {
      if (i === 2) demo.classList.add("demo-approved", "demo-published");
      if (i === 3) demo.classList.add("demo-answered");
      return;
    }
    if (i === 2) {
      stateTimers.push(setTimeout(() => demo.classList.add("demo-approved"), 1600));
      stateTimers.push(setTimeout(() => demo.classList.add("demo-published"), 3100));
    } else if (i === 3) {
      stateTimers.push(setTimeout(() => demo.classList.add("demo-answered"), 1100));
    }
  }

  function startTimer() {
    clearTimeout(timer);
    timer = null;
    if (reduced || paused) return;
    startedAt = performance.now();
    timer = setTimeout(() => {
      remaining = DURATION;
      goTo((index + 1) % LABELS.length);
    }, remaining);
  }

  function goTo(i) {
    remaining = DURATION;
    clearTimeout(timer);
    timer = null;
    applyScene((i + LABELS.length) % LABELS.length);
    restartProgress();
    startTimer();
  }

  function pause() {
    if (reduced || paused) return;
    paused = true;
    demo.classList.add("paused");
    if (timer) {
      clearTimeout(timer);
      timer = null;
      remaining = Math.max(500, remaining - (performance.now() - startedAt));
    }
  }

  function resume() {
    if (reduced || !paused) return;
    paused = false;
    demo.classList.remove("paused");
    startTimer();
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => goTo(Number(tab.dataset.demoTab) || 0));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const next = (index + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      goTo(next);
      tabs[next].focus();
    });
  });

  demo.addEventListener("mouseenter", pause);
  demo.addEventListener("mouseleave", resume);
  demo.addEventListener("focusin", pause);
  demo.addEventListener("focusout", (e) => {
    if (!demo.contains(e.relatedTarget)) resume();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
    else resume();
  });

  applyScene(0);
  restartProgress();
  startTimer();
})();
