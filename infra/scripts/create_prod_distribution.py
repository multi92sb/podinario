"""One-shot creation of the Podinario production CloudFront distribution.

Uses the shared AWS credentials file. The apex is served through a Route53
ALIAS record (nameservers are managed in the Akton/WHMCS client area), so no
anycast static IP list is needed.

Run: python infra/scripts/create_prod_distribution.py
"""

import json
import time

import boto3

ACCOUNT = "277707135514"
REGION = "us-east-1"
CERT_ARN = f"arn:aws:acm:us-east-1:{ACCOUNT}:certificate/bff892f1-a3d2-4f33-bef1-b49f58798870"
FUNCTION_ARN = f"arn:aws:cloudfront::{ACCOUNT}:function/podinario-prod-viewer-request"
OAC_ID = "E1EAC2MGDZDGMQ"
API_DOMAIN = "zcywnz5msi.execute-api.eu-west-1.amazonaws.com"
S3_DOMAIN = "podinario-frontend-prod.s3.eu-west-1.amazonaws.com"

cf = boto3.client("cloudfront", region_name=REGION)

config = {
    "CallerReference": f"podinario-prod-{int(time.time())}",
    "Comment": "Podinario production (podinario.rs)",
    "Enabled": True,
    "DefaultRootObject": "index.html",
    "HttpVersion": "http2and3",
    "IsIPV6Enabled": True,
    "PriceClass": "PriceClass_100",
    "Aliases": {"Quantity": 2, "Items": ["podinario.rs", "www.podinario.rs"]},
    "Origins": {
        "Quantity": 2,
        "Items": [
            {
                "Id": "s3-podinario-frontend-prod",
                "DomainName": S3_DOMAIN,
                "OriginPath": "",
                "CustomHeaders": {"Quantity": 0},
                "S3OriginConfig": {"OriginAccessIdentity": ""},
                "ConnectionAttempts": 3,
                "ConnectionTimeout": 10,
                "OriginShield": {"Enabled": False},
                "OriginAccessControlId": OAC_ID,
            },
            {
                "Id": "podinario-api-prod",
                "DomainName": API_DOMAIN,
                "OriginPath": "",
                "CustomHeaders": {"Quantity": 0},
                "CustomOriginConfig": {
                    "HTTPPort": 80,
                    "HTTPSPort": 443,
                    "OriginProtocolPolicy": "https-only",
                    "OriginSslProtocols": {"Quantity": 1, "Items": ["TLSv1.2"]},
                    "OriginReadTimeout": 30,
                    "OriginKeepaliveTimeout": 5,
                },
                "ConnectionAttempts": 3,
                "ConnectionTimeout": 10,
                "OriginShield": {"Enabled": False},
                "OriginAccessControlId": "",
            },
        ],
    },
    "DefaultCacheBehavior": {
        "TargetOriginId": "s3-podinario-frontend-prod",
        "TrustedSigners": {"Enabled": False, "Quantity": 0},
        "TrustedKeyGroups": {"Enabled": False, "Quantity": 0},
        "ViewerProtocolPolicy": "redirect-to-https",
        "AllowedMethods": {
            "Quantity": 2,
            "Items": ["HEAD", "GET"],
            "CachedMethods": {"Quantity": 2, "Items": ["HEAD", "GET"]},
        },
        "SmoothStreaming": False,
        "Compress": True,
        "LambdaFunctionAssociations": {"Quantity": 0},
        "FunctionAssociations": {
            "Quantity": 1,
            "Items": [{"FunctionARN": FUNCTION_ARN, "EventType": "viewer-request"}],
        },
        "FieldLevelEncryptionId": "",
        "CachePolicyId": "658327ea-f89d-4fab-a63d-7e88639e58f6",
        "ResponseHeadersPolicyId": "67f7725c-6f97-4210-82d7-5512b31e9d03",
    },
    "CacheBehaviors": {
        "Quantity": 1,
        "Items": [
            {
                "PathPattern": "/api/*",
                "TargetOriginId": "podinario-api-prod",
                "TrustedSigners": {"Enabled": False, "Quantity": 0},
                "TrustedKeyGroups": {"Enabled": False, "Quantity": 0},
                "ViewerProtocolPolicy": "https-only",
                "AllowedMethods": {
                    "Quantity": 7,
                    "Items": ["HEAD", "DELETE", "POST", "GET", "OPTIONS", "PUT", "PATCH"],
                    "CachedMethods": {"Quantity": 3, "Items": ["HEAD", "GET", "OPTIONS"]},
                },
                "SmoothStreaming": False,
                "Compress": True,
                "LambdaFunctionAssociations": {"Quantity": 0},
                "FunctionAssociations": {"Quantity": 0},
                "FieldLevelEncryptionId": "",
                "CachePolicyId": "4135ea2d-6df8-44a3-9df3-4b5a84be39ad",
                "OriginRequestPolicyId": "b689b0a8-53d0-40ab-baf2-68738e2966ac",
                "ResponseHeadersPolicyId": "67f7725c-6f97-4210-82d7-5512b31e9d03",
            }
        ],
    },
    "CustomErrorResponses": {
        "Quantity": 2,
        "Items": [
            {
                "ErrorCode": 403,
                "ResponsePagePath": "/404.html",
                "ResponseCode": "404",
                "ErrorCachingMinTTL": 60,
            },
            {
                "ErrorCode": 404,
                "ResponsePagePath": "/404.html",
                "ResponseCode": "404",
                "ErrorCachingMinTTL": 60,
            },
        ],
    },
    "ViewerCertificate": {
        "CloudFrontDefaultCertificate": False,
        "ACMCertificateArn": CERT_ARN,
        "SSLSupportMethod": "sni-only",
        "MinimumProtocolVersion": "TLSv1.2_2021",
        "CertificateSource": "acm",
    },
    "Restrictions": {"GeoRestriction": {"RestrictionType": "none", "Quantity": 0}},
    "WebACLId": "",
}

dist = cf.create_distribution(DistributionConfig=config)
summary = {
    "DistributionId": dist["Distribution"]["Id"],
    "DomainName": dist["Distribution"]["DomainName"],
    "ARN": dist["Distribution"]["ARN"],
}
print(json.dumps(summary, indent=2))
with open("infra/prod-distribution.json", "w", encoding="utf-8") as fh:
    json.dump(summary, fh, indent=2)