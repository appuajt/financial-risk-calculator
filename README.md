# Financial Risk Calculator

## Preview (local)

You need **Node.js** (includes `npm`) on your PATH.

1. Install [Node.js LTS](https://nodejs.org) if `npm` is missing, then restart Cursor.
2. In this folder run **`npm install`** once.
3. Start the dev server: **`npm run dev`**  
   Or **Command Palette** → **Tasks: Run Task** → **Start dev server (Vite)**.
4. Open **http://localhost:5173** in Simple Browser (**Cmd+Shift+P** → **Simple Browser: Show**).

If `npm` still fails in the terminal, install [nvm](https://github.com/nvm-sh/nvm), run `nvm install` in this repo (see `.nvmrc`), then open a new terminal.

## Preview (Dev Container)

If you use Docker: **Command Palette** → **Dev Containers: Reopen in Container**. After setup, run the **Start dev server (Vite)** task and open **http://localhost:5173**.

## Deploy to GitHub Pages (shareable link)

The repo includes [`.github/workflows/deploy-github-pages.yml`](.github/workflows/deploy-github-pages.yml). It builds with `VITE_BASE=/<repo-name>/` so assets work under `https://<user>.github.io/<repo>/`.

1. **Create a repository** on [GitHub](https://github.com/new) (name it what you want the URL path to be, e.g. `financial-risk-calculator`).
2. **Push this project** to the default branch (`main` or `master` — both trigger the workflow).
3. In the repo on GitHub: **Settings → Pages → Build and deployment → Source**: choose **GitHub Actions** (not “Deploy from a branch”).
4. Open **Actions**, wait for **Deploy to GitHub Pages** to finish (green).
5. **Shareable URL:** `https://<your-username>.github.io/<repository-name>/`

If you rename the repository later, update nothing in code: the workflow sets `VITE_BASE` from the repo name automatically. To test a production build locally:

```bash
VITE_BASE=/your-repo-name/ npm run build && npx vite preview
```

(Use the same `your-repo-name` as on GitHub.)
