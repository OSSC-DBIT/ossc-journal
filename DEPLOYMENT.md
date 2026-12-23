# Deployment

How the OSSC Journal is deployed: a **self-hosted GitHub Actions runner** on the club server builds and runs the site in Docker on `localhost:8080`, and **Cloudflare Tunnel** exposes it at a subdomain of `ossc-dbit.org.in`. No ports need to be opened on the server.

```
push to main ─▶ GitHub Actions (self-hosted runner on server)
                   └─ docker compose up -d --build  ─▶  container :8080
                                                           ▲
                        Cloudflare Tunnel (cloudflared) ───┘  ─▶  https://blog.ossc-dbit.org.in
```

## Recommended subdomain

**`blog.ossc-dbit.org.in`** is the primary recommendation: short, universally understood, and best for search and link recognition.

On-brand alternative: **`journal.ossc-dbit.org.in`** (matches "The OSSC Journal"). Pick one and use it consistently below.

## 1. Server prerequisites

Install Docker Engine and the Compose plugin, then allow your runner user to use Docker:

```bash
# Docker (Debian/Ubuntu example)
curl -fsSL https://get.docker.com | sh

# let the current user run docker without sudo (log out/in after)
sudo usermod -aG docker "$USER"
```

Verify: `docker run --rm hello-world`.

## 2. Register the self-hosted runner

Register at the **organization** level (reusable across repos) or on this repo. In GitHub:
`OSSC-DBIT org → Settings → Actions → Runners → New runner` (or `repo → Settings → Actions → Runners`). Follow the shown commands, then when it asks for labels, add the ones the deploy workflow expects:

```
self-hosted, ossc-server
```

Install it as a service so it survives reboots:

```bash
cd actions-runner
./config.sh --url https://github.com/OSSC-DBIT --token <TOKEN> --labels ossc-server
sudo ./svc.sh install
sudo ./svc.sh start
```

> Security: the deploy workflow runs only on push to `main` and manual dispatch, never on pull requests, so untrusted PR code is never executed on your server. Keep this runner on repos you trust.

## 3. First deploy

Push to `main` (or run the **Deploy** workflow manually from the Actions tab). The runner will:

1. check out the repo,
2. `docker compose up -d --build` (container `ossc-blog` listening on `:8080`),
3. prune old images and health-check `http://localhost:8080/`.

Confirm on the server:

```bash
docker ps
curl -I http://localhost:8080/
```

## 4. Cloudflare Tunnel

Install `cloudflared` and authenticate (opens a browser to pick the `ossc-dbit.org.in` zone):

```bash
# install (Debian/Ubuntu example)
curl -fsSL https://pkg.cloudflare.com/cloudflared/install.sh | sudo bash   # or your distro's package

cloudflared tunnel login
cloudflared tunnel create ossc-blog
```

Create `~/.cloudflared/config.yml` (use the tunnel UUID that `create` printed):

```yaml
tunnel: <TUNNEL-UUID>
credentials-file: /home/<user>/.cloudflared/<TUNNEL-UUID>.json

ingress:
  - hostname: blog.ossc-dbit.org.in
    service: http://localhost:8080
  - service: http_status:404
```

Route DNS and run the tunnel as a service:

```bash
cloudflared tunnel route dns ossc-blog blog.ossc-dbit.org.in
sudo cloudflared service install
sudo systemctl enable --now cloudflared
```

Cloudflare creates the `CNAME` for `blog` automatically. Within a minute, **https://blog.ossc-dbit.org.in** serves the blog, with HTTPS terminated at Cloudflare's edge.

## 5. Ongoing

- Every merge to `main` redeploys automatically through the runner.
- Roll back by reverting the commit (the next deploy rebuilds the previous state), or on the server: `docker compose up -d` after `git checkout <good-commit>`.
- Logs: `docker compose logs -f` on the server; `sudo journalctl -u cloudflared -f` for the tunnel.
- Change the port by editing `docker-compose.yml` and the tunnel `service:` line to match.

## Maintainers: protect the main branch

So that anyone can contribute by pull request but nothing lands on `main` unreviewed, run this once after the repo exists (as an org admin, with `gh` logged in):

```bash
./scripts/setup-branch-protection.sh OSSC-DBIT/ossc-journal
```

It blocks direct pushes to `main` and requires: a pull request, at least one approving review, passing CI (`Validate content` and `Build Docker image`), resolved conversations, linear history, and no force-pushes or deletions. See the script header for options (`ENFORCE_ADMINS`, `CODEOWNER_REVIEWS`). To route reviews automatically, create a `maintainers` team in the org, give it write access, and the `.github/CODEOWNERS` entry will request it on every PR.

## Alternative: no server

If you ever want a zero-server option, the repo also builds as plain static files and can be served by GitHub Pages or any static host. See `README.md`.
