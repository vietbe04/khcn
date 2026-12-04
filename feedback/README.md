# BA feedback archive

BA comments are submitted as GitHub Issues from the prototype. The `ba-comments.json` file is synchronized from those Issues by `.github/workflows/sync-ba-feedback.yml` and committed to the repository, so it can be read and edited after cloning the repo.

Keep the hidden `BA_FEEDBACK` metadata comment in an issue body when editing feedback; it maps the thread back to its page and UI component. Close an issue when its feedback is resolved.