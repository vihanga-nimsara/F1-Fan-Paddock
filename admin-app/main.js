"use strict";

const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");
const path = require("path");
const fs = require("fs");
const { createClient } = require("@supabase/supabase-js");

// Stable per-user config location: %APPDATA%\f1-paddock-admin\config.json
app.setName("f1-paddock-admin");

const BUCKET = "blog-images";
const DEBUG = process.env.ADMIN_DEBUG === "1";

function debugLog(line) {
  if (!DEBUG) return;
  try {
    fs.appendFileSync(
      path.join(app.getPath("userData"), "debug.log"),
      `${new Date().toISOString()} ${line}\n`,
    );
  } catch {
    // ignore
  }
}

let win = null;
let supabase = null;

/* -------------------------------------------------------------------------- */
/* Config + session persistence                                              */
/* -------------------------------------------------------------------------- */

function configPath() {
  return path.join(app.getPath("userData"), "config.json");
}

function readConfig() {
  try {
    return JSON.parse(fs.readFileSync(configPath(), "utf8"));
  } catch {
    return {};
  }
}

function writeConfig(patch) {
  const next = { ...readConfig(), ...patch };
  try {
    fs.mkdirSync(path.dirname(configPath()), { recursive: true });
    fs.writeFileSync(configPath(), JSON.stringify(next, null, 2), "utf8");
  } catch {
    // ignore persistence failures — the app still works for this session
  }
  return next;
}

function clearClient() {
  supabase = null;
}

async function getClient() {
  const cfg = readConfig();
  const url = (cfg.supabaseUrl || "").trim();
  const key = (cfg.supabaseAnonKey || "").trim();
  if (!url || !key) {
    throw new Error("Supabase is not configured yet. Open Settings first.");
  }

  if (!supabase) {
    supabase = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });

    // Restore the saved session so the admin stays logged in between launches.
    // Register the listener first so a refreshed token is written back to disk.
    supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        writeConfig({
          session: {
            access_token: session.access_token,
            refresh_token: session.refresh_token,
          },
        });
      } else {
        writeConfig({ session: null });
      }
    });

    if (cfg.session && cfg.session.access_token) {
      try {
        const { data } = await supabase.auth.setSession({
          access_token: cfg.session.access_token,
          refresh_token: cfg.session.refresh_token,
        });
        if (data.session) {
          writeConfig({
            session: {
              access_token: data.session.access_token,
              refresh_token: data.session.refresh_token,
            },
          });
        }
      } catch {
        writeConfig({ session: null });
      }
    }
  }

  return supabase;
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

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

function mimeFor(file) {
  switch (path.extname(file).toLowerCase()) {
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".gif":
      return "image/gif";
    case ".avif":
      return "image/avif";
    case ".svg":
      return "image/svg+xml";
    default:
      return "image/jpeg";
  }
}

function normalisePost(input) {
  const title = String(input.title || "").trim();
  if (!title) throw new Error("A title is required.");

  const content = String(input.content || "").trim();
  if (!content) throw new Error("The post body cannot be empty.");

  let slug = slugify(input.slug);
  if (!slug) slug = slugify(title);
  if (!slug) slug = `post-${Date.now()}`;

  return {
    title,
    slug,
    excerpt: String(input.excerpt || "").trim() || null,
    content,
    image: String(input.image || "").trim() || null,
    author: String(input.author || "").trim() || "F1 Paddock SL",
    published: !!input.published,
  };
}

/* -------------------------------------------------------------------------- */
/* IPC                                                                        */
/* -------------------------------------------------------------------------- */

ipcMain.handle("config:get", () => {
  const cfg = readConfig();
  return {
    supabaseUrl: cfg.supabaseUrl || "",
    supabaseAnonKey: cfg.supabaseAnonKey || "",
    siteUrl: cfg.siteUrl || "https://www.f1paddocksl.com",
    hasSession: !!(cfg.session && cfg.session.access_token),
    email: cfg.email || "",
  };
});

ipcMain.handle("config:save", (_event, payload) => {
  const cfg = readConfig();
  const url = String(payload?.supabaseUrl || "").trim();
  const key = String(payload?.supabaseAnonKey || "").trim();
  const siteUrl =
    String(payload?.siteUrl || "").trim() || "https://www.f1paddocksl.com";
  if (!/^https?:\/\//i.test(url)) {
    throw new Error("Supabase URL must start with https://");
  }

  // Only drop the saved session when the project actually changes.
  const changed = url !== cfg.supabaseUrl || key !== cfg.supabaseAnonKey;
  writeConfig({
    supabaseUrl: url,
    supabaseAnonKey: key,
    siteUrl,
    ...(changed ? { session: null, email: "" } : {}),
  });
  if (changed) clearClient();
  return { ok: true, siteUrl };
});

