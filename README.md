# DeepSeek Harness Web (Hostinger)

Hostinger Node.js launcher for `@deepseek-ai/dsh` (`dsh --profile web`) configured for `decisive-salmon-swallow-73.hostingersite.com`.

## Files

- `package.json`: Pins `@deepseek-ai/dsh` (updated automatically by `.github/workflows/auto-update.yml`).
- `server.js`: CommonJS entry wrapper for LiteSpeed (`lsnode.js`) with `NARB_DISABLE_NATIVE_CACHE=1` and fast Gemini model defaults (`GEMINI_API_KEY`).
- `.github/workflows/auto-update.yml`: Daily GitHub Actions check that bumps `@deepseek-ai/dsh` when a new version is published to npm and pushes to trigger Hostinger Git auto-deployment.

## Environment Variables (Hostinger)

- `GEMINI_API_KEY`: Required for the pre-configured Google Gemini models.
- `PUBLIC_HOST` / `PUBLIC_URL`: Optional overrides (defaults to `decisive-salmon-swallow-73.hostingersite.com`).
