"""Final cutover: point podinario.rs at the production CloudFront distribution.

Run ONLY after the Route53 nameservers are live at the registrar (check with
Resolve-DnsName podinario.rs -Type NS -Server 8.8.8.8) and the distribution is
verified. Flips apex A -> ALIAS and www CNAME -> distribution domain, TTL 300.

Rollback: python infra/scripts/cutover_dns.py --rollback

Run: python infra/scripts/cutover_dns.py
"""

import json
import sys

import boto3

with open("infra/route53-zone.json", encoding="utf-8-sig") as fh:
    ZONE = json.load(fh)["HostedZoneId"]
with open("infra/prod-distribution.json", encoding="utf-8-sig") as fh:
    DIST = json.load(fh)

CF_DOMAIN = DIST["DomainName"]
# CloudFront ALIAS target zone ID is always Z2FDTNDATAQYW2.
CF_ZONE_ID = "Z2FDTNDATAQYW2"
OLD_IP = "82.214.95.141"

r53 = boto3.client("route53", region_name="us-east-1")
rollback = "--rollback" in sys.argv


def alias(name, target, zone_id):
    return {
        "Name": name,
        "Type": "A",
        "AliasTarget": {"HostedZoneId": zone_id, "DNSName": target, "EvaluateTargetHealth": False},
    }


def plain(name, rtype, value, ttl=300):
    return {"Name": name, "Type": rtype, "TTL": ttl, "ResourceRecords": [{"Value": value}]}


if rollback:
    changes = [
        {"Action": "UPSERT", "ResourceRecordSet": plain("podinario.rs", "A", OLD_IP)},
        {"Action": "UPSERT", "ResourceRecordSet": plain("www.podinario.rs", "CNAME", "podinario.rs")},
    ]
else:
    changes = [
        {"Action": "UPSERT", "ResourceRecordSet": alias("podinario.rs", CF_DOMAIN, CF_ZONE_ID)},
        {"Action": "UPSERT", "ResourceRecordSet": plain("www.podinario.rs", "CNAME", CF_DOMAIN)},
    ]

resp = r53.change_resource_record_sets(HostedZoneId=ZONE, ChangeBatch={"Changes": changes})
print("Change:", resp["ChangeInfo"]["Id"], resp["ChangeInfo"]["Status"])
print("ROLLBACK" if rollback else f"CUTOVER -> {CF_DOMAIN}")