ipcMain.handle("auth:login", async (_event, payload) => {
  const email = String(payload?.email || "").trim();
  const password = String(payload?.password || "");
  if (!email || !password) throw new Error("Enter your email and password.");

  const sb = await getClient();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);

  writeConfig({
    email: data.user?.email || email,
    session: {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    },
  });
  return { email: data.user?.email || email };
});

ipcMain.handle("auth:status", async () => {
  const cfg = readConfig();
  if (!cfg.session || !cfg.session.access_token) return { signedIn: false };
  try {
    const sb = await getClient();
    const { data, error } = await sb.auth.getUser();
    if (error || !data.user) return { signedIn: false };
    return { signedIn: true, email: data.user.email || cfg.email || "" };
  } catch {
    return { signedIn: false };
  }
});

ipcMain.handle("auth:logout", async () => {
  try {
    const sb = await getClient();
    await sb.auth.signOut();
  } catch {
    // ignore — clear local state regardless
  }
  writeConfig({ session: null });
  clearClient();
  return { ok: true };
});

ipcMain.handle("posts:list", async () => {
  const sb = await getClient();
  const { data, error } = await sb
    .from("blogs")
    .select("id,title,slug,excerpt,content,image,author,published,created_at,updated_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data || [];
});

ipcMain.handle("posts:save", async (_event, payload) => {
  const sb = await getClient();
  const post = normalisePost(payload || {});
  const now = new Date().toISOString();

  let result;
  if (payload && payload.id) {
    result = await sb
      .from("blogs")
      .update({ ...post, updated_at: now })
      .eq("id", payload.id)
      .select()
      .single();
  } else {
    result = await sb
      .from("blogs")
      .insert({ ...post, updated_at: now })
      .select()
      .single();
  }

  if (result.error) {
    if (result.error.code === "23505") {
      throw new Error(
        "That slug is already used by another post. Change the slug and try again.",
      );
    }
    throw new Error(result.error.message);
  }
  return result.data;
});

ipcMain.handle("posts:delete", async (_event, id) => {
  if (!id) throw new Error("Missing post id.");
  const sb = await getClient();
  const { error } = await sb.from("blogs").delete().eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true };
});

ipcMain.handle("image:pick", async () => {
  const result = await dialog.showOpenDialog(win, {
    title: "Choose a cover image",
    properties: ["openFile"],
    filters: [
      { name: "Images", extensions: ["jpg", "jpeg", "png", "webp", "gif", "avif"] },
    ],
  });
  if (result.canceled || !result.filePaths.length) return null;
  return result.filePaths[0];
});

ipcMain.handle("image:upload", async (_event, payload) => {
  const filePath = payload?.filePath;
  if (!filePath || !fs.existsSync(filePath)) {
    throw new Error("That image file could not be found.");
  }

  const sb = await getClient();
  const ext = path.extname(filePath).toLowerCase() || ".jpg";
  const base = slugify(payload?.slug) || "cover";
  const filename = `${Date.now()}-${base}${ext}`;
  const buffer = fs.readFileSync(filePath);

  const { error } = await sb.storage
    .from(BUCKET)
    .upload(filename, buffer, { contentType: mimeFor(filePath), upsert: false });
  if (error) {
    throw new Error(
      `${error.message}\n\nMake sure a public storage bucket named "${BUCKET}" exists (run supabase-setup.sql).`,
    );
  }

  const { data } = sb.storage.from(BUCKET).getPublicUrl(filename);
  return { url: data.publicUrl, filename };
});

