"use strict";

const bridge = window.api;

const state = {
  posts: [],
  editing: null, // raw row from Supabase, or null for a new post
  imagePath: null, // local file chosen but not uploaded yet
  slugTouched: false,
  siteUrl: "https://www.f1paddocksl.com",
  userEmail: "",
  signedIn: false,
  filter: "all", // all | published | draft
  dirty: false,
};

const $ = (id) => document.getElementById(id);

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function show(view) {
  for (const name of ["loading", "setup", "login", "main"]) {
    $(`view-${name}`).classList.toggle("hidden", name !== view);
  }
  $("btn-sidebar").classList.toggle("hidden", view !== "main");
}

let toastTimer = null;
function toast(message, kind = "ok") {
  const node = $("toast");
  node.textContent = message;
  node.className = `toast ${kind}`;
  node.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.add("hidden"), 4200);
}

async function guard(fn) {
  try {
    return await fn();
  } catch (error) {
    toast(error?.message || String(error), "err");
    return undefined;
  }
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function slugify(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function setSaveHint(text) {
  $("save-hint").textContent = text || "";
}

function siteBase() {
  return (state.siteUrl || "https://www.f1paddocksl.com").replace(/\/+$/, "");
}

function setDirty(value) {
  state.dirty = value;
  $("dirty-badge").classList.toggle("hidden", !value);
}

function confirmDiscard() {
  if (!state.dirty) return true;
  return window.confirm("Discard unsaved changes to this post?");
}

function wordCount(text) {
  const trimmed = String(text || "").trim();
  return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
}

function localFileUrl(p) {
  return `file:///${String(p).replace(/\\/g, "/")}`;
}

function renderPreview() {
  const title = $("f-title").value.trim();
  const slug = $("f-slug").value.trim() || slugify(title);
  const excerpt = $("f-excerpt").value.trim();
  const body = $("f-content").value;
  const author = $("f-author").value.trim() || "F1 Paddock SL";
  const image = state.imagePath
    ? localFileUrl(state.imagePath)
    : $("f-image").value.trim();
  const words = wordCount(body);
  const minutes = Math.max(1, Math.round(words / 200));
  const published = $("f-published").checked;

  $("pv-kicker").textContent = slug
    ? `${siteBase()}/stories/${slug}`
    : "/stories/…";
  $("pv-title").textContent = title || "Untitled post";

  const excerptNode = $("pv-excerpt");
  excerptNode.textContent = excerpt;
  excerptNode.classList.toggle("hidden", !excerpt);

  const img = $("pv-image");
  if (image) {
    img.src = image;
    img.classList.remove("hidden");
  } else {
    img.removeAttribute("src");
    img.classList.add("hidden");
  }

  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  $("pv-body").innerHTML = paragraphs.length
    ? paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")
    : `<p class="preview-placeholder">The body preview appears here.</p>`;

  $("pv-meta").textContent = `${author} · ${words} words · ${minutes} min read`;

  $("dt-status").textContent = published ? "Published" : "Draft";
  $("dt-slug").textContent = slug || "—";
  $("dt-author").textContent = author;
  $("dt-created").textContent = state.editing?.created_at
    ? formatDate(state.editing.created_at)
    : "—";
  $("dt-updated").textContent = state.editing?.updated_at
    ? formatDate(state.editing.updated_at)
    : "—";
  $("dt-words").textContent = String(words);
  $("dt-read").textContent = `${minutes} min`;
  $("dt-cover").textContent = image
    ? state.imagePath
      ? "Local file (uploads on save)"
      : "URL set"
    : "None";

  $("pane-stat").textContent = words ? `${words} words · ${minutes} min` : "";
  $("crumb-current").textContent = title || (state.editing ? "Untitled" : "Posts");
  $("composer-hint").textContent = title
    ? `${published ? "Live" : "Draft"} · ${title}`
    : "Select a post, or press ＋ New post to start writing.";
}

function resetPreview() {
  $("pv-kicker").textContent = "/stories/…";
  $("pv-title").textContent = "Untitled post";
  $("pv-excerpt").textContent = "";
  $("pv-excerpt").classList.add("hidden");
  $("pv-image").removeAttribute("src");
  $("pv-image").classList.add("hidden");
  $("pv-body").innerHTML =
    '<p class="preview-placeholder">Select a post to preview it here.</p>';
  $("pv-meta").textContent = "";
  $("pane-stat").textContent = "";
  $("crumb-current").textContent = "Posts";
  $("composer-hint").textContent =
    "Select a post, or press ＋ New post to start writing.";

  for (const id of [
    "dt-status",
    "dt-slug",
    "dt-author",
    "dt-created",
    "dt-updated",
    "dt-read",
    "dt-cover",
  ]) {
    $(id).textContent = "—";
  }
  $("dt-status").textContent = "Draft";
  $("dt-words").textContent = "0";
}

function updateEditorMeta() {
  const words = wordCount($("f-content").value);
  const minutes = Math.max(1, Math.round(words / 200));
  $("body-stats").textContent = words
    ? `${words.toLocaleString()} words · ${minutes} min read`
    : "Empty body";

  const excerpt = $("f-excerpt").value.trim();
  $("excerpt-count").textContent = `${excerpt.length} / 200`;

  const slug = $("f-slug").value.trim() || slugify($("f-title").value);
  $("slug-preview").textContent = slug
    ? `${siteBase()}/stories/${slug}`
    : "The URL is generated from the title";

  const live = $("f-published").checked;
  const chip = $("publish-state");
  chip.textContent = live ? "Live" : "Draft";
  chip.classList.toggle("live", live);

  renderPreview();
}

function renderFilters() {
  const total = state.posts.length;
  const published = state.posts.filter((p) => p.published).length;
  const counts = { all: total, published, draft: total - published };
  for (const tab of document.querySelectorAll(".filter-tab")) {
    const key = tab.dataset.filter;
    tab.classList.toggle("active", key === state.filter);
    tab.setAttribute("aria-selected", key === state.filter ? "true" : "false");
    const badge = tab.querySelector(".tab-count");
    if (badge) badge.textContent = counts[key] ?? 0;
  }
}

/* -------------------------------------------------------------------------- */
/* Views                                                                      */
/* -------------------------------------------------------------------------- */

async function init() {
  const cfg = await guard(() => bridge.getConfig());
  if (!cfg) {
    show("setup");
    return;
  }
  if (cfg.siteUrl) state.siteUrl = cfg.siteUrl;
  $("setup-url").value = cfg.supabaseUrl || "";
  $("setup-key").value = cfg.supabaseAnonKey || "";
  $("setup-site").value = cfg.siteUrl || state.siteUrl;
  $("login-email").value = cfg.email || "";

  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) {
    show("setup");
    return;
  }

  const status = await guard(() => bridge.authStatus());
  if (!status || !status.signedIn) {
    show("login");
    return;
  }
  state.userEmail = status.email || cfg.email || "";
  await enterMain();
}

async function enterMain() {
  state.signedIn = true;
  $("user-email").textContent = state.userEmail;
  $("user-email").title = state.userEmail;
  $("user-initial").textContent = (state.userEmail || "A").charAt(0).toUpperCase();
  show("main");
  await loadPosts();
  if (!state.editing) showEmpty();
}

async function loadPosts() {
  const posts = await guard(() => bridge.listPosts());
  if (!posts) return;
  state.posts = posts;
  renderList();
  if (state.editing?.id) {
    const fresh = state.posts.find((p) => p.id === state.editing.id);
    if (fresh) state.editing = fresh;
  }
}

function visiblePosts() {
  const q = $("search").value.trim().toLowerCase();
  return state.posts.filter((p) => {
    if (state.filter === "published" && !p.published) return false;
    if (state.filter === "draft" && p.published) return false;
    if (!q) return true;
    return (
      (p.title || "").toLowerCase().includes(q) ||
      (p.slug || "").toLowerCase().includes(q) ||
      (p.excerpt || "").toLowerCase().includes(q)
    );
  });
}

function emptyListMessage() {
  if (!state.posts.length) return "No posts yet.";
  if (state.filter === "published") return "No published posts yet.";
  if (state.filter === "draft") return "No drafts right now.";
  return "No posts match your search.";
}

function renderList() {
  const posts = visiblePosts();
  const list = $("post-list");

  if (!posts.length) {
    list.innerHTML = `<p class="muted small" style="padding:10px 4px">${emptyListMessage()}</p>`;
  } else {
    list.innerHTML = posts
      .map(
        (p) => `
        <button class="post-item ${
          state.editing?.id === p.id ? "active" : ""
        }" data-id="${escapeHtml(p.id)}" type="button">
          <span class="pi-icon">${escapeHtml(
            (p.title || "?").trim().charAt(0).toUpperCase() || "?",
          )}</span>
          <span class="pi-body">
            <span class="pi-title">${escapeHtml(p.title || "Untitled")}</span>
            <span class="pi-meta">
              <span class="dot ${p.published ? "pub" : ""}"></span>
              <span>${p.published ? "Published" : "Draft"}</span>
              <span>·</span>
              <span>${escapeHtml(formatDate(p.created_at))}</span>
            </span>
          </span>
        </button>`,
      )
      .join("");
  }

  const total = state.posts.length;
  const published = state.posts.filter((p) => p.published).length;
  $("list-footer").textContent = `${total}`;
  renderFilters();
}

/* -------------------------------------------------------------------------- */
/* Editor                                                                     */
/* -------------------------------------------------------------------------- */

function showEmpty() {
  state.editing = null;
  state.imagePath = null;
  $("editor-empty").classList.remove("hidden");
  $("editor-form").classList.add("hidden");
  $("btn-save").disabled = true;
  setDirty(false);
  resetPreview();
  renderList();
}

function newPost() {
  if (!confirmDiscard()) return;
  state.editing = null;
  state.imagePath = null;
  state.slugTouched = false;
  fillEditor(null);
  $("editor-empty").classList.add("hidden");
  $("editor-form").classList.remove("hidden");
  $("f-title").focus();
  renderList();
}

function editPost(id) {
  const post = state.posts.find((p) => p.id === id);
  if (!post) return;
  if (state.editing?.id !== id && !confirmDiscard()) return;
  state.editing = post;
  state.imagePath = null;
  state.slugTouched = true;
  fillEditor(post);
  $("editor-empty").classList.add("hidden");
  $("editor-form").classList.remove("hidden");
  renderList();
}

function fillEditor(post) {
  const p = post || {};
  $("editor-title").textContent = post ? "Edit post" : "New post";
  $("editor-sub").textContent = post
    ? `${p.published ? "Published" : "Draft"} · updated ${
        formatDate(p.updated_at || p.created_at) || "—"
      }`
    : "Write something new";

  $("f-title").value = p.title || "";
  $("f-slug").value = p.slug || "";
  $("f-excerpt").value = p.excerpt || "";
  $("f-author").value = p.author || "F1 Paddock SL";
  $("f-image").value = p.image || "";
  $("f-content").value = p.content || "";
  $("f-published").checked = !!p.published;

  $("btn-delete").classList.toggle("hidden", !post);
  $("btn-save").disabled = false;
  renderImagePreview();
  setSaveHint(post ? "" : "Saved as a draft until you tick Published.");
  updateEditorMeta();
  setDirty(false);
}

function renderImagePreview() {
  const box = $("image-preview");
  const img = $("image-preview-img");
  const src = state.imagePath
    ? `file:///${state.imagePath.replace(/\\/g, "/")}`
    : $("f-image").value.trim();

  if (!src) {
    box.classList.add("hidden");
    img.removeAttribute("src");
    return;
  }
  img.src = src;
  box.classList.remove("hidden");
}

/* -------------------------------------------------------------------------- */
/* Actions                                                                    */
/* -------------------------------------------------------------------------- */

async function savePost() {
  const title = $("f-title").value.trim();
  if (!title) {
    toast("Add a title first.", "err");
    $("f-title").focus();
    return;
  }
  const content = $("f-content").value.trim();
  if (!content) {
    toast("The body cannot be empty.", "err");
    $("f-content").focus();
    return;
  }

  const btn = $("btn-save");
  btn.disabled = true;
  btn.classList.add("busy");

  await guard(async () => {
    const payload = {
      id: state.editing?.id || null,
      title,
      slug: $("f-slug").value.trim() || slugify(title),
      excerpt: $("f-excerpt").value,
      author: $("f-author").value,
      image: $("f-image").value.trim(),
      content,
      published: $("f-published").checked,
    };

    if (state.imagePath) {
      setSaveHint("Uploading cover image…");
      const uploaded = await bridge.uploadImage({
        filePath: state.imagePath,
        slug: payload.slug,
      });
      payload.image = uploaded.url;
      state.imagePath = null;
      $("f-image").value = uploaded.url;
      setSaveHint("");
    }

    const saved = await bridge.savePost(payload);
    state.editing = saved;
    state.slugTouched = true;
    await loadPosts();
    fillEditor(saved);
    toast(saved.published ? "Post published." : "Draft saved.");
  });

  btn.disabled = false;
  btn.classList.remove("busy");
}

async function removePost() {
  if (!state.editing?.id) return;
  const ok = window.confirm(
    `Delete “${state.editing.title}”?\n\nThis cannot be undone.`,
  );
  if (!ok) return;

  await guard(async () => {
    await bridge.deletePost(state.editing.id);
    toast("Post deleted.");
    showEmpty();
    await loadPosts();
  });
}

async function chooseImage() {
  const filePath = await guard(() => bridge.pickImage());
  if (!filePath) return;
  state.imagePath = filePath;
  $("f-image").value = "";
  renderImagePreview();
  setSaveHint("The image uploads when you save.");
  setDirty(true);
}

/* -------------------------------------------------------------------------- */
/* Event wiring                                                               */
/* -------------------------------------------------------------------------- */

$("setup-form").addEventListener("submit", (event) => {
  event.preventDefault();
  guard(async () => {
    await bridge.saveConfig({
      supabaseUrl: $("setup-url").value.trim(),
      supabaseAnonKey: $("setup-key").value.trim(),
      siteUrl: $("setup-site").value.trim() || "https://www.f1paddocksl.com",
    });
    state.siteUrl = $("setup-site").value.trim() || state.siteUrl;
    toast("Connection saved.");
    $("login-password").value = "";
    show("login");
    $("login-email").focus();
  });
});

$("login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const btn = event.submitter || $("login-form").querySelector('button[type="submit"]');
  guard(async () => {
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Signing in…";
    }
    const res = await bridge.login({
      email: $("login-email").value.trim(),
      password: $("login-password").value,
    });
    state.userEmail = res.email;
    $("login-password").value = "";
    await enterMain();
  }).finally(() => {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Sign in";
    }
  });
});

