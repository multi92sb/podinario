"""Create the Route53 hosted zone for podinario.rs as an exact copy of the
cPanel zone (see docs/deploy/dns-zone-before-cutover.md), so switching
nameservers changes nothing until the apex/www records are flipped.

Apex A and www CNAME get TTL 300 to prepare the cutover. ACM validation CNAMEs
are kept so the certificate auto-renews.

Run: python infra/scripts/create_route53_zone.py
"""

import json
import time

import boto3

r53 = boto3.client("route53", region_name="us-east-1")

OLD_IP = "82.214.95.141"

with open("infra/txt-values.json", encoding="utf-8-sig") as fh:
    TXT = json.load(fh)


def txt_value(raw: str) -> str:
    # Route53 wants quoted strings; >255 chars must be split.
    chunks = [raw[i : i + 255] for i in range(0, len(raw), 255)]
    return " ".join(f'"{chunk}"' for chunk in chunks)


records = []


def add(name, rtype, value, ttl=14400):
    records.append(
        {
            "Action": "UPSERT",
            "ResourceRecordSet": {
                "Name": name,
                "Type": rtype,
                "TTL": ttl,
                "ResourceRecords": [{"Value": value}],
            },
        }
    )


# Web (old values for now; flipped at cutover)
add("podinario.rs", "A", OLD_IP, ttl=300)
add("www.podinario.rs", "CNAME", "podinario.rs", ttl=300)

# Mail — unchanged
add("podinario.rs", "MX", "0 podinario.rs")
add("mail.podinario.rs", "CNAME", "podinario.rs")
add("podinario.rs", "TXT", txt_value(TXT["podinario.rs"][0]))
add("default._domainkey.podinario.rs", "TXT", txt_value(TXT["default._domainkey.podinario.rs"][0]))

# cPanel service subdomains — unchanged
for sub in ["ftp", "cpanel", "cpcalendars", "cpcontacts", "whm", "webmail", "webdisk"]:
    add(f"{sub}.podinario.rs", "A", OLD_IP)

# cPanel validation leftovers — unchanged
add("_cpanel-dcv-test-record.podinario.rs", "TXT", txt_value(TXT["_cpanel-dcv-test-record.podinario.rs"][0]))
add("_acme-challenge.podinario.rs", "TXT", txt_value(TXT["_acme-challenge.podinario.rs"][0]))
add(
    "_acme-challenge.www.test.gastro.podinario.rs",
    "TXT",
    txt_value(TXT["_acme-challenge.www.test.gastro.podinario.rs"][0]),
)
add("ns1.digitalocean.com.podinario.rs", "A", "165.227.138.179")

# SES DKIM — unchanged
for token in ["vyp2wcbax5gejzoovrkfshfbh4uhixiw", "6l5ndny6oyamaeemq2lx2zi4p3s3dqch", "rmxlmlfxey6cxcz3vv7rkt5ukjik6zfb"]:
    add(f"{token}._domainkey.podinario.rs", "CNAME", f"{token}.dkim.amazonses.com")

# NailsAv — unchanged, independent
add("nailsav.podinario.rs", "CNAME", "d20mecax3h67rk.cloudfront.net")
add(
    "_1ea6634830f1076b58c07698cdd9dc34.nailsav.podinario.rs",
    "CNAME",
    "_daac533ce3dd4ac4a5d989d8b657a5d2.wzccmgtwzk.acm-validations.aws",
)

# ACM validation for the new production certificate (keep for auto-renewal)
add(
    "_d9d5d25b759a03d2d0cef14503476758.podinario.rs",
    "CNAME",
    "_cb48aec748fcf59fcdd20127a5df512d.wzccmgtwzk.acm-validations.aws",
    ttl=300,
)
add(
    "_8aac63def0f85365ef3d9c9d0f2f50f6.www.podinario.rs",
    "CNAME",
    "_fdf7f9f4bf3a109fbe30f40185950305.wzccmgtwzk.acm-validations.aws",
    ttl=300,
)

zone = r53.create_hosted_zone(
    Name="podinario.rs",
    CallerReference=f"podinario-r53-{int(time.time())}",
    HostedZoneConfig={"Comment": "Podinario production zone (moved from cPanel)", "PrivateZone": False},
)
zone_id = zone["HostedZone"]["Id"]
r53.change_resource_record_sets(HostedZoneId=zone_id, ChangeBatch={"Changes": records})

summary = {
    "HostedZoneId": zone_id,
    "NameServers": zone["DelegationSet"]["NameServers"],
    "RecordCount": len(records),
}
print(json.dumps(summary, indent=2))
with open("infra/route53-zone.json", "w", encoding="utf-8") as fh:
    json.dump(summary, fh, indent=2)