ipcMain.handle("shell:open", (_event, url) => {
  if (/^https?:\/\//i.test(String(url || ""))) shell.openExternal(url);
  return { ok: true };
});

ipcMain.handle("window:control", (event, action) => {
  const target = BrowserWindow.fromWebContents(event.sender) || win;
  if (!target) return { ok: false };
  if (action === "minimize") target.minimize();
  else if (action === "maximize") {
    if (target.isMaximized()) target.unmaximize();
    else target.maximize();
  } else if (action === "close") target.close();
  return { ok: true, maximized: target.isMaximized() };
});

/* -------------------------------------------------------------------------- */
/* Window                                                                     */
/* -------------------------------------------------------------------------- */

function createWindow() {
  win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1040,
    minHeight: 680,
    backgroundColor: "#000000",
    frame: false,
    titleBarStyle: "hidden",
    autoHideMenuBar: true,
    title: "F1 Paddock Admin",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  win.loadFile(path.join(__dirname, "renderer", "index.html"));
  win.on("closed", () => {
    win = null;
  });

  win.webContents.on("console-message", (event, ...args) => {
    debugLog(`[console] ${JSON.stringify(args)}`);
  });
  win.webContents.on("did-fail-load", (_e, code, desc, url) => {
    debugLog(`[did-fail-load] ${code} ${desc} ${url}`);
  });
  win.webContents.on("preload-error", (_e, preloadPath, error) => {
    debugLog(`[preload-error] ${preloadPath} ${error?.stack || error}`);
  });
  win.webContents.on("render-process-gone", (_e, details) => {
    debugLog(`[render-process-gone] ${JSON.stringify(details)}`);
  });
  win.webContents.on("did-finish-load", async () => {
    if (!DEBUG) return;
    const probe = async (tag) => {
      try {
        const info = await win.webContents.executeJavaScript(`(() => ({
          api: typeof window.api,
          apiKeys: window.api ? Object.keys(window.api) : null,
          ready: document.readyState,
          loading: document.getElementById("view-loading")?.className,
          setup: document.getElementById("view-setup")?.className,
          login: document.getElementById("view-login")?.className,
          main: document.getElementById("view-main")?.className,
          toast: document.getElementById("toast")?.textContent
        }))()`);
        debugLog(`[state:${tag}] ${JSON.stringify(info)}`);
      } catch (error) {
        debugLog(`[state-error:${tag}] ${error?.message || error}`);
      }
    };
    await probe("load");
    setTimeout(() => probe("later"), 2500);
  });

  // Design QA hook: ADMIN_SHOT=<png path> ADMIN_SHOT_STATE=login|setup|main
  if (process.env.ADMIN_SHOT) {
    win.webContents.on("did-finish-load", () => {
      setTimeout(async () => {
        try {
          const mode = process.env.ADMIN_SHOT_STATE || "login";
          if (mode === "main") {
            await win.webContents.executeJavaScript(`(() => {
              const now = new Date().toISOString();
              state.signedIn = true;
              state.userEmail = "admin@f1paddocksl.com";
              state.posts = [
                { id: "a1", title: "Verstappen takes pole in Suzuka thriller", slug: "suzuka-pole", excerpt: "A late lap puts him ahead of Norris.", content: "Sample body.", author: "F1 Paddock SL", image: "", published: true, created_at: now, updated_at: now },
                { id: "a2", title: "Sprint race: the full classification", slug: "sprint-classification", excerpt: "Every gap, every lap.", content: "Sample body.", author: "F1 Paddock SL", image: "", published: true, created_at: now, updated_at: now },
                { id: "a3", title: "Paddock notes: engine penalties explained", slug: "engine-penalties", excerpt: "Why the grid shuffles.", content: "Sample body.", author: "F1 Paddock SL", image: "", published: false, created_at: now, updated_at: now },
                { id: "a4", title: "Rookie watch: the 2026 line-ups", slug: "rookie-watch", excerpt: "Who is moving up.", content: "Sample body.", author: "F1 Paddock SL", image: "", published: false, created_at: now, updated_at: now }
              ];
              show("main");
              editPost("a1");
              $("toast").classList.add("hidden");
              return true;
            })()`);
          } else if (mode === "setup" || mode === "login") {
            await win.webContents.executeJavaScript(`show("${mode}")`);
          } else if (mode === "empty") {
            await win.webContents.executeJavaScript(
              `(() => { show("main"); showEmpty(); return true; })()`,
            );
          }
          await new Promise((resolve) => setTimeout(resolve, 700));
          if (process.env.ADMIN_SHOT_SCROLL === "bottom") {
            await win.webContents.executeJavaScript(
              `(() => { const el = document.querySelector(".editor"); if (el) el.scrollTop = el.scrollHeight; return true; })()`,
            );
            await new Promise((resolve) => setTimeout(resolve, 250));
          }
          const image = await win.webContents.capturePage();
          fs.writeFileSync(process.env.ADMIN_SHOT, image.toPNG());
          debugLog(`[shot] ${process.env.ADMIN_SHOT}`);
        } catch (error) {
          debugLog(`[shot-error] ${error?.message || error}`);
        }
      }, 2000);
    });
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