$("login-settings").addEventListener("click", () => {
  $("setup-cancel").classList.remove("hidden");
  show("setup");
});

$("setup-cancel").addEventListener("click", () =>
  show(state.signedIn ? "main" : "login"),
);

$("btn-settings").addEventListener("click", () => {
  $("setup-cancel").classList.remove("hidden");
  show("setup");
});

$("btn-logout").addEventListener("click", () => {
  guard(async () => {
    await bridge.logout();
    state.posts = [];
    state.editing = null;
    state.userEmail = "";
    state.signedIn = false;
    show("login");
    toast("Signed out.");
  });
});

$("btn-view-site").addEventListener("click", () => {
  bridge.openExternal(state.siteUrl || "https://www.f1paddocksl.com");
});

$("btn-new").addEventListener("click", newPost);
$("btn-empty-new").addEventListener("click", newPost);
$("nav-new").addEventListener("click", newPost);

$("nav-home").addEventListener("click", () => {
  $("search").value = "";
  state.filter = "all";
  showEmpty();
});

$("nav-search").addEventListener("click", () => {
  $("search").focus();
  $("search").select();
});

/* Window chrome */
for (const [id, action] of [
  ["win-min", "minimize"],
  ["win-max", "maximize"],
  ["win-close", "close"],
]) {
  $(id).addEventListener("click", () => bridge.windowControl(action));
}

