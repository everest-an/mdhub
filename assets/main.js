(function () {
  "use strict";

  // Mobile navigation
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  // Hero product mockup tabs
  const tabs = Array.from(document.querySelectorAll(".panel-tabs button"));
  const panels = Array.from(document.querySelectorAll(".mock-side-right .panel"));
  function selectTab(name) {
    tabs.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === name)));
    panels.forEach((p) => p.classList.toggle("active", p.dataset.panel === name));
  }
  tabs.forEach((b) => b.addEventListener("click", () => selectTab(b.dataset.tab)));

  // Toast helper
  let toastEl = document.querySelector(".toast");
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    toastEl.setAttribute("role", "status");
    document.body.appendChild(toastEl);
  }
  let toastTimer;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  // Version timeline demo
  const versionData = {
    v1: {
      title: "版本 v1 · 初稿",
      meta: "2 天前 · 林晓 创建 · 自动保存",
      status: "已归档",
      statusClass: "chip gray",
      lines: [
        { t: "same", text: "# 2026 Q3 客户交付手册" },
        { t: "same", text: "" },
        { t: "same", text: "## 交付范围" },
        { t: "same", text: "包含初始化、培训与上线支持三部分。" },
        { t: "same", text: "" },
        { t: "same", text: "## 关键里程碑" },
        { t: "same", text: "- 第 1 周：环境准备" },
        { t: "same", text: "- 第 2 周：数据迁移" }
      ],
      action: "恢复到此版本"
    },
    v2: {
      title: "版本 v2 · 运营补充",
      meta: "昨天 16:20 · 陈默 编辑 · 自动快照",
      status: "草稿",
      statusClass: "chip amber",
      lines: [
        { t: "same", text: "## 关键里程碑" },
        { t: "same", text: "- 第 1 周：环境准备" },
        { t: "del", text: "- 第 2 周：数据迁移" },
        { t: "add", text: "- 第 2 周：数据迁移与权限核对" },
        { t: "add", text: "- 第 3 周：关键用户培训（新增）" },
        { t: "same", text: "- 第 4 周：试运行与验收" }
      ],
      action: "恢复到此版本"
    },
    v3: {
      title: "版本 v3 · 审阅修改",
      meta: "今天 10:05 · 周宁 在审阅单中修改",
      status: "审阅中",
      statusClass: "chip coral",
      lines: [
        { t: "same", text: "## 交付范围" },
        { t: "same", text: "包含初始化、培训与上线支持三部分。" },
        { t: "add", text: "> 审阅意见：补充数据备份与回滚方案。" },
        { t: "add", text: "新增「异常处理与回滚」章节，明确责任人。" },
        { t: "same", text: "" },
        { t: "same", text: "## 审阅信息" },
        { t: "same", text: "审阅人：周宁、赵琪   状态：1 人已通过，1 人待审" }
      ],
      action: "查看审阅单",
      review: true
    },
    v4: {
      title: "版本 v4 · 正式发布",
      meta: "今天 11:30 · 审阅通过 · 已发布",
      status: "已发布",
      statusClass: "chip",
      lines: [
        { t: "same", text: "## 交付范围" },
        { t: "same", text: "包含初始化、培训与上线支持三部分。" },
        { t: "same", text: "包含数据备份、回滚演练与异常处理。" },
        { t: "same", text: "" },
        { t: "same", text: "## 关键里程碑" },
        { t: "same", text: "- 第 2 周：数据迁移与权限核对" },
        { t: "same", text: "- 第 3 周：关键用户培训" },
        { t: "same", text: "- 第 4 周：试运行与验收" }
      ],
      action: "恢复到此版本"
    }
  };

  const versionButtons = Array.from(document.querySelectorAll(".version-item"));
  const diffTitle = document.querySelector("[data-diff-title]");
  const diffMeta = document.querySelector("[data-diff-meta]");
  const diffStatus = document.querySelector("[data-diff-status]");
  const diffView = document.querySelector("[data-diff-view]");
  const diffAction = document.querySelector("[data-diff-action]");

  function renderVersion(key) {
    const d = versionData[key];
    if (!d) return;
    versionButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.version === key)));
    if (diffTitle) diffTitle.textContent = d.title;
    if (diffMeta) diffMeta.textContent = d.meta;
    if (diffStatus) {
      diffStatus.textContent = d.status;
      diffStatus.className = d.statusClass;
    }
    if (diffView) {
      diffView.innerHTML = d.lines
        .map((l) => `<span class="${l.t}">${l.text ? l.text : "&nbsp;"}</span>`)
        .join("");
    }
    if (diffAction) {
      diffAction.textContent = d.action;
      diffAction.dataset.current = key;
    }
  }
  versionButtons.forEach((b) =>
    b.addEventListener("click", () => renderVersion(b.dataset.version))
  );
  if (diffAction) {
    diffAction.addEventListener("click", () => {
      const key = diffAction.dataset.current || "v1";
      if (versionData[key].review) {
        toast("已打开审阅单：可逐段评论、通过或要求修改");
      } else if (key === "v4") {
        toast("当前已是正式发布版本");
      } else {
        toast("已恢复该版本；恢复操作也会生成新的版本记录，可随时撤销");
      }
    });
  }
  if (versionButtons.length) renderVersion("v3");

  // Reveal on scroll
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  // Copyable snippets (NoClaude License page)
  document.querySelectorAll("[data-copy-snippet]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.closest(".snippet") && btn.closest(".snippet").querySelector("code");
      if (!code) return;
      const text = code.innerText.replace(/\s+$/, "");
      const done = () => {
        const old = btn.textContent;
        btn.textContent = "已复制";
        toast("已复制到剪贴板");
        setTimeout(() => (btn.textContent = old), 1800);
      };
      const fallback = () => {
        try {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
          done();
        } catch (e) {
          toast("复制失败，请手动选择文本复制");
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else fallback();
    });
  });

  // License page: load full MITNC text
  const licBox = document.getElementById("license-text");
  if (licBox) {
    fetch("/LICENSE.txt")
      .then((r) => (r.ok ? r.text() : ""))
      .then((t) => {
        if (t) licBox.textContent = t;
      })
      .catch(() => {});
  }

  // Footer year
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
