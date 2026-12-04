# BA feedback service

The prototype sends and reads comments in place through the Cloudflare Worker in `feedback-api/worker.js`. The Worker uses a narrowly scoped GitHub token stored as a Cloudflare secret and GitHub Issues as the shared comment store; no database is required. The existing GitHub Actions workflow mirrors those issues to `feedback/ba-comments.json`, so feedback is available in a repository clone as well.

## One-time setup

1. In GitHub, create a fine-grained personal access token for **only** `vietbe04/khcn`, with the Issues permission set to **Read and write**. Do not put the token in this repository or in `feedback/config.js`.
2. In Cloudflare Turnstile, create a **Managed** widget and allow the hostname `vietbe04.github.io`. The site key is public; keep the secret key private.
3. In Cloudflare, create a Worker named `khcn-feedback-proxy`. Paste `feedback-api/worker.js` into its editor and deploy it.
4. In the Worker settings, add the text variable `ALLOWED_ORIGIN` with value `https://vietbe04.github.io`, and add `GITHUB_TOKEN` and `TURNSTILE_SECRET` as **secrets**. Save and deploy.
5. Copy the Worker URL, such as `https://khcn-feedback.<account>.workers.dev`. Set `window.KHCN_FEEDBACK_API` and the Turnstile site key in `feedback/config.js`.
6. Commit and push the repository changes. GitHub Pages will deploy the updated prototype. Test comments from the published `https://vietbe04.github.io/khcn/` site; opening the HTML directly from disk has no cross-origin access to the Worker and will save comments in that browser only.

After setup, submitting a comment stays on the current screen. Turnstile verifies the submission; the Worker creates the GitHub Issue and returns it to the prototype immediately. Issues and their contents are public because this repository is public. GitHub Actions copies feedback into `ba-comments.json` after issue changes.

To update the Worker later, redeploy the contents of `feedback-api/worker.js` in the Cloudflare Worker editor. Never expose or commit `GITHUB_TOKEN`.