$("titlebar").addEventListener("dblclick", (event) => {
  if (event.target.closest("button")) return;
  bridge.windowControl("maximize");
});

$("btn-sidebar").addEventListener("click", () => {
  document.querySelector(".shell").classList.toggle("no-sidebar");
});

$("btn-panel").addEventListener("click", () => {
  document.querySelector(".shell").classList.toggle("no-panel");
});

/* Preview / details tabs */
for (const tab of document.querySelectorAll(".tab")) {
  tab.addEventListener("click", () => {
    const name = tab.dataset.tab;
    for (const other of document.querySelectorAll(".tab")) {
      other.classList.toggle("active", other === tab);
    }
    $("tab-preview").classList.toggle("hidden", name !== "preview");
    $("tab-details").classList.toggle("hidden", name !== "details");
  });
}

$("post-list").addEventListener("click", (event) => {
  const item = event.target.closest(".post-item");
  if (item && item.dataset.id) editPost(item.dataset.id);
});

$("search").addEventListener("input", renderList);

$("editor-form").addEventListener("submit", (event) => {
  event.preventDefault();
  savePost();
});

$("btn-delete").addEventListener("click", removePost);
$("btn-pick").addEventListener("click", chooseImage);

$("f-image").addEventListener("input", renderImagePreview);

