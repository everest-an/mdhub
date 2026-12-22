(function () {
  "use strict";

  const STORAGE_KEY = "mdhub_demo_state_v1";
  const ME = "Lin Xiao";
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
    if (diff < 60000) return "just now";
    if (diff < 3600000) return Math.round(diff / 60000) + " min ago";
    if (diff < 86400000) return "Today " + nowStr(ts);
    if (diff < 172800000) return "Yesterday " + nowStr(ts);
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()}`;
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
      const title = esc(json.title || "Shared document");
      const body = json.content || "";
      document.body.innerHTML =
        '<div class="share-view"><div class="share-header"><a class="app-brand" href="../../index.html"><svg width="28" height="28" viewBox="0 0 40 40" aria-hidden="true"><rect x="2.5" y="2.5" width="35" height="35" rx="9" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M11 27.5V14.5l9 7.6 9-7.6v13" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="29.4" cy="11.8" r="2.9" fill="#2F7BFF"/></svg><span>MDHUB</span></a><span>Read-only share · no login needed</span></div><article class="share-card"><h1>' +
        title +
        '</h1><div class="share-meta">Shared via MDHUB · demo share links contain the current content only</div><div class="share-body">' +
        body +
        '</div></article><p style="text-align:center;margin-top:18px;font-size:12px;color:#8e959f">Want to collaborate, see versions and review?<a href="../../index.html" style="color:#8ab4ff;text-decoration:none">Explore MDHUB →</a></p></div>';
      document.body.style.overflow = "auto";
    } catch (e) {
      document.body.innerHTML =
        '<div class="share-view"><div class="share-card"><h1>Invalid share link</h1><p style="color:#8e959f">This share link may be incomplete or damaged.<a href="../../index.html" style="color:#8ab4ff;text-decoration:none">Back to MDHUB home →</a></p></div></div>';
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
    const deliveryV1 = `<h2>1. Scope of delivery</h2><p>This handbook standardizes customer delivery: setup, training, go-live support and acceptance.</p><h2>2. Key milestones</h2><ul><li>Week 1: Environment setup</li><li>Week 2: Data migration</li><li>Week 3: Key user training</li><li>Week 4: Pilot and acceptance</li></ul>`;
    const deliveryV2 = `<h2>1. Scope of delivery</h2><p>This handbook standardizes customer delivery: setup, training, go-live support and acceptance.</p><h2>2. Key milestones</h2><ul><li>Week 1: Environment setup</li><li>Week 2: Data migration and permission check</li><li>Week 3: Key user training (new)</li><li>Week 4: Pilot and acceptance</li></ul>`;
    const deliveryV3 = `<h2>1. Scope of delivery</h2><p>This handbook standardizes customer delivery: setup, training, go-live support and acceptance. Every edit is versioned automatically; important updates are published after review.</p><p>Before delivery, complete the permission check, data backup and rollback drill; the project owner signs off.</p><h2>2. Key milestones</h2><ul><li>Week 1: Environment setup and permission model sign-off</li><li>Week 2: Data migration, permission check and rollback drill</li><li>Week 3: Key user training and Q&A</li><li>Week 4: Pilot and acceptance</li></ul><blockquote>Review note (Zhou Ning): Add an Exceptions and rollback section and state that the project owner confirms the rollback drill.</blockquote><h2>3. Exceptions and rollback</h2><p>If an issue occurs during migration or go-live, pause the current step and let the project owner decide whether to roll back. The project owner confirms the rollback drill before the week 2 milestone.</p>`;
    const sopV1 = `<h2>1. Purpose</h2><p>Standardize customer implementation so setup, data migration, training and acceptance stay on schedule.</p><h2>2. Roles and responsibilities</h2><ul><li>Project manager: overall plan, risks and acceptance sign-off</li><li>Implementation consultant: environment setup, data migration and training</li><li>Client contact: coordinate internal resources and key users</li></ul><h2>3. Data migration steps</h2><ol><li>Inventory data sources and field mapping; confirm data volume.</li><li>Run the migration in the test environment and verify permissions.</li><li>Complete the data backup and rollback drill; record the results.</li><li>After the production migration, the client performs sample acceptance.</li></ol>`;
    const faqV1 = `<h2>Delivery FAQ</h2><h3>What must the client prepare before go-live?</h3><p>Confirm the project owner, key users, data sources and permission list, and reserve time for setup and training.</p><h3>What should we watch during data migration?</h3><p>Before migration, confirm field mapping and complete the test migration, permission check, data backup and rollback drill.</p><h3>Where do we find the training materials?</h3><p>Training materials live in the Customer training materials document; the published version is always the latest official one.</p>`;
    const trainingV1 = `<h2>Key user training outline</h2><p>Audience: client key users and system administrators.</p><ul><li>System overview and sign-in</li><li>Daily tasks and permissions</li><li>Common exceptions and submission flow</li></ul><p>Draft in progress; submit for review after the training and delivery teams confirm.</p>`;
    const retroV1 = `<h2>2026 H1 Project retrospective</h2><p>This retrospective records lessons and improvements from H1 customer delivery for future projects.</p><h2>What went well</h2><ul><li>Clear delivery handbook versions reduced acceptance back-and-forth with clients.</li><li>The rollback drill finished early and go-live had no major incidents.</li></ul><h2>What to improve</h2><ul><li>Training materials lagged behind; we need one review and publishing flow.</li><li>Some handover context lives in personal notes.</li></ul>`;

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
          title: "2026 Q3 Customer delivery handbook",
          folder: "Delivery handbook",
          content: deliveryV3,
          status: "review",
          updatedAt: seedTime - 10 * 60000,
          versions: [
            { id: "v1", label: "Initial draft", kind: "auto", author: "Lin Xiao", time: seedTime - 2 * DAY, content: deliveryV1 },
            { id: "v2", label: "Ops additions", kind: "auto", author: "Chen Mo", time: seedTime - 1 * DAY, content: deliveryV2 },
            { id: "v3", label: "Review edits", kind: "named", author: "Zhou Ning", time: seedTime - 10 * 60000, content: deliveryV3 },
          ],
          review: {
            status: "pending",
            reviewers: [
              { name: "Zhou Ning", state: "approved" },
              { name: "Zhao Qi", state: "pending" },
            ],
            submittedBy: "Chen Mo",
            submittedAt: seedTime - 60 * 60000,
            message: "Added the exceptions and rollback section; please review for the Q3 official release.",
          },
          comments: [
            { id: "c1", author: "Zhou Ning", time: seedTime - 55 * 60000, text: "Add a permission check to the week 2 milestone and note that the rollback drill owner has confirmed.", resolved: false },
            { id: "c2", author: "Chen Mo", time: seedTime - 40 * 60000, text: "Added. @Zhao Qi please confirm the rollback drill owner is clear.", resolved: false },
          ],
          audit: [
            { time: seedTime - 2 * DAY, author: "Lin Xiao", text: "Created the document and generated v1 initial draft" },
            { time: seedTime - 1 * DAY, author: "Chen Mo", text: "Edited the document and generated v2 ops additions" },
            { time: seedTime - 10 * 60000, author: "Zhou Ning", text: "Edited during review and generated v3 review edits" },
            { time: seedTime - 60 * 60000, author: "Chen Mo", text: "Submitted for review: Zhou Ning, Zhao Qi" },
          ],
        }),
        mkDoc({
          id: "sop",
          title: "Implementation SOP template",
          folder: "Delivery handbook",
          content: sopV1,
          status: "published",
          updatedAt: seedTime - 3 * DAY,
          versions: [{ id: "v1", label: "Official", kind: "publish", author: "Lin Xiao", time: seedTime - 3 * DAY, content: sopV1 }],
          audit: [{ time: seedTime - 3 * DAY, author: "Lin Xiao", text: "Published official version v1" }],
        }),
        mkDoc({
          id: "faq",
          title: "FAQ",
          folder: "Delivery handbook",
          content: faqV1,
          status: "published",
          updatedAt: seedTime - 5 * DAY,
          versions: [{ id: "v1", label: "Official", kind: "publish", author: "Zhou Ning", time: seedTime - 5 * DAY, content: faqV1 }],
          audit: [{ time: seedTime - 5 * DAY, author: "Zhou Ning", text: "Published official version v1" }],
        }),
        mkDoc({
          id: "training",
          title: "Customer training materials",
          folder: "Delivery handbook",
          content: trainingV1,
          status: "draft",
          updatedAt: seedTime - 2 * HOUR,
          versions: [{ id: "v1", label: "Initial draft", kind: "auto", author: "Lin Xiao", time: seedTime - 2 * HOUR, content: trainingV1 }],
          audit: [{ time: seedTime - 2 * HOUR, author: "Lin Xiao", text: "Created the document and generated v1 initial draft" }],
        }),
        mkDoc({
          id: "retro",
          title: "Project retrospective 2026 H1",
          folder: "Retrospective",
          content: retroV1,
          status: "published",
          updatedAt: seedTime - 7 * DAY,
          versions: [{ id: "v1", label: "Official", kind: "publish", author: "Lin Xiao", time: seedTime - 7 * DAY, content: retroV1 }],
          audit: [{ time: seedTime - 7 * DAY, author: "Lin Xiao", text: "Published official version v1" }],
        }),
      ],
      agentMail: {
        address: "m123.assistant@mail.mdhub.md",
        selectedId: "mail1",
        threads: [
          {
            id: "mail1",
            fromName: "Mr. Zhang (external client)",
            fromEmail: "zhang@client-example.com",
            subject: "Confirm next Monday data migration window",
            time: seedTime - 18 * 60000,
            unread: true,
            messages: [
              {
                role: "external",
                name: "Mr. Zhang (external client)",
                email: "zhang@client-example.com",
                time: seedTime - 18 * 60000,
                text: "Hi, can we start data migration next Monday morning? What should we prepare in advance?",
              },
            ],
          },
          {
            id: "mail2",
            fromName: "Lisa · Northwind",
            fromEmail: "lisa@northwind.example",
            subject: "Re: Latest training materials",
            time: seedTime - 2 * HOUR,
            unread: false,
            messages: [
              {
                role: "external",
                name: "Lisa · Northwind",
                email: "lisa@northwind.example",
                time: seedTime - 3 * HOUR,
                text: "Could you send the latest key user training materials? The last version seemed to miss a page.",
              },
              {
                role: "agent",
                name: "Lin Xiao (Agent)",
                email: "m123.assistant@mail.mdhub.md",
                time: seedTime - 2 * HOUR,
                text: "Sent the latest training materials; the common exceptions section is expanded. Please confirm receipt.",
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
    return s === "published" ? "Published" : s === "review" ? "In review" : "Draft";
  }
  function statusClass(s) {
    return s === "published" ? "published" : s === "review" ? "" : "draft";
  }
  function kindLabel(k) {
    return k === "publish" ? "Published version" : k === "named" ? "Named version" : "Autosave";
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
        const dot = d.status === "review" ? '<span class="tree-dot" title="In review"></span>' : "";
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
    docVersion.textContent = "Version " + latestVersion(doc).id;
    editor.innerHTML = doc.content;
    updateWordCount();
    saveStateEl.textContent = "All changes saved";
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
    wordCountEl.textContent = text.length + " chars";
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
    saveStateEl.textContent = "Saving...";
    updateWordCount();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveState();
      saveStateEl.textContent = "All changes saved";
      dirty = false;
    }, 550);
  }
  editor.addEventListener("input", onEditorInput);
  docTitle.addEventListener("input", () => {
    const doc = currentDoc();
    doc.title = docTitle.value.trim() || "Untitled document";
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
    const name = window.prompt("Name this version (e.g. Q3 delivery baseline)", "Manual version");
    if (name === null) return;
    const label = name.trim() || "Manual version";
    const v = addVersion(doc, label, "named");
    addAudit(doc, `Save named version ${v.id} · ${label}`);
    saveState();
    renderVersions();
    renderReview();
    toast(`Saved named version ${v.id} · ${label}`);
  });

  // Auto-snapshot every 20s when content changed
  snapshotTimer = setInterval(() => {
    const doc = currentDoc();
    if (!doc) return;
    const current = dirty ? editor.innerHTML : doc.content;
    const last = latestVersion(doc);
    if (current !== last.content && Date.now() - (doc.lastSnapAt || 0) > 20000) {
      doc.content = current;
      const v = addVersion(doc, "Autosave", "auto");
      saveState();
      renderVersions();
      renderReview();
      saveStateEl.textContent = "Auto-saved a version " + v.id;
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
    let html = `<div class="panel-head"><h3>Review</h3><span class="mini-label">${doc.status === "review" ? "In review" : doc.status === "published" ? "Published" : "Draft"}</span></div>`;
    if (doc.status === "review" && r.reviewers.length) {
      const approved = r.reviewers.filter((x) => x.state === "approved").length;
      const allApproved = r.reviewers.every((x) => x.state === "approved");
      html += `<div class="side-card"><div class="row"><strong>${esc(r.submittedBy || ME)} Open review request</strong><span class="state-pill ${allApproved ? "" : "pending"}">${allApproved ? "All approved" : approved + "/" + r.reviewers.length + " Approved"}</span></div><p style="margin:6px 0 0">${esc(r.message || "Please review these changes")}</p>${r.reviewers
        .map(
          (rv) => `<div class="row"><div class="reviewer"><span class="avatar" style="background:var(--paper-2);color:var(--ink)">${esc(rv.name[0])}</span><div><div class="name">${esc(rv.name)}</div><div class="role">Reviewer</div></div></div><div style="display:flex;align-items:center;gap:6px">${
            rv.state === "pending"
              ? `<button class="btn-mini" type="button" data-approve="${esc(rv.name)}">Approve</button><button class="btn-mini danger" type="button" data-changes="${esc(rv.name)}">Request changes</button>`
              : `<span class="state-pill ${rv.state === "changes" ? "changes" : ""}">${rv.state === "approved" ? "Approved" : "Request changes"}</span>`
          }</div></div>`
        )
        .join("")}</div>`;
      if (allApproved) {
        html += `<div class="side-card" style="background:#F6FBF8;border-color:rgba(15,92,82,.28)"><strong>All reviewers approved</strong><p style="margin:4px 0 8px">You can publish this as the official version; a new official version record is created after publishing.</p><button class="btn-mini primary" type="button" id="publishBtn">Approve and publish</button></div>`;
      } else if (r.reviewers.some((x) => x.state === "changes")) {
        html += `<div class="side-card"><strong>Changes requested</strong><p style="margin:4px 0 8px">Update the document and resubmit for review.</p><button class="btn-mini primary" type="button" id="resubmitBtn">Resubmit for review</button></div>`;
      }
    } else if (doc.status === "published") {
      html += `<div class="side-card"><strong>Currently published</strong><p style="margin:4px 0 8px">This document is an official version ${latestVersion(doc).id}. To change important content, submit a new review request.</p><button class="btn-mini primary" type="button" id="newReviewBtn">Start a new review</button></div>`;
    } else {
      html += `<div class="side-card"><strong>Not submitted for review</strong><p style="margin:4px 0 8px">When the document is ready, submit it for review; publish as official after reviewers approve.</p><button class="btn-mini primary" type="button" id="newReviewBtn">Submit for review</button></div>`;
    }
    html += `<div id="reviewFormWrap"></div>`;
    // audit
    html += `<div class="side-card" style="margin-top:12px"><strong>Activity</strong><ul class="audit-list">${doc.audit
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
        addAudit(doc, `Reviewer ${rv.name} approved the review`);
        saveState();
        renderReview();
        renderDocStatusOnly();
        toast(`${rv.name} Approved the review`);
      })
    );
    $$("[data-changes]", el).forEach((b) =>
      b.addEventListener("click", () => {
        const rv = doc.review.reviewers.find((x) => x.name === b.dataset.changes);
        if (!rv) return;
        rv.state = "changes";
        doc.review.status = "changes";
        addAudit(doc, `Reviewer ${rv.name} Request changes`);
        saveState();
        renderReview();
        toast(`${rv.name} Requested changes; edit the document and resubmit`);
      })
    );
    const publishBtn = $("#publishBtn", el);
    if (publishBtn)
      publishBtn.addEventListener("click", () => {
        doc.status = "published";
        doc.review.status = "published";
        const v = addVersion(doc, "Official release", "publish");
        addAudit(doc, `Approved the review and published the official version ${v.id}`);
        saveState();
        renderDocStatusOnly();
        renderTree();
        renderReview();
        renderVersions();
        toast(`Published the official version ${v.id}`);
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
    docVersion.textContent = "Version " + latestVersion(doc).id;
    updateBadges();
    renderTree();
  }

  function showReviewForm(keepMessage) {
    const doc = currentDoc();
    const wrap = $("#reviewFormWrap");
    if (!wrap) return;
    const prev = doc.review && doc.review.message ? doc.review.message : "";
    wrap.innerHTML = `<form class="side-card" id="reviewForm" style="border-color:rgba(15,92,82,.3);background:#F6FBF8"><strong>Submit for review</strong><div style="display:flex;gap:12px;margin:8px 0"><label class="check-label"><input type="checkbox" value="Zhou Ning" checked> Zhou Ning</label><label class="check-label"><input type="checkbox" value="Zhao Qi" checked> Zhao Qi</label></div><textarea id="reviewMsg" placeholder="Note for reviewers (optional)" style="width:100%;min-height:60px;border:1px solid var(--line-strong);border-radius:9px;padding:8px;font-size:12px;resize:vertical">${esc(keepMessage ? prev : "")}</textarea><div class="review-actions"><button class="btn-mini primary" type="submit">Send review request</button><button class="btn-mini" type="button" id="cancelReviewForm">Cancel</button></div></form>`;
    $("#cancelReviewForm", wrap).addEventListener("click", () => (wrap.innerHTML = ""));
    $("#reviewForm", wrap).addEventListener("submit", (e) => {
      e.preventDefault();
      const chosen = $$("#reviewForm input[type=checkbox]:checked").map((i) => i.value);
      if (!chosen.length) {
        toast("Select at least one reviewer");
        return;
      }
      doc.review = {
        status: "pending",
        reviewers: chosen.map((name) => ({ name, state: "pending" })),
        submittedBy: ME,
        submittedAt: Date.now(),
        message: ($("#reviewMsg").value || "").trim() || "Please review these changes",
      };
      doc.status = "review";
      if (doc.content !== latestVersion(doc).content) addVersion(doc, "Submit for review", "auto");
      addAudit(doc, `Submitted for review: ${chosen.join(", ")}`);
      saveState();
      renderDocStatusOnly();
      renderReview();
      renderVersions();
      toast("Review request sent");
    });
  }

  // top button
  $("#reviewTopBtn").addEventListener("click", () => {
    switchPanel("review");
    const doc = currentDoc();
    if (doc.status === "review" && doc.review.reviewers.length) {
      toast("This document is already in review; handle the request on the right");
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
    return `<li><div class="version-card${isLatest ? " current" : ""}"><div class="v-head"><strong>${esc(v.id)} · ${esc(v.label)}</strong><span class="kind-pill ${kindClass(v.kind)}">${kindLabel(v.kind)}</span></div><div class="v-meta">${esc(v.author)} · ${relTime(v.time)}${isLatest ? " · Current version" : ""}</div><div class="v-actions"><button class="btn-mini" type="button" data-vdiff="${esc(v.id)}">Compare / restore</button></div></div></li>`;
  }
  function renderVersions() {
    const doc = currentDoc();
    const el = $("#panel-versions");
    if (!el) return;
    const latest = latestVersion(doc);
    const rev = doc.versions.slice().reverse();
    el.innerHTML = `<div class="panel-head"><h3>Version timeline</h3><span class="mini-label">Auto snapshots on</span></div><div class="side-card"><strong>${doc.versions.length} versions</strong><p style="margin:4px 0 0">Snapshots are created every 20s while editing or on manual save; compare any version and restore in one click.</p></div><ol class="timeline">${rev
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
      `<div class="modal-meta"><strong>${esc(v.id)} · ${esc(v.label)}</strong><span>${esc(v.author)} · ${relTime(v.time)}</span><span class="kind-pill ${kindClass(v.kind)}">${kindLabel(v.kind)}</span><span>Left:  ${esc(v.id)}, Right: current content</span></div><div class="diff-box">${lines || '<span class="same">No content differences</span>'}</div><div class="modal-actions-row">${isLatest ? "<span class='small muted' style='align-self:center'>This is the latest version</span>" : `<button class="btn-app btn-primary" type="button" id="restoreVersionBtn">Restore this version</button>`}<button class="btn-app btn-outline" type="button" data-close-modal>Close</button></div>`;
    openModal("versionModal");
    const restoreBtn = $("#restoreVersionBtn");
    if (restoreBtn)
      restoreBtn.addEventListener("click", () => {
        doc.content = v.content;
        const nv = addVersion(doc, `Restored from ${v.id}`, "named");
        addAudit(doc, `Restored version ${v.id} and created ${nv.id}`);
        saveState();
        closeModals();
        renderDoc();
        renderVersions();
        toast(`Restored to ${v.id}, and created a new version ${nv.id} (can be undone)`);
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
      `<div class="panel-head"><h3>Comments and tasks</h3><span class="mini-label">${doc.comments.filter((c) => !c.resolved).length} unresolved</span></div>` +
      (sorted.length
        ? sorted
            .map(
              (c) =>
                `<div class="comment-card${c.resolved ? " resolved" : ""}" data-comment="${esc(c.id)}"><div class="comment-head"><span class="avatar" style="width:22px;height:22px;font-size:10px;background:var(--paper-2);color:var(--ink)">${esc(c.author[0])}</span><strong>${esc(c.author)}</strong><span class="time">${relTime(c.time)}</span><button class="resolve" type="button" data-resolve="${esc(c.id)}">${c.resolved ? "Reopen" : "Mark resolved"}</button></div><p>${esc(c.text)}</p></div>`
            )
            .join("")
        : '<div class="side-card">No comments yet. Add the first comment and @ a teammate.</div>') +
      `<form class="comment-form" id="commentForm"><textarea id="commentInput" placeholder="Write a comment; type @ to mention a teammate..." aria-label="Add comment"></textarea><div style="display:flex;justify-content:flex-end"><button class="btn-mini primary" type="submit">Post comment</button></div></form>`;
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
      toast("Comment posted");
    });
  }

  // -------------------------------------------------------------------------
  // AI assistant (local extractive search over demo docs)
  // -------------------------------------------------------------------------
  function tokensOf(q) {
    const s = q.toLowerCase().replace(/[, . ? ! , ; : ,.?!;:"'“”‘’ ()()\[\]{}]/g, " ").trim();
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
    answerEl.innerHTML = '<div class="side-card">Searching the knowledge base and collecting citations...</div>';
    setTimeout(() => {
      const hits = bestChunks(q, 3);
      if (!hits.length) {
        answerEl.innerHTML =
          '<div class="side-card"><strong>Not enough evidence</strong><p style="margin:6px 0 0">The knowledge base does not contain enough relevant content for a grounded answer. Rephrase the question or add the missing documents.</p></div>';
        return;
      }
      const top = hits[0];
      const summary = top.line.length > 90 ? top.line.slice(0, 90) + "…" : top.line;
      answerEl.innerHTML =
        `<div class="side-card"><strong>AI Answer (based on ${hits.length} citations)</strong><p style="margin:6px 0 0">According to the knowledge base, ${esc(summary)} See the cited sources below; click to open the source document.</p>` +
        hits
          .map(
            (h, i) =>
              `<button class="ai-cite" type="button" data-open-doc="${esc(h.docId)}"><strong>Citations ${i + 1} · ${esc(h.docTitle)}</strong><span>${esc(h.line.slice(0, 80))}${h.line.length > 80 ? "…" : ""}</span></button>`
          )
          .join("") +
        `<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn-mini" type="button" data-ai-draft>Generate AI suggestion draft</button><span class="state-pill pending" style="align-self:center">Needs review</span></div></div>` +
        '<div class="ai-note">The demo searches demo documents with local keyword matching. The live version uses hybrid retrieval (keywords + semantics + permission filters) and model-generated answers, with every citation linking to the source.</div>';
      $$("[data-open-doc]", answerEl).forEach((b) =>
        b.addEventListener("click", () => {
          openDoc(b.dataset.openDoc);
          toast("Opened the cited source document");
        })
      );
      const draft = $("[data-ai-draft]", answerEl);
      if (draft)
        draft.addEventListener("click", () => {
          const doc = currentDoc();
          doc.comments.push({
            id: "c" + Date.now(),
            author: "AI Suggestion draft",
            time: Date.now(),
            text: "Based on the cited excerpts, add or verify the relevant details and name an owner. A human decides whether to add this to the official document.",
            resolved: false,
          });
          addAudit(doc, "Generate AI suggestion draft (needs review)");
          saveState();
          updateBadges();
          renderComments();
          renderReview();
          switchPanel("review");
          toast("AI Suggestion draft added as a review item; it never overwrites the official document");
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
    if (diff < 60000) return "just now";
    if (diff < 3600000) return Math.round(diff / 60000) + " min ago";
    if (diff < 86400000) return Math.round(diff / 3600000) + " hours ago";
    return (new Date(ts).getMonth() + 1) + "/" + new Date(ts).getDate() + "";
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
        <textarea id="demoMailReply" rows="2" placeholder="Reply as the Agent (the demo simulates sending in the same thread)..."></textarea>
        <div style="display:flex;justify-content:flex-end;margin-top:6px"><button class="btn-mini primary" type="submit">Send reply</button></div>
      </form>`;
    const form = $("#demoMailReplyForm", demoMailThread);
    if (form)
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = $("#demoMailReply", demoMailThread);
        const text = input ? input.value.trim() : "";
        if (!text) return;
        cur.messages.push({ role: "agent", name: "Lin Xiao (Agent)", email: mail.address, time: Date.now(), text });
        cur.time = Date.now();
        cur.unread = false;
        saveState();
        renderMail();
        updateBadges();
        toast("Demo reply sent: the live version emails the reply straight back to the sender");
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
        fromName: "New external client " + n,
        fromEmail: "client" + n + "@example.com",
        subject: "No-signup email: partnership inquiry",
        time: now,
        unread: true,
        messages: [
          {
            role: "external",
            name: "New external client " + n,
            email: "client" + n + "@example.com",
            time: now,
            text: "I saw Agent email on your site and like that I can email without signing up. Could we schedule a demo next week?",
          },
        ],
      });
      state.agentMail.selectedId = id;
      saveState();
      renderMail();
      updateBadges();
      toast("Simulated an incoming external email (demo data stays in this browser)");
    });
  const demoMailCopyBtn = $("#demoMailCopyBtn");
  if (demoMailCopyBtn)
    demoMailCopyBtn.addEventListener("click", () => {
      const addr = state.agentMail ? state.agentMail.address : "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(
          () => toast("Agent Address copied"),
          () => toast("Copy failed; copy it manually")
        );
      } else {
        toast("Agent Address: " + addr);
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
      : '<div class="search-result" style="color:#8A958E;cursor:default">No matching documents</div>';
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
        () => toast("Read-only share link copied"),
        () => {
          try { document.execCommand("copy"); toast("Read-only share link copied"); } catch (e) { toast("Copy failed; copy it manually"); }
        }
      );
    } else {
      try { document.execCommand("copy"); toast("Read-only share link copied"); } catch (e) { toast("Copy failed; copy it manually"); }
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
    const content = `<h2>Document notes</h2><p>Start writing in ${esc(title)}. All changes are saved and versioned automatically; important updates can be submitted for review before publishing.</p><h2>Key point</h2><ul><li>Key point 1</li><li>Key point 2</li></ul>`;
    const now = Date.now();
    const doc = {
      id,
      title,
      folder: "",
      content,
      status: "draft",
      updatedAt: now,
      lastSnapAt: now,
      versions: [{ id: "v1", label: "Initial draft", kind: "auto", author: ME, time: now, content }],
      review: { status: "none", reviewers: [], submittedBy: null, submittedAt: null, message: "" },
      comments: [],
      audit: [{ time: now, author: ME, text: "Created the document and generated v1 initial draft" }],
    };
    state.docs.push(doc);
    state.currentDocId = id;
    saveState();
    closeModals();
    renderDoc();
    switchPanel("review");
    toast("Document created; autosave and versions are on");
  });

  $("#importBtn").addEventListener("click", () => {
    toast("The demo does not include file import yet; the live version supports PDF / Word / PPT / Excel / HTML / Markdown / web pages");
  });
  $("#resetBtn").addEventListener("click", () => {
    if (!window.confirm("Reset demo data? Your edits, versions and comments in this browser will be cleared.")) return;
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = seedState();
    saveState();
    renderDoc();
    renderMail();
    switchPanel("review");
    $("#aiAnswer").innerHTML = "";
    toast("Demo data reset");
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
    '<div class="side-card"><strong>Try asking a question about the knowledge base</strong><p style="margin:6px 0 0">Try asking: What must be confirmed before delivery? Answers list source citations that open the original document.</p></div>';
})();
