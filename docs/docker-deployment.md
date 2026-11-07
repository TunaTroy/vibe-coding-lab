# Docker deployment

Start the stack on the server:

```sh
docker compose up -d --build
```

Copy `docker.env.example` to `.env` in the repository root on the VPS, then set `POSTGRES_PASSWORD` and `JWT_SECRET` to separate random values. These values are required by Compose; it will stop with an error if either is missing. Do not commit the server's `.env` file.

The frontend is available at `http://SERVER_IP:5003` by default. PostgreSQL listens on port `5432` inside the Docker network and is published as host port `5433`. The backend and Adminer connect to it as `db:5432`.

Adminer is published on the server's loopback interface at port `18080`, so it is not reachable directly from the network. From your workstation, open an SSH tunnel:

```sh
ssh -N -L 18080:127.0.0.1:18080 USER@SERVER_IP
```

Then open `http://127.0.0.1:18080`. In Adminer use system `PostgreSQL`, server `db:5432`, username `postgres`, database `todo_app`, and the `POSTGRES_PASSWORD` configured for the deployment. Local tools can connect to the host at port `5433`.

Ports can be changed through the server's Compose `.env` file:

```dotenv
FRONTEND_PORT=5003
ADMINER_PORT=18080
```

`FRONTEND_PORT` is published on all host interfaces. `ADMINER_PORT` remains bound to `127.0.0.1`; change only its number, and forward the same number on the left and right sides of the SSH `-L` option. PostgreSQL remains private regardless of its internal port.

## GitHub Actions deployment

The workflow in `.github/workflows/ci-cd.yml` runs on pull requests to `master` and pushes to `master`. CI installs dependencies, parses all frontend JS/JSX source, type-checks the backend without emitting build files, and runs frontend and backend tests. CI does not build production bundles or Docker images.

After CI passes on a push to `master`, CD connects to the VPS over SSH, runs `git pull --ff-only origin master` in the deployment directory, then runs `docker compose up -d --build`.

Recommended VPS setup: create a dedicated Linux account named `deploy`, check out this repository at `/opt/vibe-coding-lab`, and allow that account to run Docker Compose. The account needs write access to the checkout so `git pull` can update it. Use a strong unique SSH password and keep it only in GitHub Actions Secrets.

Configure these repository Actions secrets:

- `DEPLOY_HOST`: VPS hostname or IP.
- `DEPLOY_USER`: SSH account on the VPS.
- `DEPLOY_PASSWORD`: SSH password for that account.
- `DEPLOY_KNOWN_HOSTS`: trusted `known_hosts` entry for the VPS. Obtain it with `ssh-keyscan -H VPS_IP` and verify the host key fingerprint with your VPS provider before saving it.

Configure this Actions variable:

- `DEPLOY_PATH`: absolute path to the checked-out repository on the VPS, for example `/opt/vibe-coding-lab`.

The VPS must have SSH password authentication enabled, Docker Compose installed, the repository checked out at `DEPLOY_PATH` on branch `master`, and Git credentials configured there if the repository is private. Keep the deployment `.env` file on the VPS; the workflow does not copy secrets or environment files. Merging a pull request into `master` creates a push event, so it runs CI and then deploys after the checks pass; direct pushes to `master` follow the same path.
