# 🧶 StitchVault

**Self-hosted pattern library and yarn stash manager for knitters, crocheters, and sewists.**

StitchVault is a Ravelry-inspired app you run on your own server — no subscriptions, no ads, no data sharing. It integrates with FreeSewing and Seamly2D for pattern generation and drafting.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Pattern Library** | Upload PDFs, add metadata, tag & filter, view in-browser |
| **In-Browser PDF Viewer** | Read patterns without downloading |
| **Yarn Stash** | Track weight, fibre, colour, yardage, quantity |
| **Project Tracker** | WIP tracking, progress bar, link patterns & yarn |
| **Tools & Needles** | Catalogue your full needle and hook kit |
| **Dashboard** | Charts, stats, recent activity at a glance |
| **FreeSewing Integration** | Direct link to generate bespoke sewing patterns |
| **Seamly2D Integration** | Download pattern files for grading |
| **Ravelry Link** | Browse Ravelry patterns from the dashboard |
| **Search & filtering** | By craft, status, weight, designer, and more |
| **Docker deployment** | Single command to run anywhere |
| **Multi-arch images** | Works on x86 servers and Raspberry Pi (ARM) |

---

## 🚀 Quickest Deployment (Recommended)

If you just want to **run StitchVault** without cloning the repo, use the production compose file which pulls pre-built images from GitHub Container Registry:

```bash
# 1. Download the production compose file
curl -O https://raw.githubusercontent.com/YOUR_USERNAME/stitchvault/main/docker-compose.prod.yml

# 2. Run it (replace YOUR_USERNAME with your GitHub username)
GITHUB_USER=YOUR_USERNAME docker compose -f docker-compose.prod.yml up -d
```

Then open **http://localhost:8484** in your browser. Done.

### To update to the latest version later:

```bash
GITHUB_USER=YOUR_USERNAME docker compose -f docker-compose.prod.yml pull
GITHUB_USER=YOUR_USERNAME docker compose -f docker-compose.prod.yml up -d
```

---

## 🛠️ Deploy from Source (Build Locally)

If you want to modify the code and build your own images:

```bash
git clone https://github.com/YOUR_USERNAME/stitchvault
cd stitchvault
docker compose up -d --build
```

---

## 📦 Setting Up the GitHub Repository

> **First time? Follow these steps to get everything on GitHub with automatic image builds.**

### Step 1 — Create the GitHub repository

