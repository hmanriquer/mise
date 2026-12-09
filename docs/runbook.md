# Mise runbook

Operational steps for the owner's deployment, for Hamed. The owner guide (es-MX) lives in `guia-del-dueno.md`; printing decisions in `adr/0001-printing.md`.

Steps marked **(to verify)** have not been run against the real Cloudflare account or the real devices yet. Run them once, then drop the mark.

All `wrangler` commands run from the repo root through the API package, which pins the wrangler version and holds the D1 binding:

```bash
pnpm --filter api exec wrangler <command>
```

## What runs where

| Piece | Where | Notes |
| --- | --- | --- |
| `mise-web` | Worker, `apps/web/wrangler.jsonc` | Serves the SPA and forwards `/api/*` to `mise-api` through the `API` Service Binding. Public URL. |
| `mise-api` | Worker, `apps/api/wrangler.jsonc` | Hono API. `workers_dev: false`: only reachable through `mise-web`, so `/api` stays same-origin. |
| `mise` | D1 database | Binding `DB` on `mise-api`. No `database_id` in config: wrangler finds it by name. Migrations in `packages/db/migrations`. |

### Settings and secrets

| Name | Kind | Where | Purpose |
| --- | --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | GitHub secret | repository | Used by `deploy.yml` for migrations and both deploys. |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub secret | repository | Same. |
| `MISE_WEB_URL` | GitHub variable | repository | Public origin, e.g. `https://mise-web.<account>.workers.dev`. `deploy.yml` derives `AUTH_ORIGIN` (the URL without a trailing slash) and `AUTH_RP_ID` (its host) from it and refuses to deploy without it. |
| `BETTER_AUTH_SECRET` | Worker secret | `mise-api` | Signs every session cookie. At least 32 characters. |
| `OWNER_BOOTSTRAP_TOKEN` | Worker secret | `mise-api` | Only until the owner exists, then deleted. At least 32 characters. |
| `APP_VERSION`, `AUTH_ORIGIN`, `AUTH_RP_ID` | Worker vars | `mise-api` | Set by `deploy.yml` on every deploy (`--var`). The values in `wrangler.jsonc` are for local dev only. |

Generate secret values with `openssl rand -base64 32`. Never put them in `wrangler.jsonc`, the workflow files or the audit log.

For local dev, copy `apps/api/.dev.vars.example` to `apps/api/.dev.vars` and fill it in (the E2E setup does this for you). Local dev uses `AUTH_ORIGIN=http://localhost:3000` and `AUTH_RP_ID=localhost` from `wrangler.jsonc`, and the local D1 in `apps/api/.wrangler/state`.

## First-time setup

1. Sign wrangler in: `pnpm --filter api exec wrangler login`.
2. Create the database (once): `pnpm --filter api exec wrangler d1 create mise`. Leave `wrangler.jsonc` as it is: it binds by name.
3. Create a Cloudflare API token for CI: My Profile → API Tokens → Create Token → the **"Edit Cloudflare Workers"** template, then **add Account → D1 → Edit** (the template does not include it) and limit Account Resources to this account. Verified with the first production deploy on 2026-12-06. Without D1 → Edit, the "Apply D1 migrations" step fails with `Authentication error [code: 10000]` on `/accounts/<id>/d1/database/mise`; "Verify token" in the dashboard still says the token is active, because it does not check permissions.
4. Set the repository secrets and variable:

   ```bash
   gh secret set CLOUDFLARE_API_TOKEN
   gh secret set CLOUDFLARE_ACCOUNT_ID
   gh variable set MISE_WEB_URL --body "https://mise-web.<account>.workers.dev"
   ```

