# Secrets: what exists, where it lives, how to rotate it

This app uses two kinds of API token for each service it runs on:

| | **CI Tokens** (`able-site-ci`) | **Claude Code Tokens** (`able-site-claude-code`) |
|---|---|---|
| Used by | GitHub Actions, on every deploy | Claude Code sessions on this app: setting it up, then building and debugging it, including Production and Previews |
| Stored in | this repo's GitHub Actions secrets | the **network secrets** of this app's **Agent Environment** (its own Claude Code cloud environment, named with the App Name) |
| Scope | as narrow as each service allows, for this one app | this app's own resources in each service, with only the permissions Claude needs |
| Lifetime | long-lived; rotate occasionally | optional; can expire or be revoked any time |
| If removed | deploys stop | Claude can't look into this app's infrastructure; deploys keep working |

**One Agent Environment per app.** Every Claude Code session on this app,
including the one that set it up, runs on its Agent Environment: the
Claude Code cloud environment named with the App Name ("Able Site"), which
is used for nothing else. Its tokens never reach another app.
**Full** network access is recommended: nothing gets blocked, and the
tokens are still sent only to their own hosts (Claude never sees their
values). What Full gives up is a limit on where data a session reads, such
as the app's data or logs, could be sent. If you want that limit, use
**Limited** access: its allowlist holds the token hosts, this app's
Production addresses and the services' docs, plus wildcards you add
yourself so Claude can reach Previews:

- `*.<account>.workers.dev` (every Preview, and Production until it has a
  domain of its own)

For observability it also
needs the Grafana Stack's host, and `github.com` plus
`release-assets.githubusercontent.com`, from which `scripts/gcx` installs
Grafana's CLI the first time a session uses it.

Deploys need **only** the CI Tokens, one for each service. Everything
else is committed in `.github/deploy.env`, which holds only non-secret IDs
and names.

## The CI Tokens (GitHub secrets)

Manage them at `https://github.com/<owner>/<repo>/settings/secrets/actions`.

| Secret | What it is | Minimum scope | Why it needs that |
|---|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare **account API token** (starts with `cfat_`), since CI acts for the account rather than one person | `Workers` → `Editor`, limited to **this app's Worker** (`able-site`) | deploys the Worker, and creates and deletes its Previews. It can't reach the account's other Workers, or create or delete one. |
| `R2_UPLOAD_SECRET` | the **Secret Access Key** of an **R2 API token** named `able-site-ci-r2`, made on R2's own **Manage API tokens** page. Its Access Key ID isn't secret: it's `TELEMETRY_R2_ACCESS_KEY_ID` in `.github/deploy.env` | **Object Read & Write** on the one bucket `TELEMETRY_BUCKET` | `frontend.yml` uploads each deploy's source map indexes, which the telemetry proxy reads to map browser errors back to the source. Cloudflare limits a token to one bucket only through R2's S3-compatible API, so it can't be part of `CLOUDFLARE_API_TOKEN`. Without it, deploys still run, with a warning, and browser errors are fingerprinted as `unmapped`. |
| `FACTORY_FIRE_TOKEN` | the API trigger token of the software factory's scheduled task, "Able Site Software Factory Trigger" | that one task: it can only start a run of it, with a message | `factory.yml` fires the task when a GitHub event matters. A run acts as the Factory Owner, so anyone holding the token can start one, with a message they wrote: the `factory` skill checks every message against GitHub before acting. To rotate it, generate a new token in the task's form (**Edit → Triggers → API**), update the secret, and check the next `factory.yml` run's log shows a run link. |

PostHog needs no CI Token: its project key is public by design, and
is a `deploy.env` value.

## The Claude Code Tokens (the Agent Environment)

Find them in the Claude app or on claude.ai: in a Claude Code session on
the Agent Environment, tap the **environment name** in the title bar, then
**Edit** next to it, then **Network secrets**. Older app versions call that
section **API credentials**. Each entry is a host. The value is never
shown, and the network proxy adds it to Claude's requests to that host.

### The baseline

Setup ends with these, and every widening below comes back to them. Each
is named `able-site-claude-code`.

