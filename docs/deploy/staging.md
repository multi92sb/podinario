# Staging environment

**URL:** https://d1haypedkb7pws.cloudfront.net  
**Status:** live (staging only, not indexed)  
**Created:** 10 Nov 2026

This is the M1 staging deployment. It uses a CloudFront domain, so no DNS change
was needed. The production domain `podinario.rs` still points to the old WordPress
site until the M5 cutover.

---

## Resources

| Resource | Value |
|---|---|
| S3 bucket | `podinario-frontend-staging` (eu-west-1) |
| CloudFront distribution | `EQTKVI43OFQXL` |
| CloudFront domain | `d1haypedkb7pws.cloudfront.net` |
| Origin access control | `EZ24CTZ6Z20TJ` |
| Function | `podinario-rewrite-uri` (viewer-request) |
| GitHub deploy role | `arn:aws:iam::277707135514:role/podinario-github-deploy` |
| GitHub OIDC subject | `repo:multi92sb@127191328/podinario@1452691926:ref:refs/heads/main` |
| Cache policy | `Managed-CachingOptimized` |
| Response headers | `Managed-SecurityHeadersPolicy` |
| AWS account | `277707135514` |

The bucket is private. CloudFront reads it through OAC with a bucket policy scoped
to the distribution ARN.

## URL behaviour

- `/` → `/index.html`
- `/smestaj/` → `/smestaj/index.html`
- `/smestaj/apartman-4/` → `/smestaj/apartman-4/index.html`
- `/smestaj` → **301** `/smestaj/`
- missing page → `/404.html` with HTTP 404
- assets under `/_astro/*` → long cache (`max-age=31536000, immutable`)
- HTML → 5 minute cache (`max-age=300`)

`aws s3 sync` does not update metadata for objects that already exist with the
same size, so the deploy workflow uploads `_astro` with `aws s3 cp --recursive`
(correct MIME type and long cache header) and syncs HTML separately.

## Deploy an update

```bash
npm run build
aws s3 sync dist/ s3://podinario-frontend-staging/ --delete \
  --cache-control "public,max-age=300" --region eu-west-1
aws s3 sync dist/_astro/ s3://podinario-frontend-staging/_astro/ \
  --cache-control "public,max-age=31536000,immutable" --region eu-west-1
aws cloudfront create-invalidation \
  --distribution-id EQTKVI43OFQXL --paths "/*" --region us-east-1
```

## Notes

- Staging uses the production canonical URLs (`https://podinario.rs/...`) on
  purpose; it is a preview of the final site.
- The backend derives `SITE_URL`/`ADMIN_URL` from the stage
  (`custom.stageUrls` in `backend/serverless.yml`), so staging emails link to
  staging and production emails link to `podinario.rs`.
- Do not add the staging URL to Search Console or link it publicly.
- The distribution uses the default CloudFront certificate; the production domain
  will use an ACM certificate for `podinario.rs` and `www`.
- Delete the staging stack once production is stable if it is no longer needed.
