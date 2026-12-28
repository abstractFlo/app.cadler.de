# app.cadler.de

Builds [cadler](https://github.com/abstractFlo/cadler) for the browser and puts it online at
https://app.cadler.de. There is no code of cadler here, only the way from a release to the server.

```
release of cadler → cadler.json here → build → checks → image → server
```

1. A release is published in `abstractFlo/cadler`. Its workflow `web.yml` writes the version into `cadler.json` here,
   with the commit of smlib-rs that `main` had at that moment. Pre-releases and drafts are left out.
2. That push starts [`web.yml`](.github/workflows/web.yml): it fetches both, builds the kernel for WebAssembly and the
   app, and puts them into an nginx image.
3. The image has to answer (`check-server.sh`), and the app has to start in Chromium and build an example
   (`check-app.ts`). Otherwise the version that is online stays.
4. The server starts the image, and the page online has to show the new version.

`cadler.json` on `main` is what is online:

```json
{ "cadler": "v0.3.0", "smlib-rs": "<commit>" }
```

- **Back to an older version**: revert the commit that changed `cadler.json`, and push.
- **After a change of `nginx.conf`, `stack.yml` or the `Dockerfile`**: Actions → Web → Run workflow.
- **To try something without going online**: push a branch with a `cadler.json` (`cadler` may be a commit too) and run
  the workflow on it: `gh workflow run web.yml --ref <branch>`.

## What it needs

| Where | Secret | What |
|---|---|---|
| here | `CADLER_READ_KEY` | reads `abstractFlo/cadler`, which is private (deploy key there, read only) |
| here | `SSH_DEPLOY_KEY`, `SSH_KNOWN_HOSTS`, `DEPLOY_HOST` | the way to the server, the same as in `cadler-website` |
| `abstractFlo/cadler` | `CADLER_WEB_KEY` | writes `cadler.json` here (deploy key here) |

The domain `app.cadler.de` needs an A record that leads to the server; Traefik there gets the certificate by itself.
