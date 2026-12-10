# Neth Web

The Neth web app serves the market intelligence workspace and the pitch deck at `/deck/neth-deck`. It uses Next.js App Router, React and CSS Modules for page and feature styles.

## Build in the sandbox

Run these commands in the project's Ubuntu LTS Azure build sandbox from this repository. The Dockerfile uses the committed Bun lockfile, builds Next in standalone mode, and packages the server in an unprivileged Ubuntu 24.04 container. The runtime accepts no build credentials.

```sh
docker build --target runner -t neth-web:dev .
docker run --rm --name neth-web --env-file .env.example -p 127.0.0.1:3000:3000 neth-web:dev
```

Use `GET /healthz` for HTTP readiness. A deployment gateway must send `/api/*`, including WebSocket upgrades, to the backend on the same public origin. Send other requests to this web service. Serve the public origin over HTTPS for service workers, microphone access and installation.

## Service configuration

| Variable | Purpose |
| --- | --- |
| `HOSTNAME` | Host interface for the Next standalone server. Use `0.0.0.0` inside the container. |
| `PORT` | Port for the Next server and the container health probe. |
| `WEB_HOST_PORT` | Loopback port published by development Compose. |
| `WEB_IMAGE_TAG` | Version tag for the development container. |

The deployment gateway and backend manage authentication and upstream addresses. Set development values in an ignored `.env` using [.env.example](.env.example).

## Run an existing development image

With the project image already available locally, Apple Container can launch it without building on the laptop.

```sh
container run --rm --name neth-web --env-file .env -p 127.0.0.1:3000:3000 neth-web:dev
```

On the Ubuntu sandbox, `docker compose up --build` builds and starts the development service. Production uses Terraform-managed Azure infrastructure.

## Install and offline checks

Visit the site over HTTPS. A supporting browser offers the install button when the app is eligible. Safari users can choose **Add to Home Screen** in the browser’s share menu. After the first online visit, disconnect and reload a page to see the offline fallback in the selected language. Reconnect and retry to return to the original page. The service worker caches the public fallback and its assets. Sessions, workspace responses, and API data stay outside the offline cache.

When changing `public/offline.html`, `public/offline.js`, `public/offline.css` or the 192px icon, update the corresponding SHA-256 digest in `public/sw.js`. The service worker derives its cache version from those digests and verifies each asset during installation.
