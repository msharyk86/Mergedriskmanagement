# Mergedriskmanagement

Template Update Accelerator UI for managing Predict360 import-template workflows across Risk, Controls, OEP, and DAP sections.

## Beginner quick start (GitHub Codespaces) — easiest

If this is your first time and you do not have files on your computer, use this path.

1. Open this repository on GitHub.
2. Click the green **Code** button.
3. Click the **Codespaces** tab.
4. Click **Create codespace on main**.
5. Wait until the online VS Code screen opens.
6. At the bottom, click **Terminal** (or press ``Ctrl+` ``) to open the terminal.
7. Paste these commands one by one:

   ```bash
   pwd
   ls
   ls package.json
   npm install
   npm run dev
   ```

8. After `npm run dev`, Codespaces will show a popup to open the app. Click **Open in Browser**.
   - If no popup appears, open the **Ports** tab and click the forwarded URL for port **5173**.

You should now see the application running in your browser.

---

## What each command means (simple explanation)

- `pwd` → shows where you are currently.
- `ls` → shows files in current folder.
- `ls package.json` → confirms you are in the correct project folder.
- `npm install` → installs app dependencies.
- `npm run dev` → starts the app.

---

## Common error and how to fix it

### Error

```text
npm ERR! enoent Could not read package.json
```

### Meaning

You are in the wrong folder.

### Fix

Run:

```bash
cd /workspaces
ls
```

Then enter the folder that contains this project and run:

```bash
cd /workspaces/<your-repo-folder>
ls package.json
npm install
npm run dev
```

If `ls package.json` says file not found, you are still in the wrong folder.

---


## If your terminal shows `/workspaces/Crowe_Content_Update`

Your log shows this exact path: `/workspaces/Crowe_Content_Update`.
That means Codespaces is opened on a **different/empty repository**, not this project folder.

Do this exactly:

1. In GitHub, open the repository that contains this app code (`Mergedriskmanagement`).
2. Click **Code** -> **Codespaces** -> **Create codespace on main** (from that repo).
3. In the new terminal run:

   ```bash
   pwd
   ls
   ls package.json
   npm install
   npm run dev
   ```

If you must stay in the current Codespace, clone the correct repo into `/workspaces` and run from there:

```bash
cd /workspaces
git clone <URL-of-the-repo-that-has-this-code>
cd Mergedriskmanagement
ls package.json
npm install
npm run dev
```

---

## Optional: run on your own computer (later)

If you want to run locally outside Codespaces:

```bash
git clone <your-repository-url>
cd <your-repo-folder>
npm install
npm run dev
```

Then open `http://localhost:5173`.

---

## Build check (optional)

```bash
npm run build
```
