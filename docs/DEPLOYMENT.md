# Static deployment

Build locally with `npm ci && npm run build`. Serve dist with `npm run preview`. Production needs HTTP(S), JavaScript modules, module workers and the application/wasm MIME type. The relative base supports a repository subdirectory.

## GitHub Pages

1. Create an empty public GitHub repository named mosaic in your own account. Leave the initialization options empty.
2. From the local repository, check `git status`. Commit intended source changes and both lockfiles. Build outputs are ignored.
3. Replace YOUR_ACCOUNT below with your GitHub account name. If a remote already exists, inspect `git remote -v` before choosing its name.

```bash
git remote add origin https://github.com/YOUR_ACCOUNT/mosaic.git
git push -u origin main
```

4. In repository Settings → Pages, choose GitHub Actions as the build source.
5. Open Actions → Studio checks and Pages → Run workflow on main. The verify job builds and tests the static output. The deploy job publishes the verified artifact when manually triggered on the default branch.
6. Open the deployment URL shown by Actions. Load an example, start evolution and save/reopen a project there to confirm the hosted worker and WASM paths.

## Cloudflare Pages

Build the same dist folder locally. In Workers & Pages, create a Pages project using Direct Upload. Upload the contents of dist with index.html at the root. Open the assigned URL and perform the same smoke test. No environment variables, secrets or backend service are needed by the site. External deployment requires the repository owner's account.