1. Go to [github.com/new](https://github.com/new)
2. Set the repository name to **`stitchvault`**
3. Leave it **Public** (required for free ghcr.io image hosting) — or Private if you have GitHub Pro
4. **Do not** tick "Add a README" or any other initialisation options
5. Click **Create repository**

### Step 2 — Extract and prepare the project files

Extract the downloaded `stitchvault.tar.gz` archive:

**On macOS / Linux:**
```bash
tar xzf stitchvault.tar.gz
cd stitchvault
```

**On Windows (PowerShell):**
```powershell
tar -xzf stitchvault.tar.gz
cd stitchvault
```

### Step 3 — Initialise git and push to GitHub

```bash
git init
git add .
git commit -m "feat: initial StitchVault commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/stitchvault.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

### Step 4 — Watch the images build automatically

1. Go to your repository on GitHub
2. Click the **Actions** tab
3. You'll see a workflow called **"Build & Publish Docker Image"** running
4. It takes about 5–10 minutes the first time (building for x86, ARM64, and ARMv7)
5. Once it's green ✅, your images are live at:
   - `ghcr.io/YOUR_USERNAME/stitchvault-backend:latest`
   - `ghcr.io/YOUR_USERNAME/stitchvault-frontend:latest`

### Step 5 — Make the packages public (one-time)

By default, packages published to ghcr.io are private. To allow pulling without authentication:

1. Go to your GitHub profile → **Packages**
2. Click `stitchvault-backend` → **Package settings** → scroll to **Danger Zone** → **Change visibility** → Public
3. Repeat for `stitchvault-frontend`

Now anyone (including you on your server) can `docker pull` without logging in.

### Step 6 — Deploy on your server

```bash
# On your server / NAS / Raspberry Pi:
curl -O https://raw.githubusercontent.com/YOUR_USERNAME/stitchvault/main/docker-compose.prod.yml
GITHUB_USER=YOUR_USERNAME docker compose -f docker-compose.prod.yml up -d
```

---

## 🏷️ Releasing Versions

To create a tagged release (e.g. `v1.0.0`), which publishes versioned images alongside `latest`:

```bash
git tag v1.0.0
git push origin v1.0.0
```

The CI will automatically build and push:
- `ghcr.io/YOUR_USERNAME/stitchvault-backend:v1.0.0`
- `ghcr.io/YOUR_USERNAME/stitchvault-backend:1.0`
- `ghcr.io/YOUR_USERNAME/stitchvault-backend:latest`

To pin your server to a specific version (so updates don't happen unintentionally):

```yaml
# In docker-compose.prod.yml, change :latest to the version tag:
image: ghcr.io/YOUR_USERNAME/stitchvault-backend:v1.0.0
```

---

## 🗂️ Data & Backups

All data lives in a Docker named volume (`stitchvault-data`):

- `stitchvault.db` — SQLite database (patterns, yarn, projects, tools)
- `uploads/patterns/` — Your uploaded PDF files
- `uploads/images/` — Cover photos

### Back up

```bash
docker run --rm \
  -v stitchvault_stitchvault-data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/stitchvault-backup-$(date +%Y%m%d).tar.gz /data
```

### Restore

```bash
docker run --rm \
  -v stitchvault_stitchvault-data:/data \
  -v $(pwd):/backup \
  alpine tar xzf /backup/stitchvault-backup-20240101.tar.gz -C /
```

---

## 🌐 Exposing to the Internet (Optional)

**Caddy (simplest — auto HTTPS):**
```
stitchvault.yourdomain.com {
    reverse_proxy localhost:8484
}
```

**Cloudflare Tunnel (no port forwarding needed):**
```bash
cloudflared tunnel --url http://localhost:8484
```

**Nginx Proxy Manager:** Point a proxy host to `http://YOUR_SERVER_IP:8484` and enable SSL.

---

## ✂️ FreeSewing Integration

When adding a sewing pattern, enter the **FreeSewing design name** (e.g. `brian`, `simon`, `carlita`, `bella`, `sandy`). The pattern detail page will show a direct **"Open in FreeSewing"** button to generate that design with your measurements.

Browse all designs: https://freesewing.eu/designs

---

## 📐 Seamly2D Integration

[Seamly2D](https://seamly.io) is open source pattern drafting software (Windows/macOS/Linux). Upload `.val` or `.sm2d` files alongside your PDF patterns — the detail page shows a download button to open them in Seamly2D for grading and adjustments.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│           Docker Compose                │
│                                         │
│  ┌────────────────┐  ┌───────────────┐  │
│  │   Frontend     │  │   Backend     │  │
│  │  React 18 SPA  │  │  Express.js   │  │
│  │  Nginx proxy   │◄─┤  SQLite DB    │  │
│  │  Port 8484     │  │  Port 3001    │  │
│  └────────────────┘  └──────┬────────┘  │
│                             │           │
│                    ┌────────▼────────┐  │
│                    │  Docker Volume  │  │
│                    │  /data          │  │
│                    │  ├ .db          │  │
│                    │  └ uploads/     │  │
│                    └─────────────────┘  │
└─────────────────────────────────────────┘
```

---

## 📋 API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/patterns` | List patterns (`?craft=`, `?status=`, `?search=`) |
| GET | `/api/patterns/:id` | Get single pattern |
| POST | `/api/patterns` | Create pattern (multipart/form-data) |
| PUT | `/api/patterns/:id` | Update pattern |
| DELETE | `/api/patterns/:id` | Delete pattern |
| GET | `/api/patterns/:id/download` | Download pattern file |
| GET | `/api/yarn` | List yarn stash |
| POST | `/api/yarn` | Add yarn entry |
| PUT | `/api/yarn/:id` | Update yarn |
| DELETE | `/api/yarn/:id` | Delete yarn |
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create project |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |
| GET | `/api/tools` | List tools |
| POST | `/api/tools` | Add tool |
| PUT | `/api/tools/:id` | Update tool |
| DELETE | `/api/tools/:id` | Delete tool |
| GET | `/api/stats` | Dashboard statistics |

---

## 🛠️ Development

Run locally without Docker:

```bash
# Terminal 1 — Backend
cd backend
npm install
DATA_DIR=./data node server.js

# Terminal 2 — Frontend
cd frontend
npm install
npm start   # proxies /api to localhost:3001
```

---

*Built with ❤️ for the fibre arts community. MIT licence.*