| Service | Host(s) | Token | Baseline permissions | What it lets Claude do |
|---|---|---|---|---|
| Cloudflare | `api.cloudflare.com` | User API token | **Account** policy for your account: `Workers` → `Metadata Read` (on this app's Worker alone, where Cloudflare offers it), `Account Settings` → `Read`, `Account Analytics` → `Read` | inspect the Worker, its deployments, Previews and settings, and read account analytics. It can't read the Worker's code, deploy or change anything: CI does that. |
| Cloudflare, for the Custom Domain | same token | same token | **Zone** policy for that zone only: `DNS` → `Read`, `Zone` → `Read` | inspect the domain's DNS records and zone |
| GitHub | `api.githubcopilot.com` (GitHub's MCP server), saved as `Bearer` | **fine-grained personal access token**, only this repo (see "GitHub security alerts" below) | Repository permissions **Dependabot alerts** and **Code scanning alerts**, both Read-only. GitHub adds **Metadata**: Read-only. Nothing else. | read the repo's security alerts with `scripts/github-alerts` (the `dependencies` skill). Claude Code's own GitHub access can't: its GitHub App has no permission for alerts. |
| Grafana | the Grafana Stack's host (from `GRAFANA_STACK_URL`, `<stack slug>.grafana.net`), saved as `Bearer` | token of the Grafana Stack's **service account** `able-site-claude-code` (**Administration → Users and access → Service accounts**) | basic role **Viewer**, nothing added. Viewer also brings `grafana-kowalski-app.sourcemaps:write` from Frontend Observability's own defaults (uploading source maps; harmless) | query logs, traces and metrics with `scripts/gcx` (the `observability` skill) |
| PostHog | `mcp.posthog.com` (PostHog's MCP server), saved as `Bearer` | **personal API key** named `able-site-claude-code` (PostHog → **Settings → Personal API keys**), made with the **MCP Server** preset | limited to **this app's project** only, every scope it allows set to **Read**. `.mcp.json` also asks the server for its read-only tools. | read product analytics (events, people, insights) through the MCP server (the `analytics` skill). The project key in `deploy.env` isn't a secret: it can only send events. |

If setup needs a token to start wider than this, it narrows the token to
the Baseline as soon as it's done with it, and in any case before it
finishes.

- Cloudflare starts with `Workers` → `Admin`, to create the app's Worker and
  register the account's `workers.dev` subdomain if it has none.
  Attaching the Custom Domain to the Worker needs it too.
- Grafana starts with **Frontend Observability → Editor** added, to create the
  Faro app.
- Cloudflare starts with `Workers R2 Storage` → `Edit`, to create the source map
  bucket and its lifecycle rules. Never kept: the upload's own R2 token
  is a CI Token, and nothing later needs Claude to touch R2.

### Widening a token for a task, then back to the baseline

Claude's tokens stay at the Baseline between tasks. When a task needs
more, for example changing a setting in Cloudflare, Claude says so
before starting, names the exact permission it needs, and guides you
through adding only that. When the task is done, it guides you back to the
Baseline and checks the narrowing worked. Widening is for one task, not a
new Baseline: if the app comes to rely on something permanently, decide that
deliberately and update the Baseline table above in the same change.

Permission names for Cloudflare are on its list at
https://developers.cloudflare.com/fundamentals/api/reference/permissions/
(the API calls the Edit ones "Write").

| Service | Widen | Back to the Baseline | Check |
|---|---|---|---|
| Cloudflare | https://dash.cloudflare.com/profile/api-tokens → the `able-site-claude-code` token → **⋯ → Edit**. Add the permission to the existing policy (to change the Worker: `Workers` → `Edit`; to create one or move its domain: `Workers` → `Admin`; for its live logs: `Workers Tail` → `Read`), or add a Zone policy for one specific zone. Save. The value doesn't change, so nothing to paste. Don't **Roll** it. | **⋯ → Edit** again, remove what was added so the token matches the Baseline table, and save. | Claude makes a read-only call that the removed permission allowed and expects it to fail with 403. For `Workers` back at `Metadata Read`, where reads stay allowed, it aims a write at something that doesn't exist (`DELETE /accounts/<id>/workers/scripts/able-site-not-a-worker`) and expects an authentication error, not "not found". Where neither is possible, you confirm the token's summary shows only the Baseline. |
| Grafana | The Grafana Stack → **Administration → Users and access → Service accounts** → `able-site-claude-code` → **Role** picker. Keep the basic role **Viewer** and add only the one role the task needs: **Frontend Observability → Editor** to create or update the Faro app (basic **Editor** is refused), **Data sources → Writer** to create or edit a data source. Tap **Update**: Grafana doesn't save a role change until you do. The token doesn't change, so nothing to paste. | Remove the added role in the same picker and tap **Update**. **Also** remove `able-site-claude-code` from the **Permissions** tab of anything it created while widened (a data source, say): Grafana gives the creator admin on what it creates, and dropping the role doesn't take that away. | Grafana's reads stay allowed at Viewer, so the check is a *write* that can't change anything. A role change can take a minute to apply, so if the write is still allowed, wait and try once more: aim it at something that doesn't exist (e.g. `PUT /api/datasources/uid/<a uid that doesn't exist>`) and expect 403. For the Faro app, the one allowed real update: `scripts/gcx frontend apps update <slug-id> -f observability/faro-app.yaml` (the slug-id is `.[0].metadata.name` from `scripts/gcx frontend apps get able-site-frontend -o json`, e.g. `able-site-frontend-6445`), the whole, unchanged spec, so it changes nothing even if allowed; it must fail with `missing grafana-kowalski-app.apps:write`. `GET /api/access-control/user/permissions` should list no `…:write`/`…:create`/`…:delete` beyond the Baseline's. Never test with any other real update: a data source update, for one, replaces its whole config. |

### Adding a service

When Claude should be able to inspect a new service (billing, say),
it gets its own `able-site-claude-code` token on the
Agent Environment, with the narrowest Baseline that service allows (read-only
where it offers that), and a row in the Baseline table above. On a
**Limited** Agent Environment, its hosts go on the allowlist too.

### GitHub security alerts

Claude reaches GitHub through Claude Code's own access, which can't read
security alerts, and its proxy owns `api.github.com`. So this token goes
to GitHub's MCP server instead, on `api.githubcopilot.com`, which
`scripts/github-alerts` calls with read-only tools. To make it:

1. Open **https://github.com/settings/personal-access-tokens/new**
   (**Settings → Developer settings → Personal access tokens →
   Fine-grained tokens → Generate new token**).
2. **Token name:** `able-site-claude-code`. **Resource owner:** the repo's
   owner. **Expiration:** your choice; when it lapses, the script says
   so and Claude asks for a new one.
3. **Repository access:** **Only select repositories**, this repo only.
4. **Permissions → Repository permissions:** **Dependabot alerts** and
   **Code scanning alerts**, both **Read-only**. Nothing else.
5. **Generate token**, copy it (it's shown once), and paste it into the
   card Claude shows for `api.githubcopilot.com`.

Claude checks it with `scripts/github-alerts dependabot`. It's the one
Claude Code Token that isn't for a service the app runs on.
The Factory Environment has its own, named `able-site-factory`, made the
same way ("The Factory Environment").
On a **Limited** Agent Environment, `api.githubcopilot.com` goes on the
allowlist too.

## Tokens held by other services

One service sometimes needs a credential for another, for example a
dashboard reading a host's metrics. Claude can't hand over a Claude Code Token (the
proxy holds the value, and Claude never sees it), so such a token is
either created by Claude through an API straight into the service that
needs it, or pasted there by you. It's neither a CI Token nor a Claude
Code Token, and lives only in that service. List each one here.

| Token | Held by | Scope | Rotate |
|---|---|---|---|

The Faro collector URL (`GRAFANA_FARO_URL` in `.github/deploy.env`) isn't a
secret: it ships in the frontend bundle.

## The Factory Environment

The background agents' runs use their own cloud environment, "Able Site
Factory", never the Agent Environment, so they hold none of the Claude
Code Tokens. It has:

- the session's own GitHub access, as the Factory Owner, for this repo:
  reading issues, pull requests and Actions logs, pushing `claude/…`
  branches, and opening and commenting on pull requests;
- a Grafana token of its own, saved as a network secret for the Grafana
  Stack's host: the service account `able-site-factory`, **Viewer**, nothing
  added. Rotate it like the Claude Code Token, in the Factory
  Environment's settings;
- a GitHub token of its own, `able-site-factory`, saved as a network secret
  for `api.githubcopilot.com`: the same two read-only permissions as
  the Agent Environment's ("GitHub security alerts"), so the dependency
  agent can read the security alerts. Rotate it the same way, in the
  Factory Environment's settings;
- the same network access as the Agent Environment: Full, or Limited
  with its allowlist minus the hosts of the services the app runs on.

**To open its settings,** since no session of yours runs on it: open
https://claude.ai/code, tap the environment menu at the bottom of the
prompt box, and open the settings of "Able Site Factory" from there. Its
tokens are under **Network secrets** (**API credentials** in older app
versions). A session on the Agent Environment can't save anything
there: its cards save to the Agent Environment, so the Factory
Environment's tokens are always added by hand here.

**It has no credentials for the services the app runs on, in any
form:** none of the Claude Code Tokens. With Limited access, their hosts
aren't on its allowlist either; with Full, they're reachable, but with
no credentials to use. Keep it that way: a run that could be misled
by text in an issue or a pull request then has no direct path to
Production, only a pull request that a person merges.

**Runs can manage the Factory Owner's scheduled tasks.** Every cloud
session gets the tools to create, change, fire and delete them, and a
scheduled task's form can't take them away. The `factory` skill
forbids it, and that rule is the only guard. It's one more reason the
background agents suit people who trust each other.

## Rotating a CI Token

This is safe at any time and causes no downtime. Do one service at a time,
and copy only one thing at a time.

1. **Create the new token** with the same scope (table above), named
   `able-site-ci`. Copy it.
   - **Cloudflare:** https://dash.cloudflare.com → the account → **Manage
     account → Account API tokens** (account tokens, not My Profile's user
     tokens; never the Global API Key). Either **⋯ → Roll** on the
     existing `able-site-ci` token (same permissions, new value), or
     **Create Token** with only **Workers → Editor**, limited under
     **Specified Workers** to `able-site`. It starts with `cfat_`.
   - **R2 (`R2_UPLOAD_SECRET`):** https://dash.cloudflare.com → the
     account → **R2 Object Storage → Manage API tokens** → **Create
     Account API token**, named `able-site-ci-r2`, with **Object Read & Write** on
     the `TELEMETRY_BUCKET` bucket only. Its **Access Key ID** changes
     too: update `TELEMETRY_R2_ACCESS_KEY_ID` in `.github/deploy.env` in
     the same change as the secret. The secret is the **Secret Access
     Key**, not the token value.
2. **Update the GitHub secret.** In the repo's secrets page, tap the
   secret's ✏️ (**Update**), paste, and tap **Update secret**.
3. **Prove it works.** Re-run the latest workflow on `main` that uses the
   token (Actions → the run → **Re-run all jobs**): **Frontend** for
   Cloudflare.
   A green deploy means the new token works.
4. **Revoke the old token** in the service's dashboard. For Cloudflare:
   **Account API tokens** → **⋯ → Delete**; its **Roll** already
   invalidated the old value, so there's nothing to revoke after a roll.
   For R2: **Manage API tokens** → the old token → **Delete**, once the
   Frontend deploy's log shows the indexes uploaded with no warning.

## Rotating a Claude Code Token

1. Create the new token in the same place as its CI counterpart (step 1
   of "Rotating a CI Token"), named `able-site-claude-code` and with the
   scope from the table above.
   For GitHub, open the token on its page
   (https://github.com/settings/personal-access-tokens) and tap
   **Regenerate token**: it keeps its permissions.
   For Cloudflare it's a **user** token, unlike
   the CI one: https://dash.cloudflare.com/profile/api-tokens (My Profile →
   API Tokens), where **⋯ → Roll** on the existing token gives a new value
   with the same permissions.
2. In the Agent Environment, open **Network secrets** and replace the
   value for that host.
   Alternatively, ask Claude to show the secure card for the host and paste
   it there.
   For Grafana, the new token comes from the same service account, not a
   new one: `able-site-claude-code` → **Add service account token**, then
   replace the value for the Grafana Stack's host.
3. Revoke the old token in the service's dashboard (nothing to revoke after a GitHub regenerate, or
   after a Cloudflare roll).
   For Grafana, delete the old token on the service account's page.

To remove Claude's infrastructure access entirely, delete the entries from
**Network secrets** and revoke the tokens. Deploys don't use them.
