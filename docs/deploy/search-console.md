# Search Console integration

The admin dashboard shows Google queries for `podinario.rs` next to our own
visits. The backend reads Search Console with a **read-only service account**;
credentials live in SSM Parameter Store and are never committed.

## How it works

1. `GET /api/admin/analytics` also calls `getSearchConsole(days)`.
2. The Lambda loads the service-account JSON from
   `/podinario/search-console/service-account` (SecureString) and signs a JWT.
3. It exchanges the JWT for an access token (`webmasters.readonly`), lists the
   properties the account can see, and picks the first one containing
   `podinario.rs` — either `sc-domain:podinario.rs` or a URL-prefix property.
4. It queries `searchAnalytics` for top queries and returns clicks,
   impressions, CTR and average position.

Search Console finalises data with a 2–3 day delay, so the range always ends two
days before today.

## One-time setup

1. **Google Cloud Console** (`console.cloud.google.com`) → create or pick a
   project → *APIs & Services* → *Library* → enable **Google Search Console API**.
2. *IAM & Admin* → *Service accounts* → **Create service account** (name e.g.
   `podinario-search-console`); no project roles are needed.
3. Open the account → *Keys* → *Add key* → **JSON** → download the file.
4. **Search Console** → *Settings* → *Users and permissions* → **Add user** →
   paste the service-account email (`…@….iam.gserviceaccount.com`) → permission
   **Full**.
5. Store the key:

```bash
aws ssm put-parameter \
  --name /podinario/search-console/service-account \
  --type SecureString \
  --value file://podinario-search-console.json \
  --region eu-west-1
```

The parameter name is configurable with `GSC_PARAMETER_NAME`. The property can
be forced with `GSC_SITE_URL` (`sc-domain:podinario.rs` or
`https://podinario.rs/`); otherwise it is detected automatically.

No redeploy is needed after storing the key — the next Lambda cold start reads
it. Use `--overwrite` to rotate the key.

## Permissions

The Lambda role has `ssm:GetParameter` on
`arn:aws:ssm:<region>:<account>:parameter/podinario/search-console/*` and
`kms:Decrypt` restricted to the SSM service
(`kms:ViaService = ssm.<region>.amazonaws.com`).

## Troubleshooting

| Dashboard says | Meaning |
|---|---|
| „Search Console još nije povezan" | Parameter missing or not readable |
| „Servisni nalog nema pristup…" | Email not added as a user on the property |
| „Google trenutno ne vraća podatke" | Token/API error; check Lambda logs (`search_console_failed`) |

CloudWatch keeps the Google status and the first 200 characters of the error
body, never the key.