$("btn-clear-image").addEventListener("click", () => {
  state.imagePath = null;
  $("f-image").value = "";
  renderImagePreview();
  setDirty(true);
});

$("btn-slug").addEventListener("click", () => {
  const slug = slugify($("f-title").value);
  if (slug) {
    $("f-slug").value = slug;
    state.slugTouched = true;
  }
});

$("f-title").addEventListener("input", () => {
  if (state.slugTouched) return;
  const slug = slugify($("f-title").value);
  if (slug) $("f-slug").value = slug;
});

$("f-slug").addEventListener("input", () => {
  state.slugTouched = true;
});

/* Sidebar filters */
$("post-filters").addEventListener("click", (event) => {
  const tab = event.target.closest(".filter-tab");
  if (!tab) return;
  state.filter = tab.dataset.filter;
  renderList();
});

/* Live metadata + unsaved marker */
function markDirty() {
  setDirty(true);
  updateEditorMeta();
}

for (const id of [
  "f-title",
  "f-slug",
  "f-excerpt",
  "f-author",
  "f-image",
  "f-content",
]) {
  $(id).addEventListener("input", markDirty);
}
$("f-published").addEventListener("change", markDirty);

/* Keyboard shortcuts */
document.addEventListener("keydown", (event) => {
  const mod = event.ctrlKey || event.metaKey;
  const key = String(event.key || "").toLowerCase();

  if (mod && key === "s") {
    event.preventDefault();
    if (!$("editor-form").classList.contains("hidden")) savePost();
    return;
  }
  if (mod && key === "n") {
    event.preventDefault();
    if (state.signedIn) newPost();
    return;
  }
  if (mod && key === "f") {
    event.preventDefault();
    if (state.signedIn) {
      $("search").focus();
      $("search").select();
    }
    return;
  }
  if (key === "escape" && document.activeElement === $("search")) {
    $("search").value = "";
    renderList();
    $("search").blur();
  }
});

/* -------------------------------------------------------------------------- */
/* Boot                                                                       */
/* -------------------------------------------------------------------------- */

init();
