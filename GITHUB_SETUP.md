# StitchVault — GitHub Setup Guide

A plain-English walkthrough from downloaded archive to running container,
with automatic image builds on every push.

---

## What you'll end up with

```
github.com/YOU/stitchvault          ← your code lives here
        │
        │ push to main
        ▼
GitHub Actions builds Docker images  ← automatic, free
        │
        ▼
ghcr.io/YOU/stitchvault-backend:latest
ghcr.io/YOU/stitchvault-frontend:latest
        │
        │ docker compose pull
        ▼
Your server / NAS / Pi               ← one command to deploy
```

---

## Prerequisites

You'll need these installed on your computer:

- **Git** — https://git-scm.com/downloads
- **A GitHub account** — https://github.com/join (free)

That's it. Docker only needs to be installed on the machine you want to *run* StitchVault on, not your laptop.

---

## Step 1 — Install Git (if you haven't)

**Windows:** Download and run the installer from https://git-scm.com/downloads
  - During install, choose "Git from the command line and also from 3rd-party software"
  - Everything else can stay as default

**macOS:** Open Terminal and run:
```bash
git --version
```
If it's not installed, macOS will prompt you to install it automatically.

**Linux:**
```bash
sudo apt install git    # Debian/Ubuntu
sudo dnf install git    # Fedora
```

---

## Step 2 — Configure Git (first time only)

Open a terminal (or Git Bash on Windows) and run:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

Use the same email address as your GitHub account.

---

## Step 3 — Create a GitHub repository

1. Go to **https://github.com/new**
2. Fill in the form:
   - **Repository name:** `stitchvault`
   - **Description:** `Self-hosted knitting & sewing pattern manager` (optional)
   - **Visibility:** Public  ← important for free image hosting
   - **⚠️ Do NOT tick** "Add a README file", "Add .gitignore", or "Choose a licence"
     (the project already has all of these)
3. Click **Create repository**
4. You'll see an empty repo page. Leave this tab open — you'll need the URL.

---

## Step 4 — Extract the project files

**macOS / Linux:**
```bash
# Navigate to wherever you downloaded the archive
cd ~/Downloads

# Extract it
tar xzf stitchvault.tar.gz

# Move into the folder
cd stitchvault
```

**Windows (PowerShell):**
```powershell
cd ~\Downloads
tar -xzf stitchvault.tar.gz
cd stitchvault
```

---

## Step 5 — Push to GitHub

Still in the `stitchvault` folder, run these commands one at a time.
Replace `YOUR_USERNAME` with your actual GitHub username.

```bash
# Initialise a git repository in this folder
git init

# Stage all the files
git add .

# Create the first commit
git commit -m "feat: initial StitchVault commit"

# Rename the branch to 'main'
git branch -M main

# Connect your local folder to GitHub
git remote add origin https://github.com/YOUR_USERNAME/stitchvault.git

# Push everything up
git push -u origin main
```

When prompted, enter your GitHub username and password.

> **Note on passwords:** GitHub no longer accepts your account password for git
> operations. You need a **Personal Access Token** instead. Create one at:
> https://github.com/settings/tokens/new
> — tick the **`repo`** scope, generate it, and use that as your password.
> You only need to do this once; Git will remember it.

---

## Step 6 — Check the Actions workflow

1. Go to your repo on GitHub: `https://github.com/YOUR_USERNAME/stitchvault`
2. Click the **Actions** tab at the top
3. You should see a workflow called **"Build & Publish Docker Image"** running (yellow spinner)
4. Click into it to watch the live logs
5. It will take **5–10 minutes** the first time — it's building images for three architectures (x86_64, ARM64, ARMv7)
6. When it goes green ✅, your images are published

---

## Step 7 — Make the images publicly pullable

After the first successful build, two packages appear on your GitHub profile.
By default they're private — change them to public so you can pull without logging in:

1. Go to **https://github.com/YOUR_USERNAME?tab=packages**
2. Click **stitchvault-backend**
3. On the right side, click **Package settings**
4. Scroll to the bottom → **Danger Zone** → **Change visibility** → **Public** → confirm
5. Go back and repeat for **stitchvault-frontend**

---

## Step 8 — Deploy on your server

SSH into your server (or open a terminal on your home machine), then:

```bash
# Download just the compose file — no need to clone the whole repo
curl -O https://raw.githubusercontent.com/YOUR_USERNAME/stitchvault/main/docker-compose.prod.yml

# Start StitchVault (replace YOUR_USERNAME)
GITHUB_USER=YOUR_USERNAME docker compose -f docker-compose.prod.yml up -d
```

Open **http://YOUR_SERVER_IP:8484** — StitchVault is running! 🎉

---

## Updating in the future

Any time you want to update to the latest version:

**On your computer** — make changes, then:
```bash
git add .
git commit -m "your description of changes"
git push
```
GitHub Actions will automatically rebuild the images.

**On your server** — pull the new images:
```bash
GITHUB_USER=YOUR_USERNAME docker compose -f docker-compose.prod.yml pull
GITHUB_USER=YOUR_USERNAME docker compose -f docker-compose.prod.yml up -d
```

---

## Troubleshooting

**"Permission denied" when pushing:**
You need a Personal Access Token. See the note in Step 5.

**Actions workflow isn't appearing:**
Make sure the file `.github/workflows/docker-publish.yml` was included in your commit.
Run `git log --name-only` to check what files were committed.

**Images are still private after Step 7:**
You may need to wait a minute and refresh the page.

**Port 8484 is already in use:**
Edit `docker-compose.prod.yml` and change `8484:80` to another port, e.g. `8585:80`.

**Container won't start:**
Check the logs:
```bash
docker compose -f docker-compose.prod.yml logs
```
