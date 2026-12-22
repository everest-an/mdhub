(function () {
  "use strict";

  const STORAGE_KEY = "mdhub_demo_state_v1";
  const ME = "林晓";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function nowStr(ts) {
    const d = new Date(ts || Date.now());
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }
  function relTime(ts) {
    const diff = Date.now() - ts;
    if (diff < 60000) return "刚刚";
    if (diff < 3600000) return Math.round(diff / 60000) + " 分钟前";
    if (diff < 86400000) return "今天 " + nowStr(ts);
    if (diff < 172800000) return "昨天 " + nowStr(ts);
    const d = new Date(ts);
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  }

  // -------------------------------------------------------------------------
  // Shared read-only share view
  // -------------------------------------------------------------------------
  const params = new URLSearchParams(location.search);
  if (params.get("share")) {
    renderShareView(params.get("share"));
    return;
  }
  function renderShareView(b64) {
    try {
      const json = JSON.parse(decodeURIComponent(escape(atob(b64))));
      const title = esc(json.title || "共享文档");
      const body = json.content || "";
      document.body.innerHTML =
        '<div class="share-view"><div class="share-header"><a class="app-brand" href="../../index.html"><svg width="28" height="28" viewBox="0 0 40 40" aria-hidden="true"><rect x="2.5" y="2.5" width="35" height="35" rx="9" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M11 27.5V14.5l9 7.6 9-7.6v13" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="29.4" cy="11.8" r="2.9" fill="#2F7BFF"/></svg><span>MDHUB</span></a><span>只读分享 · 无需登录</span></div><article class="share-card"><h1>' +
        title +
        '</h1><div class="share-meta">由 MDHUB 分享 · 演示版分享链接只包含当前正文内容</div><div class="share-body">' +
        body +
        '</div></article><p style="text-align:center;margin-top:18px;font-size:12px;color:#8e959f">想协作编辑、查看版本与审阅？<a href="../../index.html" style="color:#8ab4ff;text-decoration:none">了解 MDHUB →</a></p></div>';
      document.body.style.overflow = "auto";
    } catch (e) {
      document.body.innerHTML =
        '<div class="share-view"><div class="share-card"><h1>分享链接无效</h1><p style="color:#8e959f">这个分享链接可能不完整或已损坏。<a href="../../index.html" style="color:#8ab4ff;text-decoration:none">返回 MDHUB 首页 →</a></p></div></div>';
      document.body.style.overflow = "auto";
    }
  }

  // -------------------------------------------------------------------------
  // Seed data
  // -------------------------------------------------------------------------
  const seedTime = Date.now();
  const HOUR = 3600000;
  const DAY = 86400000;

  function seedState() {
    const deliveryV1 = `<h2>一、交付范围</h2><p>本手册用于统一客户交付流程，覆盖初始化、培训、上线支持与验收。</p><h2>二、关键里程碑</h2><ul><li>第 1 周：环境准备</li><li>第 2 周：数据迁移</li><li>第 3 周：关键用户培训</li><li>第 4 周：试运行与验收</li></ul>`;
    const deliveryV2 = `<h2>一、交付范围</h2><p>本手册用于统一客户交付流程，覆盖初始化、培训、上线支持与验收。</p><h2>二、关键里程碑</h2><ul><li>第 1 周：环境准备</li><li>第 2 周：数据迁移与权限核对</li><li>第 3 周：关键用户培训（新增）</li><li>第 4 周：试运行与验收</li></ul>`;
    const deliveryV3 = `<h2>一、交付范围</h2><p>本手册用于统一客户交付流程，覆盖初始化、培训、上线支持与验收。所有修改自动保留版本，重要更新需经审阅后发布。</p><p>交付前需完成权限核对、数据备份与回滚演练确认，由项目负责人最终签字。</p><h2>二、关键里程碑</h2><ul><li>第 1 周：环境准备与权限模型确认</li><li>第 2 周：数据迁移、权限核对与回滚演练</li><li>第 3 周：关键用户培训与答疑</li><li>第 4 周：试运行与验收</li></ul><blockquote>审阅意见（周宁）：建议补充“异常处理与回滚”章节，并写明回滚演练由项目负责人确认。</blockquote><h2>三、异常处理与回滚</h2><p>如迁移或上线过程中出现异常，立即暂停当前步骤，由项目负责人评估是否回滚。回滚演练由项目负责人确认，并在第 2 周里程碑前完成。</p>`;
    const sopV1 = `<h2>1. 目标</h2><p>规范客户实施流程，确保环境准备、数据迁移、培训与验收按计划推进。</p><h2>2. 角色与职责</h2><ul><li>项目经理：整体计划、风险与验收确认</li><li>实施顾问：环境准备、数据迁移与培训交付</li><li>客户对接人：协调内部资源与关键用户</li></ul><h2>3. 数据迁移步骤</h2><ol><li>盘点数据源与字段映射，确认数据量级。</li><li>在测试环境执行数据迁移并核对权限。</li><li>完成数据备份与回滚演练，记录结果。</li><li>正式迁移后由客户进行业务抽样验收。</li></ol>`;
    const faqV1 = `<h2>交付常见问题</h2><h3>上线前需要客户准备什么？</h3><p>需要客户确认项目负责人、关键用户名单、现有数据源与权限清单，并预留环境准备与培训时间。</p><h3>数据迁移需要注意什么？</h3><p>迁移前必须完成字段映射确认、测试迁移、权限核对以及数据备份与回滚演练。</p><h3>培训材料在哪里获取？</h3><p>培训材料统一存放在客户培训材料文档中，发布后的版本为最新正式版。</p>`;
    const trainingV1 = `<h2>关键用户培训提纲</h2><p>培训对象：客户方关键用户与系统管理员。</p><ul><li>系统概览与登录方式</li><li>日常操作与权限说明</li><li>常见异常处理与提交流程</li></ul><p>本稿尚在准备中，待教研与交付团队确认后提交审阅。</p>`;
    const retroV1 = `<h2>2026 H1 项目复盘</h2><p>本复盘记录 H1 客户交付中的经验与改进项，供后续项目参考。</p><h2>做得好的</h2><ul><li>交付手册版本清晰，客户验收沟通成本下降。</li><li>回滚演练提前完成，上线过程无重大事故。</li></ul><h2>待改进</h2><ul><li>培训材料更新滞后，需要统一审阅与发布流程。</li><li>项目交接时部分背景信息散落在个人笔记中。</li></ul>`;

    const mkDoc = (o) => ({
      id: o.id,
      title: o.title,
      folder: o.folder || "",
      content: o.content,
      status: o.status,
      updatedAt: o.updatedAt,
      lastSnapAt: o.updatedAt,
      versions: o.versions,
      review: o.review || { status: "none", reviewers: [], submittedBy: null, submittedAt: null, message: "" },
      comments: o.comments || [],
      audit: o.audit || [],
    });

    return {
      version: 1,
      currentDocId: "delivery",
      docs: [
        mkDoc({
          id: "delivery",
          title: "2026 Q3 客户交付手册",
          folder: "交付手册",
          content: deliveryV3,
          status: "review",
          updatedAt: seedTime - 10 * 60000,
          versions: [
            { id: "v1", label: "初稿", kind: "auto", author: "林晓", time: seedTime - 2 * DAY, content: deliveryV1 },
            { id: "v2", label: "运营补充", kind: "auto", author: "陈默", time: seedTime - 1 * DAY, content: deliveryV2 },
            { id: "v3", label: "审阅修改", kind: "named", author: "周宁", time: seedTime - 10 * 60000, content: deliveryV3 },
          ],
          review: {
            status: "pending",
            reviewers: [
              { name: "周宁", state: "approved" },
              { name: "赵琪", state: "pending" },
            ],
            submittedBy: "陈默",
            submittedAt: seedTime - 60 * 60000,
            message: "补充了异常处理与回滚章节，请审阅是否可以发布到 Q3 正式版。",
          },
          comments: [
            { id: "c1", author: "周宁", time: seedTime - 55 * 60000, text: "建议在第 2 周里程碑补充“权限核对”，并注明回滚演练负责人已完成。", resolved: false },
            { id: "c2", author: "陈默", time: seedTime - 40 * 60000, text: "已补充，@赵琪 请确认回滚演练负责人描述是否清楚。", resolved: false },
          ],
          audit: [
            { time: seedTime - 2 * DAY, author: "林晓", text: "创建文档并生成 v1 初稿" },
            { time: seedTime - 1 * DAY, author: "陈默", text: "编辑文档并生成 v2 运营补充" },
            { time: seedTime - 10 * 60000, author: "周宁", text: "在审阅单中修改并生成 v3 审阅修改" },
            { time: seedTime - 60 * 60000, author: "陈默", text: "提交审阅：周宁、赵琪" },
          ],
        }),
        mkDoc({
          id: "sop",
          title: "实施 SOP 模板",
          folder: "交付手册",
          content: sopV1,
          status: "published",
          updatedAt: seedTime - 3 * DAY,
          versions: [{ id: "v1", label: "正式版", kind: "publish", author: "林晓", time: seedTime - 3 * DAY, content: sopV1 }],
          audit: [{ time: seedTime - 3 * DAY, author: "林晓", text: "发布正式版本 v1" }],
        }),
        mkDoc({
          id: "faq",
          title: "常见问题 FAQ",
          folder: "交付手册",
          content: faqV1,
          status: "published",
          updatedAt: seedTime - 5 * DAY,
          versions: [{ id: "v1", label: "正式版", kind: "publish", author: "周宁", time: seedTime - 5 * DAY, content: faqV1 }],
          audit: [{ time: seedTime - 5 * DAY, author: "周宁", text: "发布正式版本 v1" }],
        }),
        mkDoc({
          id: "training",
          title: "客户培训材料",
          folder: "交付手册",
          content: trainingV1,
          status: "draft",
          updatedAt: seedTime - 2 * HOUR,
          versions: [{ id: "v1", label: "初稿", kind: "auto", author: "林晓", time: seedTime - 2 * HOUR, content: trainingV1 }],
          audit: [{ time: seedTime - 2 * HOUR, author: "林晓", text: "创建文档并生成 v1 初稿" }],
        }),
        mkDoc({
          id: "retro",
          title: "项目复盘 2026 H1",
          folder: "复盘",
          content: retroV1,
          status: "published",
          updatedAt: seedTime - 7 * DAY,
          versions: [{ id: "v1", label: "正式版", kind: "publish", author: "林晓", time: seedTime - 7 * DAY, content: retroV1 }],
          audit: [{ time: seedTime - 7 * DAY, author: "林晓", text: "发布正式版本 v1" }],
        }),
      ],
      agentMail: {
        address: "m123.assistant@mail.mdhub.md",
        selectedId: "mail1",
        threads: [
          {
            id: "mail1",
            fromName: "张先生（外部客户）",
            fromEmail: "zhang@client-example.com",
            subject: "确认下周一数据迁移窗口",
            time: seedTime - 18 * 60000,
            unread: true,
            messages: [
              {
                role: "external",
                name: "张先生（外部客户）",
                email: "zhang@client-example.com",
                time: seedTime - 18 * 60000,
                text: "你好，我们下周一上午可以开始数据迁移吗？需要提前准备什么资料？",
              },
            ],
          },
          {
            id: "mail2",
            fromName: "Lisa · Northwind",
            fromEmail: "lisa@northwind.example",
            subject: "Re: 培训材料最新版",
            time: seedTime - 2 * HOUR,
            unread: false,
            messages: [
              {
                role: "external",
                name: "Lisa · Northwind",
                email: "lisa@northwind.example",
                time: seedTime - 3 * HOUR,
                text: "能否发一份最新的关键用户培训材料？上次的版本好像少了一页。",
              },
              {
                role: "agent",
                name: "林晓（Agent）",
                email: "m123.assistant@mail.mdhub.md",
                time: seedTime - 2 * HOUR,
                text: "已把最新版培训材料发给你，重点补充了常见异常处理流程。收到请确认。",
              },
            ],
          },
        ],
      },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.docs && s.docs.length) {
          if (!s.agentMail) s.agentMail = seedState().agentMail;
          return s;
        }
      }
    } catch (e) {}
    return seedState();
  }
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  let state = loadState();
  let currentDoc = () => state.docs.find((d) => d.id === state.currentDocId) || state.docs[0];
  let dirty = false;
  let saveTimer = null;
  let snapshotTimer = null;

  // DOM refs
  const docTree = $("#docTree");
  const editor = $("#editor");
  const docTitle = $("#docTitle");
  const docStatus = $("#docStatus");
  const docVersion = $("#docVersion");
  const saveStateEl = $("#saveState");
  const wordCountEl = $("#wordCount");
  const crumbDoc = $("#crumbDoc");
  const toastEl = $("#toast");
  const sideReviewBadge = $("#sideReviewBadge");
  const commentBadge = $("#commentBadge");

  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function addAudit(doc, text) {
    doc.audit.unshift({ time: Date.now(), author: ME, text });
    if (doc.audit.length > 30) doc.audit.pop();
  }
  function nextVersionId(doc) {
    const nums = doc.versions.map((v) => parseInt(String(v.id).replace(/\D/g, ""), 10) || 0);
    return "v" + (Math.max(0, ...nums) + 1);
  }
  function addVersion(doc, label, kind, author = ME) {
    const v = { id: nextVersionId(doc), label, kind, author, time: Date.now(), content: doc.content };
    doc.versions.push(v);
    doc.lastSnapAt = Date.now();
    return v;
  }
  function latestVersion(doc) {
    return doc.versions[doc.versions.length - 1];
  }
  function statusLabel(s) {
    return s === "published" ? "已发布" : s === "review" ? "审阅中" : "草稿";
  }
  function statusClass(s) {
    return s === "published" ? "published" : s === "review" ? "" : "draft";
  }
  function kindLabel(k) {
    return k === "publish" ? "发布版本" : k === "named" ? "命名版本" : "自动保存";
  }
  function kindClass(k) {
    return k === "publish" ? "publish" : k === "named" ? "" : "auto";
  }

  // -------------------------------------------------------------------------
  // Render tree & doc
  // -------------------------------------------------------------------------
  function renderTree() {
    docTree.innerHTML = state.docs
      .map((d) => {
        const active = d.id === state.currentDocId ? " active" : "";
        const dot = d.status === "review" ? '<span class="tree-dot" title="审阅中"></span>' : "";
        return `<button type="button" class="tree-doc${active}" data-doc="${esc(d.id)}"><span class="tree-title">${esc(d.title)}</span>${dot}</button>`;
      })
      .join("");
    $$(".tree-doc", docTree).forEach((b) =>
      b.addEventListener("click", () => openDoc(b.dataset.doc))
    );
  }

  function updateBadges() {
    const pendingDocs = state.docs.filter((d) => d.status === "review").length;
    sideReviewBadge.textContent = String(pendingDocs);
    sideReviewBadge.classList.toggle("zero", pendingDocs === 0);
    const unresolved = currentDoc().comments.filter((c) => !c.resolved).length;
    commentBadge.textContent = String(unresolved);
    commentBadge.style.display = unresolved ? "" : "none";
    const mailBadge = $("#mailBadge");
    if (mailBadge && state.agentMail) {
      const unreadMail = state.agentMail.threads.filter((t) => t.unread).length;
      mailBadge.textContent = String(unreadMail);
      mailBadge.style.display = unreadMail ? "" : "none";
    }
  }

  function renderDoc() {
    const doc = currentDoc();
    if (!doc) return;
    docTitle.value = doc.title;
    crumbDoc.textContent = doc.title;
    docStatus.textContent = statusLabel(doc.status);
    docStatus.className = "status-chip " + statusClass(doc.status);
    docVersion.textContent = "版本 " + latestVersion(doc).id;
    editor.innerHTML = doc.content;
    updateWordCount();
    saveStateEl.textContent = "所有更改已保存";
    dirty = false;
    renderTree();
    updateBadges();
    renderReview();
    renderVersions();
    renderComments();
    // keep AI answer cleared when switching doc? keep; fine.
  }

  function updateWordCount() {
    const text = (editor.innerText || "").replace(/\s+/g, "");
    wordCountEl.textContent = text.length + " 字";
  }

  function openDoc(id) {
    if (id === state.currentDocId) return;
    if (dirty) {
      currentDoc().content = editor.innerHTML;
      dirty = false;
    }
    state.currentDocId = id;
    saveState();
    renderDoc();
  }

  // -------------------------------------------------------------------------
  // Editor handling
  // -------------------------------------------------------------------------
  function onEditorInput() {
    const doc = currentDoc();
    doc.content = editor.innerHTML;
    doc.updatedAt = Date.now();
    dirty = true;
    saveStateEl.textContent = "正在保存…";
    updateWordCount();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveState();
      saveStateEl.textContent = "所有更改已保存";
      dirty = false;
    }, 550);
  }
  editor.addEventListener("input", onEditorInput);
  docTitle.addEventListener("input", () => {
    const doc = currentDoc();
    doc.title = docTitle.value.trim() || "未命名文档";
    crumbDoc.textContent = doc.title;
    renderTree();
    saveState();
  });

  // toolbar
  $$(".editor-toolbar [data-cmd]").forEach((btn) => {
    btn.addEventListener("mousedown", (e) => e.preventDefault());
    btn.addEventListener("click", () => {
      const cmd = btn.dataset.cmd;
      const val = btn.dataset.val;
      editor.focus();
      try {
        if (cmd === "formatBlock") {
          document.execCommand("formatBlock", false, "<" + val + ">");
        } else {
          document.execCommand(cmd, false, null);
        }
      } catch (e) {}
      onEditorInput();
    });
  });
  $("#saveVersionBtn").addEventListener("click", () => {
    const doc = currentDoc();
    doc.content = editor.innerHTML;
    const name = window.prompt("为这个版本起个名字（例如：Q3 交付基线）", "手动版本");
    if (name === null) return;
    const label = name.trim() || "手动版本";
    const v = addVersion(doc, label, "named");
    addAudit(doc, `保存命名版本 ${v.id} · ${label}`);
    saveState();
    renderVersions();
    renderReview();
    toast(`已保存命名版本 ${v.id} · ${label}`);
  });

  // Auto-snapshot every 20s when content changed
  snapshotTimer = setInterval(() => {
    const doc = currentDoc();
    if (!doc) return;
    const current = dirty ? editor.innerHTML : doc.content;
    const last = latestVersion(doc);
    if (current !== last.content && Date.now() - (doc.lastSnapAt || 0) > 20000) {
      doc.content = current;
      const v = addVersion(doc, "自动保存", "auto");
      saveState();
      renderVersions();
      renderReview();
      saveStateEl.textContent = "已自动生成版本 " + v.id;
    }
  }, 10000);

  // -------------------------------------------------------------------------
  // Review panel
  // -------------------------------------------------------------------------
  function renderReview() {
    const doc = currentDoc();
    const el = $("#panel-review");
    if (!el) return;
    const r = doc.review || { status: "none", reviewers: [], message: "" };
    let html = `<div class="panel-head"><h3>审阅</h3><span class="mini-label">${doc.status === "review" ? "审阅中" : doc.status === "published" ? "已发布" : "草稿"}</span></div>`;
    if (doc.status === "review" && r.reviewers.length) {
      const approved = r.reviewers.filter((x) => x.state === "approved").length;
      const allApproved = r.reviewers.every((x) => x.state === "approved");
      html += `<div class="side-card"><div class="row"><strong>${esc(r.submittedBy || ME)} 发起的审阅单</strong><span class="state-pill ${allApproved ? "" : "pending"}">${allApproved ? "全部通过" : approved + "/" + r.reviewers.length + " 已通过"}</span></div><p style="margin:6px 0 0">${esc(r.message || "请审阅本次修改")}</p>${r.reviewers
        .map(
          (rv) => `<div class="row"><div class="reviewer"><span class="avatar" style="background:var(--paper-2);color:var(--ink)">${esc(rv.name[0])}</span><div><div class="name">${esc(rv.name)}</div><div class="role">审阅人</div></div></div><div style="display:flex;align-items:center;gap:6px">${
            rv.state === "pending"
              ? `<button class="btn-mini" type="button" data-approve="${esc(rv.name)}">通过</button><button class="btn-mini danger" type="button" data-changes="${esc(rv.name)}">要求修改</button>`
              : `<span class="state-pill ${rv.state === "changes" ? "changes" : ""}">${rv.state === "approved" ? "已通过" : "要求修改"}</span>`
          }</div></div>`
        )
        .join("")}</div>`;
      if (allApproved) {
        html += `<div class="side-card" style="background:#F6FBF8;border-color:rgba(15,92,82,.28)"><strong>审阅已全部通过</strong><p style="margin:4px 0 8px">可以发布为正式版本；发布后会自动生成新的正式版本记录。</p><button class="btn-mini primary" type="button" id="publishBtn">通过并发布</button></div>`;
      } else if (r.reviewers.some((x) => x.state === "changes")) {
        html += `<div class="side-card"><strong>有审阅人要求修改</strong><p style="margin:4px 0 8px">请修改文档后重新提交审阅。</p><button class="btn-mini primary" type="button" id="resubmitBtn">重新提交审阅</button></div>`;
      }
    } else if (doc.status === "published") {
      html += `<div class="side-card"><strong>当前已发布</strong><p style="margin:4px 0 8px">文档处于正式版本 ${latestVersion(doc).id}。如需修改重要内容，可提交新的审阅单。</p><button class="btn-mini primary" type="button" id="newReviewBtn">发起新审阅</button></div>`;
    } else {
      html += `<div class="side-card"><strong>尚未提交审阅</strong><p style="margin:4px 0 8px">完成文档后提交审阅，由审阅人确认后发布为正式版本。</p><button class="btn-mini primary" type="button" id="newReviewBtn">提交审阅</button></div>`;
    }
    html += `<div id="reviewFormWrap"></div>`;
    // audit
    html += `<div class="side-card" style="margin-top:12px"><strong>操作记录</strong><ul class="audit-list">${doc.audit
      .slice(0, 8)
      .map((a) => `<li><time>${relTime(a.time)}</time><span><b>${esc(a.author)}</b> ${esc(a.text)}</span></li>`)
      .join("")}</ul></div>`;
    el.innerHTML = html;

    // bind review buttons
    $$("[data-approve]", el).forEach((b) =>
      b.addEventListener("click", () => {
        const rv = doc.review.reviewers.find((x) => x.name === b.dataset.approve);
        if (!rv) return;
        rv.state = "approved";
        doc.review.status = doc.review.reviewers.every((x) => x.state === "approved") ? "approved" : "pending";
        addAudit(doc, `审阅人 ${rv.name} 通过审阅`);
        saveState();
        renderReview();
        renderDocStatusOnly();
        toast(`${rv.name} 已通过审阅`);
      })
    );
    $$("[data-changes]", el).forEach((b) =>
      b.addEventListener("click", () => {
        const rv = doc.review.reviewers.find((x) => x.name === b.dataset.changes);
        if (!rv) return;
        rv.state = "changes";
        doc.review.status = "changes";
        addAudit(doc, `审阅人 ${rv.name} 要求修改`);
        saveState();
        renderReview();
        toast(`${rv.name} 要求修改，可在文档中调整后重新提交`);
      })
    );
    const publishBtn = $("#publishBtn", el);
    if (publishBtn)
      publishBtn.addEventListener("click", () => {
        doc.status = "published";
        doc.review.status = "published";
        const v = addVersion(doc, "正式发布", "publish");
        addAudit(doc, `通过审阅并发布正式版本 ${v.id}`);
        saveState();
        renderDocStatusOnly();
        renderTree();
        renderReview();
        renderVersions();
        toast(`已发布正式版本 ${v.id}`);
      });
    const newBtn = $("#newReviewBtn", el);
    if (newBtn) newBtn.addEventListener("click", () => showReviewForm());
    const resubmit = $("#resubmitBtn", el);
    if (resubmit) resubmit.addEventListener("click", () => showReviewForm(true));
  }

  function renderDocStatusOnly() {
    const doc = currentDoc();
    docStatus.textContent = statusLabel(doc.status);
    docStatus.className = "status-chip " + statusClass(doc.status);
    docVersion.textContent = "版本 " + latestVersion(doc).id;
    updateBadges();
    renderTree();
  }

  function showReviewForm(keepMessage) {
    const doc = currentDoc();
    const wrap = $("#reviewFormWrap");
    if (!wrap) return;
    const prev = doc.review && doc.review.message ? doc.review.message : "";
    wrap.innerHTML = `<form class="side-card" id="reviewForm" style="border-color:rgba(15,92,82,.3);background:#F6FBF8"><strong>提交审阅</strong><div style="display:flex;gap:12px;margin:8px 0"><label class="check-label"><input type="checkbox" value="周宁" checked> 周宁</label><label class="check-label"><input type="checkbox" value="赵琪" checked> 赵琪</label></div><textarea id="reviewMsg" placeholder="给审阅人的说明（可选）" style="width:100%;min-height:60px;border:1px solid var(--line-strong);border-radius:9px;padding:8px;font-size:12px;resize:vertical">${esc(keepMessage ? prev : "")}</textarea><div class="review-actions"><button class="btn-mini primary" type="submit">发送审阅单</button><button class="btn-mini" type="button" id="cancelReviewForm">取消</button></div></form>`;
    $("#cancelReviewForm", wrap).addEventListener("click", () => (wrap.innerHTML = ""));
    $("#reviewForm", wrap).addEventListener("submit", (e) => {
      e.preventDefault();
      const chosen = $$("#reviewForm input[type=checkbox]:checked").map((i) => i.value);
      if (!chosen.length) {
        toast("请至少选择一位审阅人");
        return;
      }
      doc.review = {
        status: "pending",
        reviewers: chosen.map((name) => ({ name, state: "pending" })),
        submittedBy: ME,
        submittedAt: Date.now(),
        message: ($("#reviewMsg").value || "").trim() || "请审阅本次修改",
      };
      doc.status = "review";
      if (doc.content !== latestVersion(doc).content) addVersion(doc, "提交审阅", "auto");
      addAudit(doc, `提交审阅：${chosen.join("、")}`);
      saveState();
      renderDocStatusOnly();
      renderReview();
      renderVersions();
      toast("已发送审阅单");
    });
  }

  // top button
  $("#reviewTopBtn").addEventListener("click", () => {
    switchPanel("review");
    const doc = currentDoc();
    if (doc.status === "review" && doc.review.reviewers.length) {
      toast("当前文档已在审阅中，可在右侧处理审阅单");
    } else {
      renderReview();
      showReviewForm(doc.status === "published");
    }
  });
  $$("[data-jump]").forEach((b) =>
    b.addEventListener("click", () => switchPanel(b.dataset.jump))
  );

  // -------------------------------------------------------------------------
  // Versions panel + modal diff
  // -------------------------------------------------------------------------
  function versionItem(doc, v, isLatest) {
    return `<li><div class="version-card${isLatest ? " current" : ""}"><div class="v-head"><strong>${esc(v.id)} · ${esc(v.label)}</strong><span class="kind-pill ${kindClass(v.kind)}">${kindLabel(v.kind)}</span></div><div class="v-meta">${esc(v.author)} · ${relTime(v.time)}${isLatest ? " · 当前版本" : ""}</div><div class="v-actions"><button class="btn-mini" type="button" data-vdiff="${esc(v.id)}">对比 / 恢复</button></div></div></li>`;
  }
  function renderVersions() {
    const doc = currentDoc();
    const el = $("#panel-versions");
    if (!el) return;
    const latest = latestVersion(doc);
    const rev = doc.versions.slice().reverse();
    el.innerHTML = `<div class="panel-head"><h3>版本时间线</h3><span class="mini-label">自动快照已开启</span></div><div class="side-card"><strong>${doc.versions.length} 个版本</strong><p style="margin:4px 0 0">编辑时每 20 秒或手动保存生成快照；可对比任意版本并一键恢复。</p></div><ol class="timeline">${rev
      .map((v) => versionItem(doc, v, v.id === latest.id))
      .join("")}</ol>`;
    $$("[data-vdiff]", el).forEach((b) =>
      b.addEventListener("click", () => openVersionModal(b.dataset.vdiff))
    );
  }

  function htmlToLines(html) {
    const div = document.createElement("div");
    div.innerHTML = html || "";
    const raw = (div.innerText || div.textContent || "").replace(/\r/g, "");
    return raw
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  function diffLines(a, b) {
    const n = a.length, m = b.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--)
      for (let j = m - 1; j >= 0; j--)
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const out = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) { out.push({ t: "same", text: a[i] }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ t: "del", text: a[i] }); i++; }
      else { out.push({ t: "add", text: b[j] }); j++; }
    }
    while (i < n) out.push({ t: "del", text: a[i++] });
    while (j < m) out.push({ t: "add", text: b[j++] });
    return out;
  }

  function openVersionModal(vid) {
    const doc = currentDoc();
    const v = doc.versions.find((x) => x.id === vid);
    if (!v) return;
    const cur = dirty ? editor.innerHTML : doc.content;
    const diff = diffLines(htmlToLines(v.content), htmlToLines(cur));
    const lines = diff
      .map((l) => `<span class="${l.t}">${l.t === "add" ? "+ " : l.t === "del" ? "− " : "  "}${esc(l.text)}</span>`)
      .join("");
    const isLatest = v.id === latestVersion(doc).id;
    $("#versionModalBody").innerHTML =
      `<div class="modal-meta"><strong>${esc(v.id)} · ${esc(v.label)}</strong><span>${esc(v.author)} · ${relTime(v.time)}</span><span class="kind-pill ${kindClass(v.kind)}">${kindLabel(v.kind)}</span><span>左侧为 ${esc(v.id)}，右侧为当前编辑内容</span></div><div class="diff-box">${lines || '<span class="same">内容无差异</span>'}</div><div class="modal-actions-row">${isLatest ? "<span class='small muted' style='align-self:center'>这是当前最新版本</span>" : `<button class="btn-app btn-primary" type="button" id="restoreVersionBtn">恢复到此版本</button>`}<button class="btn-app btn-outline" type="button" data-close-modal>关闭</button></div>`;
    openModal("versionModal");
    const restoreBtn = $("#restoreVersionBtn");
    if (restoreBtn)
      restoreBtn.addEventListener("click", () => {
        doc.content = v.content;
        const nv = addVersion(doc, `恢复自 ${v.id}`, "named");
        addAudit(doc, `恢复版本 ${v.id} 并生成 ${nv.id}`);
        saveState();
        closeModals();
        renderDoc();
        renderVersions();
        toast(`已恢复到 ${v.id}，并生成新版本 ${nv.id}（可再次撤销）`);
      });
  }

  // -------------------------------------------------------------------------
  // Comments panel
  // -------------------------------------------------------------------------
  function renderComments() {
    const doc = currentDoc();
    const el = $("#panel-comments");
    if (!el) return;
    const sorted = doc.comments.slice().sort((a, b) => a.time - b.time);
    el.innerHTML =
      `<div class="panel-head"><h3>评论与待办</h3><span class="mini-label">${doc.comments.filter((c) => !c.resolved).length} 条未解决</span></div>` +
      (sorted.length
        ? sorted
            .map(
              (c) =>
                `<div class="comment-card${c.resolved ? " resolved" : ""}" data-comment="${esc(c.id)}"><div class="comment-head"><span class="avatar" style="width:22px;height:22px;font-size:10px;background:var(--paper-2);color:var(--ink)">${esc(c.author[0])}</span><strong>${esc(c.author)}</strong><span class="time">${relTime(c.time)}</span><button class="resolve" type="button" data-resolve="${esc(c.id)}">${c.resolved ? "重新打开" : "标记已解决"}</button></div><p>${esc(c.text)}</p></div>`
            )
            .join("")
        : '<div class="side-card">还没有评论。添加第一条评论，@ 同事一起讨论。</div>') +
      `<form class="comment-form" id="commentForm"><textarea id="commentInput" placeholder="写下评论，输入 @ 提及同事…" aria-label="添加评论"></textarea><div style="display:flex;justify-content:flex-end"><button class="btn-mini primary" type="submit">发表评论</button></div></form>`;
    $$("[data-resolve]", el).forEach((b) =>
      b.addEventListener("click", () => {
        const c = doc.comments.find((x) => x.id === b.dataset.resolve);
        if (!c) return;
        c.resolved = !c.resolved;
        saveState();
        updateBadges();
        renderComments();
      })
    );
    $("#commentForm", el).addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#commentInput", el);
      const text = input.value.trim();
      if (!text) return;
      doc.comments.push({ id: "c" + Date.now(), author: ME, time: Date.now(), text, resolved: false });
      saveState();
      updateBadges();
      renderComments();
      toast("评论已发表");
    });
  }

  // -------------------------------------------------------------------------
  // AI assistant (local extractive search over demo docs)
  // -------------------------------------------------------------------------
  function tokensOf(q) {
    const s = q.toLowerCase().replace(/[，。？！、；：,.?!;:"'“”‘’（）()\[\]{}]/g, " ").trim();
    const out = new Set();
    const words = s.match(/[a-z0-9]{2,}/g) || [];
    words.forEach((w) => out.add(w));
    const cjkRuns = s.match(/[\u4e00-\u9fa5]+/g) || [];
    cjkRuns.forEach((run) => {
      if (run.length === 1) out.add(run);
      for (let i = 0; i < run.length - 1; i++) out.add(run.slice(i, i + 2));
    });
    return [...out];
  }
  function bestChunks(query, limit = 3) {
    const tokens = tokensOf(query);
    if (!tokens.length) return [];
    const chunks = [];
    state.docs.forEach((doc) => {
      const lines = htmlToLines(doc.content);
      lines.forEach((line, idx) => {
        if (line.length < 6) return;
        const low = line.toLowerCase();
        let score = 0;
        tokens.forEach((tk) => {
          if (low.includes(tk)) score += tk.length >= 2 ? 2 : 0.4;
        });
        if (doc.title.toLowerCase().includes(tokens[0])) score += 0.5;
        if (score > 0) chunks.push({ docId: doc.id, docTitle: doc.title, line, score, idx });
      });
    });
    chunks.sort((a, b) => b.score - a.score);
    const picked = [];
    for (const c of chunks) {
      if (picked.filter((p) => p.docId === c.docId && p.line === c.line).length) continue;
      picked.push(c);
      if (picked.length >= limit) break;
    }
    return picked;
  }
  function askAI(question) {
    const answerEl = $("#aiAnswer");
    const q = question.trim();
    if (!q) return;
    answerEl.innerHTML = '<div class="side-card">正在检索知识库并整理引用…</div>';
    setTimeout(() => {
      const hits = bestChunks(q, 3);
      if (!hits.length) {
        answerEl.innerHTML =
          '<div class="side-card"><strong>证据不足</strong><p style="margin:6px 0 0">没有在当前知识库中找到足够相关的内容，无法给出有依据的回答。请换一种问法，或先补充相关文档。</p></div>';
        return;
      }
      const top = hits[0];
      const summary = top.line.length > 90 ? top.line.slice(0, 90) + "…" : top.line;
      answerEl.innerHTML =
        `<div class="side-card"><strong>AI 回答（基于 ${hits.length} 处引用）</strong><p style="margin:6px 0 0">根据知识库，${esc(summary)} 其他相关说明见下方引用来源，点击可打开原文。</p>` +
        hits
          .map(
            (h, i) =>
              `<button class="ai-cite" type="button" data-open-doc="${esc(h.docId)}"><strong>引用 ${i + 1} · ${esc(h.docTitle)}</strong><span>${esc(h.line.slice(0, 80))}${h.line.length > 80 ? "…" : ""}</span></button>`
          )
          .join("") +
        `<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn-mini" type="button" data-ai-draft>生成 AI 修改建议稿</button><span class="state-pill pending" style="align-self:center">需审阅</span></div></div>` +
        '<div class="ai-note">演示版检索基于当前演示文档的本地关键词匹配；正式版将使用混合检索（关键词 + 语义 + 权限过滤）并由模型生成答案，所有引用可跳转原文。</div>';
      $$("[data-open-doc]", answerEl).forEach((b) =>
        b.addEventListener("click", () => {
          openDoc(b.dataset.openDoc);
          toast("已打开引用来源文档");
        })
      );
      const draft = $("[data-ai-draft]", answerEl);
      if (draft)
        draft.addEventListener("click", () => {
          const doc = currentDoc();
          doc.comments.push({
            id: "c" + Date.now(),
            author: "AI 建议稿",
            time: Date.now(),
            text: "根据引用片段，建议补充/核对相关说明并补充负责人。请人工审阅后再决定是否写入正式文档。",
            resolved: false,
          });
          addAudit(doc, "生成 AI 修改建议稿（待审阅）");
          saveState();
          updateBadges();
          renderComments();
          renderReview();
          switchPanel("review");
          toast("AI 建议稿已生成审阅项，不会直接覆盖正式文档");
        });
    }, 420);
  }
  $("#aiForm").addEventListener("submit", (e) => {
    e.preventDefault();
    askAI($("#aiInput").value);
  });
  $$("#aiSuggestions button").forEach((b) =>
    b.addEventListener("click", () => {
      $("#aiInput").value = b.textContent;
      askAI(b.textContent);
    })
  );

  // -------------------------------------------------------------------------
  // Agent email demo (no-signup external senders)
  // -------------------------------------------------------------------------
  function fmtMailTime(ts) {
    const diff = Date.now() - ts;
    if (diff < 60000) return "刚刚";
    if (diff < 3600000) return Math.round(diff / 60000) + " 分钟前";
    if (diff < 86400000) return Math.round(diff / 3600000) + " 小时前";
    return (new Date(ts).getMonth() + 1) + "月" + new Date(ts).getDate() + "日";
  }
  const demoMailList = $("#demoMailList");
  const demoMailThread = $("#demoMailThread");
  function renderMail() {
    if (!demoMailList || !demoMailThread || !state.agentMail) return;
    const mail = state.agentMail;
    const addrEl = $("#demoAgentAddress");
    if (addrEl) addrEl.textContent = mail.address;
    demoMailList.innerHTML = mail.threads
      .map((t) => {
        const last = t.messages[t.messages.length - 1];
        return `<button type="button" class="demo-mail-item${t.id === mail.selectedId ? " active" : ""}${t.unread ? " unread" : ""}" data-mail-id="${esc(t.id)}">
          <span class="demo-mail-from">${esc(t.fromName)}${t.unread ? '<i class="demo-mail-dot"></i>' : ""}<span class="demo-mail-time">${esc(fmtMailTime(t.time))}</span></span>
          <span class="demo-mail-subj">${esc(t.subject)}</span>
          <span class="demo-mail-snippet">${esc(last ? last.text.slice(0, 56) : "")}</span>
        </button>`;
      })
      .join("");
    $$("[data-mail-id]", demoMailList).forEach((b) =>
      b.addEventListener("click", () => {
        const t = mail.threads.find((x) => x.id === b.dataset.mailId);
        if (!t) return;
        t.unread = false;
        mail.selectedId = t.id;
        saveState();
        renderMail();
        updateBadges();
      })
    );
    const cur = mail.threads.find((t) => t.id === mail.selectedId) || mail.threads[0];
    if (!cur) {
      demoMailThread.innerHTML = "";
      return;
    }
    demoMailThread.innerHTML = `<div class="demo-mail-thread-head"><strong>${esc(cur.subject)}</strong><span class="mini-label">${esc(cur.fromEmail)} → ${esc(mail.address)}</span></div>
      ${cur.messages
        .map(
          (m) => `<div class="demo-mail-msg${m.role === "agent" ? " agent" : ""}"><div class="demo-mail-meta"><b>${esc(m.name)} · ${esc(m.email || (m.role === "agent" ? mail.address : cur.fromEmail))}</b><span>${esc(fmtMailTime(m.time))}</span></div><p>${esc(m.text)}</p></div>`
        )
        .join("")}
      <form id="demoMailReplyForm" class="comment-form demo-mail-reply">
        <textarea id="demoMailReply" rows="2" placeholder="以 Agent 身份回复（演示会模拟发送并归入原线程）…"></textarea>
        <div style="display:flex;justify-content:flex-end;margin-top:6px"><button class="btn-mini primary" type="submit">发送回复</button></div>
      </form>`;
    const form = $("#demoMailReplyForm", demoMailThread);
    if (form)
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = $("#demoMailReply", demoMailThread);
        const text = input ? input.value.trim() : "";
        if (!text) return;
        cur.messages.push({ role: "agent", name: "林晓（Agent）", email: mail.address, time: Date.now(), text });
        cur.time = Date.now();
        cur.unread = false;
        saveState();
        renderMail();
        updateBadges();
        toast("演示回复已发出：正式版会通过邮件直接回到对方邮箱");
      });
  }
  const demoMailReceiveBtn = $("#demoMailReceiveBtn");
  if (demoMailReceiveBtn)
    demoMailReceiveBtn.addEventListener("click", () => {
      if (!state.agentMail) return;
      const now = Date.now();
      const id = "mail" + now;
      const n = state.agentMail.threads.length + 1;
      state.agentMail.threads.unshift({
        id,
        fromName: "新外部客户 " + n,
        fromEmail: "client" + n + "@example.com",
        subject: "免注册来信：想了解合作",
        time: now,
        unread: true,
        messages: [
          {
            role: "external",
            name: "新外部客户 " + n,
            email: "client" + n + "@example.com",
            time: now,
            text: "我在官网看到 Agent 邮箱，不用注册就能直接发邮件联系你们，想确认一下下周是否可以安排演示？",
          },
        ],
      });
      state.agentMail.selectedId = id;
      saveState();
      renderMail();
      updateBadges();
      toast("已模拟收到一封外部来信（演示数据保存在本机浏览器）");
    });
  const demoMailCopyBtn = $("#demoMailCopyBtn");
  if (demoMailCopyBtn)
    demoMailCopyBtn.addEventListener("click", () => {
      const addr = state.agentMail ? state.agentMail.address : "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(
          () => toast("Agent 地址已复制"),
          () => toast("复制失败，请手动复制")
        );
      } else {
        toast("Agent 地址：" + addr);
      }
    });

  // -------------------------------------------------------------------------
  // Tabs / panels
  // -------------------------------------------------------------------------
  function switchPanel(name) {
    if (name === "agentmail") renderMail();
    $$(".panel-tabs button").forEach((b) =>
      b.setAttribute("aria-selected", String(b.dataset.panelTab === name))
    );
    $$(".tab-panel").forEach((p) => p.classList.toggle("active", p.dataset.panel === name));
  }
  $$(".panel-tabs button").forEach((b) =>
    b.addEventListener("click", () => switchPanel(b.dataset.panelTab))
  );

  // -------------------------------------------------------------------------
  // Search
  // -------------------------------------------------------------------------
  const searchInput = $("#globalSearch");
  const searchResults = $("#searchResults");
  function doSearch(q) {
    const s = q.trim().toLowerCase();
    if (!s) {
      searchResults.hidden = true;
      return;
    }
    const results = [];
    state.docs.forEach((d) => {
      const text = htmlToLines(d.content).join(" ");
      const inTitle = d.title.toLowerCase().includes(s);
      const inText = text.toLowerCase().includes(s);
      if (inTitle || inText) {
        let snippet = "";
        if (inText) {
          const i = text.toLowerCase().indexOf(s);
          snippet = text.slice(Math.max(0, i - 16), i + 46);
        } else snippet = text.slice(0, 50);
        results.push({ id: d.id, title: d.title, snippet });
      }
    });
    searchResults.innerHTML = results.length
      ? results
          .slice(0, 6)
          .map(
            (r) =>
              `<button type="button" class="search-result" data-result="${esc(r.id)}"><strong>${esc(r.title)}</strong><span>${esc(snippet)}</span></button>`
          )
          .join("")
      : '<div class="search-result" style="color:#8A958E;cursor:default">没有找到匹配的文档</div>';
    searchResults.hidden = false;
    $$("[data-result]", searchResults).forEach((b) =>
      b.addEventListener("click", () => {
        openDoc(b.dataset.result);
        searchInput.value = "";
        searchResults.hidden = true;
      })
    );
  }
  searchInput.addEventListener("input", (e) => doSearch(e.target.value));
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrap")) searchResults.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      searchInput.focus();
    }
    if (e.key === "Escape") {
      searchResults.hidden = true;
      closeModals();
    }
  });

  // -------------------------------------------------------------------------
  // Modals: share, new doc
  // -------------------------------------------------------------------------
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.hidden = false;
  }
  function closeModals() {
    $$(".modal-backdrop").forEach((m) => (m.hidden = true));
  }
  $$("[data-close-modal]").forEach((b) => b.addEventListener("click", closeModals));
  $$(".modal-backdrop").forEach((m) =>
    m.addEventListener("click", (e) => {
      if (e.target === m) m.hidden = true;
    })
  );

  $("#shareBtn").addEventListener("click", () => {
    const doc = currentDoc();
    doc.content = editor.innerHTML;
    const payload = { title: doc.title, content: doc.content };
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    const url = location.origin + location.pathname + "?share=" + encodeURIComponent(b64);
    $("#shareLink").value = url;
    openModal("shareModal");
  });
  $("#copyShareBtn").addEventListener("click", () => {
    const input = $("#shareLink");
    input.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(input.value).then(
        () => toast("只读分享链接已复制"),
        () => {
          try { document.execCommand("copy"); toast("只读分享链接已复制"); } catch (e) { toast("复制失败，请手动复制"); }
        }
      );
    } else {
      try { document.execCommand("copy"); toast("只读分享链接已复制"); } catch (e) { toast("复制失败，请手动复制"); }
    }
  });

  $("#newDocBtn").addEventListener("click", () => {
    $("#newDocTitleInput").value = "";
    openModal("newDocModal");
    setTimeout(() => $("#newDocTitleInput").focus(), 50);
  });
  $("#newDocForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = $("#newDocTitleInput").value.trim();
    if (!title) return;
    const id = "doc_" + Date.now();
    const content = `<h2>文档说明</h2><p>在这里开始编写「${esc(title)}」。所有修改会自动保存并保留版本；重要更新可提交审阅后发布。</p><h2>要点</h2><ul><li>要点一</li><li>要点二</li></ul>`;
    const now = Date.now();
    const doc = {
      id,
      title,
      folder: "",
      content,
      status: "draft",
      updatedAt: now,
      lastSnapAt: now,
      versions: [{ id: "v1", label: "初稿", kind: "auto", author: ME, time: now, content }],
      review: { status: "none", reviewers: [], submittedBy: null, submittedAt: null, message: "" },
      comments: [],
      audit: [{ time: now, author: ME, text: "创建文档并生成 v1 初稿" }],
    };
    state.docs.push(doc);
    state.currentDocId = id;
    saveState();
    closeModals();
    renderDoc();
    switchPanel("review");
    toast("已创建文档，自动保存与版本已开启");
  });

  $("#importBtn").addEventListener("click", () => {
    toast("演示版暂未接入文件导入；正式版支持 PDF / Word / PPT / Excel / HTML / Markdown / 网页链接");
  });
  $("#resetBtn").addEventListener("click", () => {
    if (!window.confirm("重置演示数据？你在本浏览器中编辑的内容、版本与评论将被清空。")) return;
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = seedState();
    saveState();
    renderDoc();
    renderMail();
    switchPanel("review");
    $("#aiAnswer").innerHTML = "";
    toast("演示数据已重置");
  });

  // -------------------------------------------------------------------------
  // Init
  // -------------------------------------------------------------------------
  renderDoc();
  renderMail();
  if (location.hash === "#agent-email" || location.hash === "#mail") switchPanel("agentmail");
  window.addEventListener("hashchange", () => {
    if (location.hash === "#agent-email" || location.hash === "#mail") switchPanel("agentmail");
  });
  // prefill AI answer with a welcome card
  $("#aiAnswer").innerHTML =
    '<div class="side-card"><strong>试着问一个与知识库相关的问题</strong><p style="margin:6px 0 0">例如：「交付前要完成哪些确认？」回答会列出原文引用，点击可打开来源文档。</p></div>';
})();
