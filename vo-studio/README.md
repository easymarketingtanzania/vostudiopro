# 🎙️ VO Studio Pro — Deployment Guide

## What's Included
- **Frontend**: Full UI with auth, script generator, history, client management
- **Backend**: Netlify Serverless Functions (Node.js)
- **Database**: Netlify DB (Neon Postgres) — user accounts, scripts, clients
- **AI**: Connected to Claude AI for script generation

---

## ✅ STEP 1 — Push to GitHub

1. Create a new repo on github.com (e.g. `vo-studio-pro`)
2. Upload all these files to the repo (drag & drop or Git)

---

## ✅ STEP 2 — Deploy to Netlify

1. Go to **app.netlify.com** → click **"Add new site"** → **"Import from Git"**
2. Connect your GitHub account and select the `vo-studio-pro` repo
3. Build settings (should auto-detect):
   - **Build command**: *(leave empty)*
   - **Publish directory**: `public`
4. Click **"Deploy site"**

---

## ✅ STEP 3 — Add Netlify DB (Database)

1. In your Netlify site dashboard → click **"Database"** in the left sidebar
2. Click **"Enable Netlify DB"** — it provisions a Neon Postgres database instantly
3. This automatically sets the `DATABASE_URL` environment variable for you

---

## ✅ STEP 4 — Run the Database Schema

1. In Netlify dashboard → **Database** → click **"Open Neon Console"**
2. In the Neon SQL Editor, paste the contents of `schema.sql` and click **Run**
3. This creates the `users`, `clients`, and `scripts` tables

---

## ✅ STEP 5 — Add Environment Variables

In Netlify dashboard → **Site settings** → **Environment variables** → Add:

| Key | Value |
|-----|-------|
| `JWT_SECRET` | Any long random string (e.g. `my-super-secret-key-2024-vo-studio`) |

> `DATABASE_URL` is set automatically by Netlify DB — you don't need to add it manually.

---

## ✅ STEP 6 — Redeploy

In Netlify dashboard → **Deploys** → click **"Trigger deploy"** → **"Deploy site"**

---

## ✅ DONE! 🎉

Your app is live at your Netlify URL (e.g. `https://vo-studio-pro.netlify.app`)

---

## 📁 Project Structure

```
vo-studio-pro/
├── public/
│   └── index.html          ← Full frontend app
├── netlify/
│   └── functions/
│       ├── _db.js          ← Shared DB helper
│       ├── auth.js         ← Register / Login
│       ├── clients.js      ← Client CRUD
│       └── scripts.js      ← Script save/list/delete
├── schema.sql              ← Run once in Neon console
├── netlify.toml            ← Netlify config
├── package.json            ← Dependencies
└── README.md               ← This file
```

---

## 🔧 Local Development (Optional)

```bash
npm install
npx netlify dev
```

Make sure you have the Netlify CLI and a `.env` file with:
```
DATABASE_URL=your_neon_connection_string
JWT_SECRET=your_secret
```