5. Deploy once: merge to `main`, or `gh workflow run deploy.yml --ref main`. See [Deploy](#deploy). `/api/health` does not need the auth secrets, so the smoke test passes before step 6.
6. Set the Worker secrets:

   ```bash
   pnpm --filter api exec wrangler secret put BETTER_AUTH_SECRET
   pnpm --filter api exec wrangler secret put OWNER_BOOTSTRAP_TOKEN
   ```

7. Seed the menu: `pnpm db:seed:remote` (see [Seeding](#seeding)).
8. [Bootstrap the owner](#bootstrap-the-owner).

## Bootstrap the owner

`POST /api/v1/bootstrap` is the only `/api/v1` route without a session. It works only while the `user` table is empty. It answers `401` for a wrong or missing `X-Bootstrap-Token` (constant-time compare), `400` for an invalid body, `410` once the owner exists, and `201` when it creates the owner.

1. Create the owner with the recovery password (12 to 128 characters):

   ```bash
   curl -i -X POST "$MISE_WEB_URL/api/v1/bootstrap" \
     -H "X-Bootstrap-Token: $OWNER_BOOTSTRAP_TOKEN" \
     -H "Origin: $MISE_WEB_URL" \
     -H "content-type: application/json" \
     -d '{"email":"…","name":"…","password":"at least 12 characters"}'
   ```

   The `201` response carries a session cookie, but only for `curl`. Hand the email and password to the owner and keep a copy somewhere safe: the password is the recovery path. Don't paste it into shell history on a shared machine.
2. **Register a passkey per device.** On the PC (through the kiosk shortcut, see [Printing](#printing)) and on the tablet, the owner follows sections 2 and 3 of the owner guide: "Usar contraseña" → device name → "Registrar" on the passkey prompt. The prompt also appears after every later password sign-in until the device has a passkey; Ajustes → Seguridad → "Agregar passkey en este dispositivo" does it at any time.
3. Delete the token, so the endpoint answers `401` forever:

   ```bash
   pnpm --filter api exec wrangler secret delete OWNER_BOOTSTRAP_TOKEN
   pnpm --filter api exec wrangler secret list   # only BETTER_AUTH_SECRET is left
   ```

## Deploy

`deploy.yml` runs on every push to `main` (and on `workflow_dispatch`, pinned to `main`). Runs never cancel each other. In order:

1. Resolves `AUTH_ORIGIN` and `AUTH_RP_ID` from `MISE_WEB_URL`; fails if it is unset.
2. `pnpm install --frozen-lockfile` and `pnpm build`.
3. Applies remote D1 migrations (`pnpm db:migrate:remote`), before the new code starts.
4. Deploys `mise-api` with `APP_VERSION` (short commit SHA), `AUTH_ORIGIN` and `AUTH_RP_ID` as `--var`. The API goes first because `mise-web`'s Service Binding needs it.
5. Deploys `mise-web`.
6. Smoke test: `GET $AUTH_ORIGIN/api/health` must report this commit's `version`.

`ci.yml` runs on pull requests: frozen install, `biome ci`, `check:lines`, `check:deps`, typecheck, unit tests, build, then the Playwright E2E suite.

**Rollback:** `pnpm --filter web exec wrangler rollback` and `pnpm --filter api exec wrangler rollback` go back to the previous Worker version. They do not undo migrations, which is why migrations stay additive (below).

After a deploy, open devices show "Hay una nueva versión" → "Actualizar". The service worker never reloads on its own, so a device can run the previous web build for a while; the API must keep accepting it.

## Migrations

The schema lives in `packages/db/src/schema/**`. The Better Auth tables are generated: `pnpm --filter api auth:schema` rewrites `packages/db/src/schema/auth.ts` from the auth config.

```bash
pnpm db:generate          # drizzle-kit generate into packages/db/migrations; commit the SQL
pnpm db:migrate:local     # apply to the local D1 shared with `pnpm dev`
pnpm db:migrate:remote    # apply to production (deploy.yml does this; run by hand only to recover)
```

- Never hand-edit generated SQL.
- Keep migrations **additive**: expand now, contract in a later deploy. The old API (and devices on the old web build) keep working against the new schema until the deploy finishes and every device updates.
- `pnpm --filter api exec wrangler d1 migrations list mise --remote` shows what is pending.

## Seeding

```bash
pnpm db:seed:local
pnpm db:seed:remote
```

Both build `packages/db/dist/seed.sql` from the typed seed (`packages/db/src/seed`: 3 categories, 9 products, 28 variants) and run it with `wrangler d1 execute`. Every insert is `ON CONFLICT DO NOTHING`, so re-running is safe and never overwrites prices or costs edited in Catálogo. DiDi prices start as placeholders equal to the counter prices.

## Auth

Passkeys are the everyday login; email + password is the rare fallback and recovery path (#5). Sign-up is disabled. Sessions last 30 days with a 1-day sliding refresh.

### New device

Sign in once with the password fallback (or a cross-device passkey through the phone QR, where the browser offers it), then register a passkey on that device. Password sign-in is limited to 5 attempts per 15 minutes per client IP.

### Lost device

From another device, in Ajustes:

1. Seguridad → "Revocar" the lost device's passkey. Revoking the last passkey needs an explicit confirmation and is audited; the password still works afterwards.
2. Seguridad → "Cerrar todas las sesiones" (`POST /api/v1/auth/revoke-all`). Queued sales stay on each device and sync after the next sign-in.
3. Dispositivos → "Desactivar" the lost device. Its next sync fails with "Este dispositivo fue desactivado".
4. If the password may be known, change it in Seguridad → "Cambiar contraseña" (closes the other sessions).

### Cleared or reinstalled device

Clearing the browser's site data (or reinstalling the PWA) on a device wipes its IndexedDB: the device identity, its folio counter and anything still in the outbox. Make sure it shows "Sincronizado" first. After signing in again, "Registra este dispositivo" lists the active devices: "Usar como dispositivo A · PC" takes back that letter (`POST /api/v1/devices/{id}/claim`, audited as `device.reclaimed`) and the next folio is `max(local, server's last folio today) + 1`. Only do it when no other device is selling with that letter, or folios repeat. A revoked device cannot be taken back; "Registrar como nuevo dispositivo" gives the next free letter instead.

### CPU budget and error 1102

Workers Free allows 10 ms CPU per request. Passkey verification fits. The scrypt password hash takes roughly 70–170 ms, so a password sign-in can overrun the budget and fail with **error 1102** ("Worker exceeded resource limits"). That is accepted because password sign-ins are rare. **Never weaken the hash parameters to fit.** If it fails, the owner tries again or uses a passkey.

Check it with a live tail while someone signs in:

```bash
pnpm --filter api exec wrangler tail mise-api --format pretty
pnpm --filter api exec wrangler tail mise-api --status error   # only failures
```

An `exceededCpu` outcome on `POST /api/auth/sign-in/email` is the expected rare case. The same outcome on any other route (sync, orders, reports) is a bug: that route must fit in 10 ms. Workers & Pages → `mise-api` → Metrics in the dashboard shows CPU time per request over a longer window.

## Rotating secrets

| Secret | How | Effect |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | `pnpm --filter api exec wrangler secret put BETTER_AUTH_SECRET` | Takes effect at once. Every session becomes invalid: devices show "Inicia sesión para sincronizar", keep selling offline and sync after the owner signs in again. Passkeys and the password keep working. Only rotate it when it may have leaked. |
| `CLOUDFLARE_API_TOKEN` | Create a new token (same permissions), `gh secret set CLOUDFLARE_API_TOKEN`, re-run Deploy, then revoke the old token in the dashboard. | CI only. |
| `CLOUDFLARE_ACCOUNT_ID` | Not a secret that rotates; update it only if the account changes. | |
| `OWNER_BOOTSTRAP_TOKEN` | Should not exist after bootstrap. If `wrangler secret list` shows it, delete it. | Bootstrap answers `410` anyway once the owner exists. |
| Recovery password | Owner: Ajustes → Seguridad → "Cambiar contraseña" (needs the current one). | Closes the other sessions. |

## Backups and D1 Time Travel

- **Long-term backup:** the owner's CSV exports (owner guide, section 14: every Monday, orders and expenses for the previous week, kept off the PC). There are no scheduled backups in v1 and no R2.
- **Ad-hoc snapshot** before anything risky (a big migration, a restore):

  ```bash
  pnpm --filter api exec wrangler d1 export mise --remote --output=mise-$(date +%F).sql
  ```

- **Time Travel:** D1 Free keeps **7 days** of point-in-time history. Anything older is gone.

### Restore with Time Travel

A restore rewinds the whole database in place. Every write after the restore point is lost on the server, and devices do **not** re-send events they already saw `accepted`. So:

1. Ask the owner to let every device sync ("Sincronizado") and note what was sold since the restore point (Pedidos, or the last CSV), because it has to be re-entered.
2. Take a snapshot (`wrangler d1 export`, above).
3. Find the bookmark for the moment you want:

   ```bash
   pnpm --filter api exec wrangler d1 time-travel info mise --timestamp=2026-12-04T12:00:00-06:00
   ```

4. Restore, and keep the "previous bookmark" it prints: restoring to it undoes the restore.

   ```bash
   pnpm --filter api exec wrangler d1 time-travel restore mise --bookmark=<bookmark>
   ```

5. Check `GET /api/health`, sign in, open Pedidos and Tablero for the restored days. Folios keep working: each device reconciles to `max(local, server) + 1` on its next online start.

### Verify the restore on staging (acceptance criterion, to verify)

Not run yet. Do it once on a throwaway database, never on `mise`:

```bash
pnpm --filter api exec wrangler d1 create mise-staging
pnpm --filter api exec wrangler d1 export mise --remote --output=mise-prod.sql
pnpm --filter api exec wrangler d1 execute mise-staging --remote --file=mise-prod.sql
pnpm --filter api exec wrangler d1 execute mise-staging --remote --command='SELECT count(*) FROM "order"'
# note the time, then change something you can see:
pnpm --filter api exec wrangler d1 execute mise-staging --remote --command="DELETE FROM expense"
pnpm --filter api exec wrangler d1 time-travel info mise-staging --timestamp=<the noted time>
pnpm --filter api exec wrangler d1 time-travel restore mise-staging --bookmark=<bookmark>
pnpm --filter api exec wrangler d1 execute mise-staging --remote --command="SELECT count(*) FROM expense"
pnpm --filter api exec wrangler d1 delete mise-staging
```

**(To verify:** that `d1 execute` and `time-travel` accept a database that is not in `wrangler.jsonc`; if not, run them with a temporary config that binds `mise-staging`.) Run the bootstrap the same way against a staging deploy if one exists; there is none today, because a second Worker pair would need its own origin and secrets.

## Free-tier limits

Everything runs on Cloudflare Free. Daily limits reset at **00:00 UTC, which is 18:00 in Mexico City** (no daylight saving time since 2022). Figures as of this writing; check Cloudflare's limits pages before relying on them.

| Limit | Value | When it is hit |
| --- | --- | --- |
| Workers requests | 100,000 per day, per account | Requests to the Workers fail (error 1027 on `workers.dev`) until the reset. Static assets and the service worker's cached shell still load, so the app opens and keeps selling offline; sign-in and sync fail until 18:00. |
| Workers CPU | 10 ms per request | That request fails with 1102 (see above). Expected only on password sign-in. |
| D1 rows read | 5 million per day | Queries fail until the reset; the API answers errors, the sync engine backs off and retries. Reports are the heavy readers: keep them to one `db.batch()` of `GROUP BY` queries. |
| D1 rows written | 100,000 per day | Same. A sale writes a handful of rows, so this is far away. |
| D1 storage | 500 MB per database, 5 GB per account | Writes fail. Years away at this volume. |
| D1 Time Travel | 7 days | Older points cannot be restored; CSV exports are the backup. |

In every case no sale is lost: checkout writes to the device's outbox first, and entries leave it only on `accepted` or `duplicate`. The owner sees "N pendientes" until the reset. Watch usage in the dashboard (Workers & Pages → Metrics, D1 → Metrics). Upgrading to Workers Paid is out of scope for v1.

## Printing

Decision and open hardware questions: `adr/0001-printing.md`. The ADR's status is still **Proposed**: the hardware run on the real POS58C3 (`/prueba-impresora`) has not happened.

- **ESC/POS code page (tablet):** `cp850` in `apps/web/src/features/printing/constants/esc-pos.ts`, with the encoder's `pos-5890` profile. **Provisional** until the spike confirms the accents print. If they don't, change only that constant (or fall back to raster, per the ADR).
- **Windows PC:** vendor driver, and Chrome started from a shortcut with a dedicated profile. The POS58 no longer has to be the Windows default printer. Ajustes → Impresora shows two shortcuts for the current origin, each with a "Copiar" button. Same profile, only the flag differs:

  ```
  chrome.exe --user-data-dir="C:\Mise\chrome" --kiosk-printing --app=https://<host>/
  chrome.exe --user-data-dir="C:\Mise\chrome" --app=https://<host>/
  ```

  The first is the everyday shortcut (silent printing). The second, "Elegir impresora", shows the print dialog: the owner taps "Imprimir prueba", picks the printer once (margins None, scale 100, no headers and footers), prints, closes it and goes back to the first shortcut. Chrome's print preview starts on the most recently used printer of the profile (the policy `PrintPreviewUseSystemDefaultPrinter` is off by default), and `--kiosk-printing` prints there. **(To verify:** on the real PC, that the silent print goes to the printer chosen in "Elegir impresora" and not to the Windows default.)

  On the PC, the silent-printing shortcut *is* the installed app: do the first sign-in and device registration inside it, because the dedicated profile has its own cookies and IndexedDB (signing in from normal Chrome first would register an extra device). An installed PWA from normal Chrome would print with a dialog. Edge works the same way (`msedge.exe`, its own `--user-data-dir`), per the ADR. **No Zadig or WinUSB**: it would take the printer out of the Windows print queue. **(To verify:** the driver installer name and paper-size setting, and whether the shortcut wizard resolves a bare `chrome.exe`.)
- **Android tablet:** USB OTG adapter (the printer has its own power supply), then Ajustes → Impresora → "Conectar impresora" and pick the POS58 in Chrome's chooser (WebUSB, raw ESC/POS). Once a printer is paired the button reads "Cambiar impresora": it reopens the chooser, and Mise revokes every other granted device (`USBDevice.forget()`) so a reload keeps the new pick. **(To verify:** that the pairing survives a replug and a Chrome restart; it may not if the printer reports no serial number.)
- A failed print never blocks or undoes a sale: the owner gets "No se pudo imprimir" → "Reintentar", and Pedidos has "Reimprimir ticket" / "Reimprimir comanda".

## Domain move (`workers.dev` → `espadas.lat`)

Passkeys are bound to the rpID; cookies, IndexedDB (the outbox and the device identity), the service worker, WebUSB permissions and the kiosk shortcut are bound to the origin. The move resets all of them. `/api` stays same-origin because `mise-web` keeps forwarding it through the Service Binding. Never do this casually. In this order:

1. **Sync every device first.** On the PC and the tablet, the sync chip must say "Sincronizado" (nothing "En cola"). Anything still queued on the old origin cannot reach the API after step 2.
2. **Point auth at the new domain.** Attach `espadas.lat` to `mise-web` as a Custom Domain (dashboard: Workers & Pages → `mise-web` → Settings → Domains & Routes; the zone must be on the same Cloudflare account). Then `gh variable set MISE_WEB_URL --body "https://espadas.lat"` and re-run Deploy, which sets `AUTH_ORIGIN=https://espadas.lat` and `AUTH_RP_ID=espadas.lat`. The smoke test now checks the new origin. **(To verify** on the real account.)
3. **Re-pair the printer over WebUSB on Android** (Ajustes → Impresora → "Conectar impresora" on the new origin) and, on Windows, replace both shortcuts with the ones Ajustes → Impresora shows on the new origin, and check the printer again with "Elegir impresora" on the new origin.
4. **Reinstall the PWA on each device** from the new address (owner guide, section 2), and uninstall the old one once step 1 is confirmed.
5. **Sign in with the recovery password and register new passkeys** on each device ("Usar contraseña", then "Registrar"). The old passkeys belong to the old rpID and cannot sign in here. Each device also starts with no identity ("Registra este dispositivo"): pick "Usar como dispositivo A · …" to take back its old letter, so folios keep their prefix and continue after the server's last one of today. "Registrar como nuevo dispositivo" instead gives it a new letter.
6. **Delete the old passkeys** in Ajustes → Seguridad → "Revocar", and deactivate any old device that was not taken back in Ajustes → Dispositivos → "Desactivar".

The new origin means new cookies, permissions and passkeys: the old `workers.dev` URL stops working for sign-in once `AUTH_ORIGIN` changes.
