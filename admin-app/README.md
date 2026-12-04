# F1 Paddock Admin (Windows desktop app)

A Chromium-based (Electron) desktop app for publishing blog posts to
**F1 Paddock SL** without touching code. It writes to the same Supabase
`blogs` table the website already reads from.

## What it does

- Sign in with a Supabase admin account.
- Create, edit, publish, unpublish and delete posts.
- Upload cover images to Supabase Storage (`blog-images` bucket).
- Write the body as plain paragraphs — blank line = new paragraph, exactly how
  the website renders `content`.
- Published posts appear on `/stories` and the homepage automatically (the site
  reads them live).

## One-time Supabase setup

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste and run everything in [`supabase-setup.sql`](./supabase-setup.sql).
3. Create the admin user: **Authentication → Users → Add user**.
   - Email: `admin@f1paddocksl.com`
   - Password: `PaddockAdmin!2026`
   - Tick **Auto Confirm User** (email sending is not configured on this
     project, so sign-up/confirmation emails fail).
4. Give that user admin rights — SQL Editor:
   ```sql
   update auth.users
   set raw_app_meta_data =
     coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'admin@f1paddocksl.com';
   ```
   This is what the write policies check. Without it the app can sign in but
   cannot save posts.
5. Make sure the website's `.env.local` / Vercel env has the same
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

> If you already have an account on the Hansaka admin site, it uses the same
> Supabase project — you can sign in with that account instead, then run step 4
> for its email.

## Run it

```bash
cd admin-app
npm install
npm start
```

On first launch paste the Supabase URL + **anon** key (same values as the
website). They are stored only on that PC
(`%APPDATA%/f1-paddock-admin/config.json`). Then sign in.

## Build a Windows .exe

```bash
cd admin-app
npm run dist
```

Output goes to `admin-app/dist/`:

- `F1 Paddock Admin Setup 1.0.0.exe` — installer (desktop shortcut included)
- a portable `.exe` you can copy to another PC

For a single portable file only:

```bash
npm run dist:portable
```

## UI theme

The interface uses the same design tokens as the OpenCode desktop app:

- surfaces `#0b0b0c` → `#0e0e0f` → `#131314` → `#1c1c1e` → `#2c2c2e` → `#3a3a3c`
- hairline borders (`rgba(255,255,255,.06)` / `.10` / `.16`)
- blue accent `#3b5cf6`, text `#f5f5f7` / muted `#a1a1a6` / faint `#6e6e73`
- radii 2/4/6/8/10 px, Inter for text, IBM Plex Mono for slugs and metadata
- 13/14/16 px type scale, weight `670` for bold

All of it lives in `renderer/styles.css` under `:root`. Change those variables to
re-theme the whole app.

For design QA there is a screenshot hook:

```bash
set ADMIN_SHOT=%TEMP%\shot.png
set ADMIN_SHOT_STATE=main   # login | setup | main
npx electron .
```

It renders the requested view and writes a PNG, without touching the database.

## Editing flow

1. **+ New post** (or `Ctrl+N`).
2. Title, optional excerpt, author, cover image, body.
3. Leave **Published** unticked to save a draft, tick it to make the post
   live.
4. **Save post** (`Ctrl+S`).

While editing you get:

- **All / Published / Drafts** filters with live counts in the sidebar
- a full URL preview under the slug field
- excerpt length against the 200-character card limit
- word count and read time (200 words per minute, same as the website)
- a **Live / Draft** chip and an **Unsaved** badge until you save
- `Ctrl+F` to jump to search, `Esc` to clear it

Switching posts or starting a new one while there are unsaved edits asks for
confirmation first.

## Notes

- The app talks to Supabase directly with the public anon key plus the signed-in
  user's session. Security is enforced by Supabase Row Level Security, not by
  hiding a secret in the app.
- To change the Supabase project later, use **Settings** in the app.
- If saving fails with a policy error, the admin user is missing
  `app_metadata.role = "admin"` (step 4).

## Troubleshooting

**“Could not find the table 'public.blogs' in the schema cache”**

The table has not been created in this Supabase project yet. Run
`supabase-setup.sql` (step 1), then reload the app.

**Sign-in works but saving says “new row violates row-level security policy”**

The signed-in user is missing `app_metadata.role = "admin"` (step 4). Sign out
and back in after changing it so a fresh token is issued.

