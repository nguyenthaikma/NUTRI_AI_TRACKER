# AWS Architecture Patterns

Architecture decision guide for this project's AWS infrastructure.

---

## Target Architecture

```text
                         ┌─────────────────────────────────────┐
                         │           CloudFront CDN             │
                         │  (React SPA from S3)                 │
                         └──────────────────────────────────────┘

                         ┌─────────────────────────────────────┐
                         │     API Gateway HTTP v2              │
                         │  (HTTPS, CORS, request routing)      │
                         └──────────┬──────────────────────────┘
                                    │
                         ┌──────────▼──────────────────────────┐
                         │       AWS Lambda (arm64)             │
                         │  FastAPI via Mangum adapter          │
                         │  (Container image from ECR)          │
                         └──────────┬──────────────────────────┘
                                    │
         ┌──────────────────────────┴──────────────────────────┐
         │                   Private Subnets                    │
         │  ┌──────────────┐    ┌──────────────────────────┐   │
         │  │ RDS PostgreSQL│    │ ElastiCache Redis        │   │
         │  │ (Graviton)   │    │ (Session + Celery broker) │   │
         │  └──────────────┘    └──────────────────────────┘   │
         └─────────────────────────────────────────────────────┘

Secrets: SSM Parameter Store (SecureString) — $0/month vs $1.60/month
```

## Architecture Decisions

### ADR-INFRA-001: Lambda + API Gateway over ECS Fargate

**Decision**: Use Lambda (container image) + API Gateway HTTP v2

**Context**:

- Team size: small (< 5 developers)
- Application: FastAPI monolith (via Mangum adapter)
- Traffic: low-to-moderate, bursty (office hours)
- Cost optimization is a priority

**Rationale**:

- Lambda: pay-per-request ($0.20/1M requests + compute time). Zero cost when idle
- API Gateway HTTP v2: $1/million requests (vs ALB $16/month fixed)
- No infrastructure to manage (no ECS cluster, no task definitions)
- Auto-scales from 0 to 1000 concurrent requests without configuration
- Container image support: same Dockerfile, just add Mangum handler
- arm64 (Graviton): 20% cheaper than x86

**Trade-offs**:

- Cold start: 2-5s for container images (mitigated by provisioned concurrency in prod)
- 15-minute max timeout (sufficient for HTTP APIs, not for long batch jobs)
- 10 GB max container image size
- Celery workers still need separate compute (consider Lambda + SQS as alternative)

**Migration path**:

- FastAPI code unchanged — just add `handler = Mangum(app)` in `lambda_handler.py`
- Same Docker image, deployed to ECR → Lambda pulls from ECR

### ADR-INFRA-002: SSM Parameter Store over Secrets Manager

**Decision**: Use SSM Parameter Store (SecureString) for all secrets

**Rationale**:

- SSM SecureString: **FREE** for standard parameters (up to 10,000)
- Secrets Manager: $0.40/secret/month × 4 secrets = $1.60/month
- Both use AWS KMS for encryption at rest
- Both support IAM-based access control
- SSM is simpler for Lambda (direct env var injection or runtime GetParameter)

**When to use Secrets Manager instead**:

- Need automatic rotation (RDS password rotation)
- Need cross-account secret sharing
- Currently: `manage_master_user_password = true` on RDS handles DB password rotation natively

### ADR-INFRA-003: S3 + CloudFront for SPA Hosting

**Decision**: Host React SPA on S3 + CloudFront (unchanged from v1)

**Rationale**:

- React SPA is static files — no server rendering
- S3 + CloudFront: globally distributed, ~$1-5/month
- CloudFront handles HTTPS, custom domain, cache invalidation

### ADR-INFRA-004: Two Environments Only (dev + prod)

**Decision**: Remove staging, keep dev and prod only

**Rationale**:

- Small team — staging adds cost without proportional value
- Dev environment validates changes before prod
- GitHub Actions environment protection rules gate prod deploys
- Saves ~$25-40/month in duplicate infrastructure

### ADR-INFRA-005: GitHub Actions OIDC

**Decision**: Use OIDC federation for CI/CD → AWS (unchanged)

### ADR-INFRA-006: Single Region, Multi-AZ

**Decision**: `ap-southeast-1` (Singapore), multi-AZ (unchanged)

## Network Design

### VPC CIDR Planning

| Environment | VPC CIDR      | Public Subnets               | Private Subnets                |
| ----------- | ------------- | ---------------------------- | ------------------------------ |
| Dev         | `10.0.0.0/16` | `10.0.1.0/24`, `10.0.2.0/24` | `10.0.10.0/24`, `10.0.11.0/24` |
| Prod        | `10.2.0.0/16` | `10.2.1.0/24`, `10.2.2.0/24` | `10.2.10.0/24`, `10.2.11.0/24` |

### Security Group Rules

```text
API Gateway → Lambda (via VPC endpoint, managed by AWS)
Lambda SG → RDS SG (5432)
Lambda SG → Redis SG (6379)
Lambda SG → Internet (via NAT, for external APIs)
```

