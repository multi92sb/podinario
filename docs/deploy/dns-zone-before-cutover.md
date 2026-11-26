# DNS zone export — podinario.rs (pre produkcijskog prelaska)

Exported: 26 Nov 2026, from cPanel Zone Editor (serverin.hosting022.com).
Nameservers: ns5.hosting022.com / ns6.hosting022.com (Akton communications).
All TTLs are 14400 unless noted. **Do not delete mail, SES DKIM or nailsav records.**

| Name | Type | Record |
|---|---|---|
| podinario.rs. | A | 82.214.95.141 |
| podinario.rs. | MX | 0 podinario.rs |
| mail.podinario.rs. | CNAME | podinario.rs |
| www.podinario.rs. | CNAME | podinario.rs |
| ftp.podinario.rs. | A | 82.214.95.141 |
| podinario.rs. | TXT | v=spf1 +a +mx +ip4:82.214.95.141 include:relay.mailbaby.net ~all |
| cpanel.podinario.rs. | A | 82.214.95.141 |
| cpcalendars.podinario.rs. | A | 82.214.95.141 |
| cpcontacts.podinario.rs. | A | 82.214.95.141 |
| whm.podinario.rs. | A | 82.214.95.141 |
| webmail.podinario.rs. | A | 82.214.95.141 |
| webdisk.podinario.rs. | A | 82.214.95.141 |
| default._domainkey.podinario.rs. | TXT | v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA35JOhLugPy9u0728mIpfy9bihp7EsK1rcx30MTccwVC2uM20rX9onWL/93buKgBKGEENrGe5qeILGZzCt/LgFEV6eKtH7WPFCyexlx8jZMNvCi/QX/FoZtmPdNxScos8VCVepn1pPjuTGI6JJi7+oBG/VHESgM1RSPaG+nOfZPCiFJAbegfSsoZh8VlOq9Q876ybaUZIPm4cfQLIVhJwtJArqFq2HUpni1IZxV/RPABBvdS0JAY/K5SeFFOV7sVIK76BXzgHjeHyzWS4x9CDUvOUGwHN7Lr/190FlFRPZsVBzxOiDt5nn3pGXXREsEENxOgU3xWNWl2s72ygi4eGHwIDAQAB; |
| _cpanel-dcv-test-record.podinario.rs. | TXT | _cpanel-dcv-test-record=BXuaEza8OPpLa1PzxzZdMV9BNIQkeb_2EIO6cvTHlZ3tSnXm33lxl1O8ElFx_Ltm |
| _acme-challenge.podinario.rs. | TXT | tWZC98SC14pvZsD8odarr6hrR0hnkENOQXiFQaSjaCE |
| _acme-challenge.www.test.gastro.podinario.rs. | TXT | F7Hq7rxG2fDRmq155JmTOZD8ePIyTeNkq5kwYZ2jRFA |
| ns1.digitalocean.com.podinario.rs. | A | 165.227.138.179 |
| vyp2wcbax5gejzoovrkfshfbh4uhixiw._domainkey.podinario.rs. | CNAME | vyp2wcbax5gejzoovrkfshfbh4uhixiw.dkim.amazonses.com |
| 6l5ndny6oyamaeemq2lx2zi4p3s3dqch._domainkey.podinario.rs. | CNAME | 6l5ndny6oyamaeemq2lx2zi4p3s3dqch.dkim.amazonses.com |
| rmxlmlfxey6cxcz3vv7rkt5ukjik6zfb._domainkey.podinario.rs. | CNAME | rmxlmlfxey6cxcz3vv7rkt5ukjik6zfb.dkim.amazonses.com |
| _1ea6634830f1076b58c07698cdd9dc34.nailsav.podinario.rs. | CNAME | _daac533ce3dd4ac4a5d989d8b657a5d2.wzccmgtwzk.acm-validations.aws |
| nailsav.podinario.rs. | CNAME | d20mecax3h67rk.cloudfront.net |

## Cutover changes (planned)

1. Add ACM validation CNAMEs for `podinario.rs` + `www` (certificate
   `bff892f1-a3d2-4f33-bef1-b49f58798870`, us-east-1).
2. `podinario.rs.` A → CloudFront anycast static IPs (replace 82.214.95.141).
3. `www.podinario.rs.` CNAME → production CloudFront domain (redirects to apex).
4. Everything else stays unchanged: MX, SPF, cPanel DKIM, SES DKIM, nailsav.

## Rollback

Restore `podinario.rs.` A → `82.214.95.141` and `www` CNAME → `podinario.rs`.
Old WordPress files/database stay on the hosting account untouched.