## Cost Estimation (Monthly)

### Dev Environment (~$25-35/month)

| Service             | Config                             | Est. Cost   |
| ------------------- | ---------------------------------- | ----------- |
| Lambda              | 512 MB, ~100k req/month, on-demand | ~$1-3       |
| API Gateway HTTP v2 | ~100k requests                     | ~$0.10      |
| RDS PostgreSQL      | db.t4g.micro, single-AZ, 20 GB gp3 | ~$12        |
| ElastiCache         | cache.t4g.micro, single node       | ~$8         |
| NAT Gateway         | 1 gateway + minimal data           | ~$5-8       |
| S3 + CloudFront     | Minimal traffic                    | ~$1-2       |
| SSM Parameters      | Free (standard tier)               | $0          |
| ECR                 | ~2 GB images                       | ~$0.20      |
| **Total**           |                                    | **~$27-33** |

### Prod Environment (~$90-140/month)

| Service             | Config                                | Est. Cost     |
| ------------------- | ------------------------------------- | ------------- |
| Lambda              | 1024 MB, ~1M req/month, 2 provisioned | ~$15-25       |
| API Gateway HTTP v2 | ~1M requests                          | ~$1           |
| RDS PostgreSQL      | db.m6g.large, multi-AZ, 100 GB gp3    | ~$55-70       |
| ElastiCache         | cache.t4g.small, single node          | ~$12          |
| NAT Gateway         | 1 gateway + moderate data             | ~$10-15       |
| S3 + CloudFront     | Moderate traffic                      | ~$3-5         |
| SSM Parameters      | Free (standard tier)                  | $0            |
| ECR                 | ~5 GB images                          | ~$0.50        |
| CloudWatch          | Logs + alarms                         | ~$3-5         |
| **Total**           |                                       | **~$100-133** |

### Cost Comparison: Before vs After

| Component           |  Before (ECS+ALB)   | After (Lambda+APIGW) |     Savings      |
| ------------------- | :-----------------: | :------------------: | :--------------: |
| **Dev compute**     |   ECS Fargate $9    |     Lambda $1-3      |      ~$6-8       |
| **Dev LB/Gateway**  |       ALB $18       |     API GW $0.10     |       ~$18       |
| **Dev DB**          |   db.t3.micro $15   |   db.t4g.micro $12   |       ~$3        |
| **Dev secrets**     |  Secrets Mgr $1.60  |       SSM Free       |      $1.60       |
| **Dev total**       |     **~$60-72**     |     **~$27-33**      | **~55% savings** |
| **Prod compute**    | ECS Fargate $70-140 |    Lambda $15-25     |     ~$55-115     |
| **Prod LB/Gateway** |       ALB $25       |      API GW $1       |       ~$24       |
| **Prod DB**         |  db.r6g.large $120  | db.m6g.large $55-70  |     ~$50-65      |
| **Prod total**      |    **~$355-440**    |    **~$100-133**     | **~70% savings** |

## Scaling Strategy

### Lambda Auto Scaling

- Automatic: 0 → 1000 concurrent executions (default account limit)
- No configuration needed — AWS manages scaling
- Provisioned concurrency (prod): 2 instances always warm → near-zero cold start
- Burst: up to 3000 concurrent in ap-southeast-1

### Database Scaling Path

1. **Vertical**: t4g.micro → t4g.small → m6g.large → m6g.xlarge
2. **Read replicas**: For read-heavy workloads
3. **RDS Proxy**: If Lambda connection count becomes an issue (many concurrent Lambdas)

## Disaster Recovery

| Component       | Strategy                            | RPO    | RTO     |
| --------------- | ----------------------------------- | ------ | ------- |
| RDS             | Automated backups + Multi-AZ (prod) | 5 min  | < 5 min |
| S3              | Cross-region replication (optional) | Near 0 | < 1 min |
| Lambda          | Multi-AZ by default                 | N/A    | Instant |
| Terraform state | S3 versioning                       | Near 0 | < 5 min |

## Lambda-specific Considerations

### Cold Start Mitigation

- Use `arm64` container images (faster startup)
- Keep image small (< 500 MB compressed ideal)
- Provisioned concurrency in prod (2 instances = ~$15/month)
- API Gateway built-in retry on cold start timeout

### Celery Workers

- Current: Celery runs in same container → won't work with Lambda's 15min limit for long tasks
- Options:
  1. **Lambda + SQS**: Replace Celery with Lambda consuming SQS (serverless, pay-per-use)
  2. **Separate ECS task**: Run Celery worker as a standalone Fargate task (~$9/month)
  3. **Step Functions**: For complex workflows

### RDS Connection Management

- Lambda creates new DB connections per invocation
- Risk: connection exhaustion under high concurrency
- Mitigation: Use **RDS Proxy** ($0.015/vCPU-hour ≈ $22/month for m6g.large) if needed
- Alternative: Connection pooling within Lambda using `asyncpg` pool with short TTL
