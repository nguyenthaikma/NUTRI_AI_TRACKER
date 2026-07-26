---
name: aws-infra
description: Generate production-ready AWS infrastructure code using Terraform. Covers VPC, ECS/EKS, RDS, ElastiCache, ALB, S3, CloudFront, IAM, and CI/CD pipelines. Use when setting up or modifying AWS cloud infrastructure for the project.
---

# aws-infra

> ⚠️ **Chưa áp dụng cho NutriAITracker** — workflow bên dưới giả định backend FastAPI + frontend React SPA, không khớp stack thật (MVP client-only React Native/Expo, không backend; Phase 4 backend là ExpressJS/Prisma — xem `docs/requirements/PRD.md` §7.1/§7.4). Hạ tầng cloud Phase 4 CHƯA được thiết kế — kể cả việc có cần AWS/ECS/RDS/ElastiCache hay không. KHÔNG dùng skill này cho NutriAITracker cho tới khi có tài liệu thiết kế infra Phase 4 xác nhận provider + kiến trúc thật. Giữ lại làm tham khảo pattern Terraform chung (VPC, module structure, CI/CD OIDC...), không phải quyết định đã chốt cho dự án này.

## Reference Files

Read these before executing the workflow:

- `.claude/skills/aws-infra/references/aws-architecture-patterns.md`
- `.claude/skills/aws-infra/references/terraform-conventions.md`
- `.claude/skills/aws-infra/references/aws-common-mistakes.md`
- `.claude/rules/security.md`

## 1. Overview

Generate production-ready Infrastructure-as-Code (IaC) for AWS using **Terraform** (OpenTofu compatible). This skill produces modular, secure, cost-aware Terraform configurations that deploy the project's full stack:

- **Networking**: VPC, subnets (public/private), NAT Gateway, Security Groups
- **Compute**: ECS Fargate (containers) or EKS (Kubernetes)
- **Database**: RDS PostgreSQL (async replica optional)
- **Cache**: ElastiCache Redis
- **Load Balancing**: ALB with HTTPS (ACM certificates)
- **Storage**: S3 buckets + CloudFront CDN (frontend SPA)
- **CI/CD**: GitHub Actions workflows for build, test, deploy
- **Monitoring**: CloudWatch dashboards, alarms, log groups
- **Security**: IAM roles/policies, Secrets Manager, WAF (optional)

## 2. Usage

**Standalone** (generate full infra from scratch):

```text
/aws-infra
```

**With arguments** (target specific component):

```text
/aws-infra networking
/aws-infra ecs
/aws-infra rds
/aws-infra cicd
/aws-infra monitoring
```

## 3. Tools

| Tool    | Purpose                                                     |
| ------- | ----------------------------------------------------------- |
| `Read`  | Read reference files, existing infra code, project config   |
| `Write` | Create new Terraform files, GitHub Actions workflows        |
| `Edit`  | Modify existing Terraform configurations                    |
| `Glob`  | Check existing infra files to avoid overwriting             |
| `Grep`  | Search for resource references, variable usage              |
| `Bash`  | Run `terraform fmt`, `terraform validate`, `terraform plan` |

## 4. Workflow

Execute phases in strict order. Each phase produces Terraform files in `infra/`.

---

### Phase 0 — Discovery & Requirements

1. Read reference files:
   - `references/aws-architecture-patterns.md` — architecture decision guide
   - `references/terraform-conventions.md` — naming, structure, module patterns
   - `references/aws-common-mistakes.md` — mistakes to avoid
   - `.claude/rules/security.md` — security requirements
2. Check if `infra/` directory exists:
   - If exists: read `infra/main.tf` and `infra/variables.tf` to understand current state
   - If not exists: proceed with full scaffold
3. Determine target environment(s) from user input or default to: `dev`, `staging`, `prod`
4. Identify project requirements:
   - Backend: FastAPI (Python 3.13) → ECS Fargate or EKS
   - Database: PostgreSQL → RDS
   - Cache: Redis → ElastiCache
   - Frontend: React SPA → S3 + CloudFront
   - Queue: Celery → SQS or ElastiCache Redis

### Phase 1 — Project Structure

Create the Terraform project layout:

```text
infra/
├── main.tf                    # Root module — provider, backend, module calls
├── variables.tf               # Root input variables
├── outputs.tf                 # Root outputs
├── locals.tf                  # Computed locals, tags
├── versions.tf                # Terraform + provider version constraints
├── backend.tf                 # S3 remote state backend config
├── environments/
│   ├── dev.tfvars             # Dev environment values
│   ├── staging.tfvars         # Staging environment values
│   └── prod.tfvars            # Production environment values
├── modules/
│   ├── networking/            # VPC, subnets, NAT, SG
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   ├── ecs/                   # ECS cluster, service, task definition
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   ├── rds/                   # RDS PostgreSQL instance
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   ├── elasticache/           # ElastiCache Redis cluster
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   ├── alb/                   # Application Load Balancer
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   ├── s3-cloudfront/         # S3 bucket + CloudFront for SPA
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   ├── iam/                   # IAM roles, policies, instance profiles
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   ├── monitoring/            # CloudWatch dashboards, alarms, SNS
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   └── secrets/               # Secrets Manager entries
│       ├── main.tf
│       ├── variables.tf
│       └── outputs.tf
└── scripts/
    ├── init-backend.sh        # Initialize S3 backend + DynamoDB lock table
    └── plan.sh                # Wrapper: terraform plan with correct tfvars
```

### Phase 2 — Networking Module

Create VPC and networking resources:

1. **VPC**: CIDR block configurable (default `10.0.0.0/16`)
2. **Subnets**:
   - 2+ public subnets (ALB, NAT Gateway) across AZs
   - 2+ private subnets (ECS tasks, RDS, ElastiCache) across AZs
3. **NAT Gateway**: Single NAT (dev) or HA NAT per AZ (prod)
4. **Internet Gateway**: For public subnet internet access
5. **Route Tables**: Public routes to IGW, private routes to NAT
6. **Security Groups**:
   - `alb-sg`: Inbound 80/443 from 0.0.0.0/0
   - `ecs-sg`: Inbound from ALB SG only (app port)
   - `rds-sg`: Inbound 5432 from ECS SG only
   - `redis-sg`: Inbound 6379 from ECS SG only

### Phase 3 — Database Module (RDS)

1. **RDS PostgreSQL 16**:
   - Instance class: configurable (`db.t3.micro` dev, `db.r6g.large` prod)
   - Multi-AZ: false (dev), true (prod)
   - Storage: gp3, auto-scaling enabled
   - Backup retention: 7 days (dev), 30 days (prod)
   - Encryption at rest: KMS
   - Password from Secrets Manager (NOT hardcoded)
2. **Subnet group**: Private subnets only
3. **Parameter group**: Custom with `log_statement = 'all'` (dev), `'ddl'` (prod)

### Phase 4 — Cache Module (ElastiCache)

1. **ElastiCache Redis 7+**:
   - Node type: configurable (`cache.t3.micro` dev, `cache.r6g.large` prod)
   - Cluster mode: disabled (dev), enabled (prod)
   - Encryption in transit: TLS enabled
   - Auth token from Secrets Manager
2. **Subnet group**: Private subnets only

### Phase 5 — Compute Module (ECS Fargate)

1. **ECS Cluster**: With Container Insights enabled
2. **Task Definition**:
   - Backend container: FastAPI image from ECR
   - CPU/Memory: configurable (256/512 dev, 1024/2048 prod)
   - Environment variables from SSM Parameter Store / Secrets Manager
   - Log driver: `awslogs` to CloudWatch
3. **ECS Service**:
   - Desired count: 1 (dev), 2+ (prod)
   - Health check grace period: 60s
   - Circuit breaker: enabled with rollback
   - Target group attachment to ALB
4. **Auto Scaling**:
   - Target tracking: CPU 70%, Memory 80%
   - Min/Max: 1/2 (dev), 2/10 (prod)
5. **ECR Repository**: For backend Docker image

### Phase 6 — Load Balancer Module (ALB)

1. **ALB**: Internet-facing, public subnets
2. **Target Group**: IP type (Fargate), health check on `/api/v1/health`
3. **Listeners**:
   - HTTP (80) → redirect to HTTPS
   - HTTPS (443) → forward to target group
4. **ACM Certificate**: DNS validation (configurable domain)
5. **Access Logs**: To S3 bucket (optional)

### Phase 7 — Frontend Hosting (S3 + CloudFront)

1. **S3 Bucket**: Private, block all public access
2. **CloudFront Distribution**:
   - Origin: S3 via OAC (Origin Access Control)
   - Default root object: `index.html`
   - Custom error response: 403/404 → `/index.html` (SPA routing)
   - HTTPS only, TLS 1.2+
   - Cache policy: CachingOptimized for static assets
   - Custom domain + ACM certificate (us-east-1)
3. **S3 Bucket Policy**: Allow CloudFront OAC only

### Phase 8 — IAM & Secrets

1. **ECS Task Execution Role**: Pull ECR images, read SSM/Secrets Manager, write CloudWatch logs
2. **ECS Task Role**: Application-level permissions (S3 access, SQS, etc.)
3. **GitHub Actions Deploy Role**: OIDC federation (no long-lived keys)
4. **Secrets Manager**:
   - `{project}/{env}/database` — RDS credentials
   - `{project}/{env}/redis` — ElastiCache auth token
   - `{project}/{env}/app` — Application secrets (JWT secret, API keys)

### Phase 9 — Monitoring Module

1. **CloudWatch Log Groups**: `/ecs/{project}/{env}/backend` with retention (7d dev, 90d prod)
2. **CloudWatch Alarms**:
   - ECS CPU > 80% → SNS notification
   - ECS Memory > 80% → SNS notification
   - RDS CPU > 80%, Free Storage < 10GB
   - ALB 5xx error rate > 5%
   - ALB target response time p99 > 3s
3. **SNS Topic**: For alarm notifications (email subscription)
4. **CloudWatch Dashboard**: Overview of key metrics

### Phase 10 — CI/CD (GitHub Actions)

Create workflows in `.github/workflows/`:

1. **`ci.yml`** — On push/PR to main:
   - Backend: lint (ruff), type check (mypy), test (pytest)
   - Frontend: lint (eslint), type check (tsc), test (vitest)
   - Docker build (no push on PR)

2. **`deploy-backend.yml`** — On push to main (or manual trigger):
   - Build Docker image → Push to ECR
   - Update ECS task definition → Deploy new revision
   - Wait for service stability
   - Rollback on failure

3. **`deploy-frontend.yml`** — On push to main (or manual trigger):
   - Build React app (`pnpm build`)
   - Sync to S3 bucket
   - Invalidate CloudFront cache

4. **`terraform.yml`** — On push to `infra/**` or manual:
   - `terraform fmt -check`
   - `terraform validate`
   - `terraform plan` (PR comment with plan output)
   - `terraform apply` (manual approval for prod)

### Phase 11 — Remote State Bootstrap

Create `scripts/init-backend.sh`:

1. Create S3 bucket for Terraform state (versioning enabled, encryption)
2. Create DynamoDB table for state locking
3. Output backend config for `backend.tf`

### Phase 12 — Compliance & Security Audit

#### MANDATORY — Do NOT skip

1. **No hardcoded secrets**: grep for `password`, `secret`, `token`, `key` in `.tf` files — must all reference `var.*` or `data.aws_secretsmanager_secret.*`
2. **No public access to private resources**: RDS, ElastiCache, ECS tasks must be in private subnets only
3. **Encryption at rest**: RDS, S3, ElastiCache must have encryption enabled
4. **Encryption in transit**: TLS/HTTPS on all endpoints
5. **Least privilege IAM**: No `*` in resource ARNs for production policies
6. **State security**: S3 backend with encryption + DynamoDB locking
7. **No default VPC**: Always use custom VPC
8. **Tags**: All resources must have `Environment`, `Project`, `ManagedBy=terraform` tags
9. Cross-check against `references/aws-common-mistakes.md`

### Phase 13 — Validation

1. `cd infra && terraform fmt -recursive` — format all files
2. `cd infra && terraform init` (if providers available)
3. `cd infra && terraform validate` — syntax validation
4. Check all modules have `variables.tf` + `outputs.tf`
5. Check all sensitive variables have `sensitive = true`
6. Verify `.gitignore` includes: `.terraform/`, `*.tfstate*`, `*.tfvars` (except examples)

---

## 5. Output Specifications

**Language**: All code, comments, and documentation in English
**Terraform version**: >= 1.6.0
**AWS Provider**: >= 5.0
**Style**: HashiCorp Terraform style guide (2-space indent, snake_case resources)

## 6. Success Criteria

- [ ] All Terraform files pass `terraform fmt` and `terraform validate`
- [ ] No hardcoded secrets (all via variables or Secrets Manager)
- [ ] All resources tagged with Environment, Project, ManagedBy
- [ ] Security groups follow least-privilege (no 0.0.0.0/0 on private resources)
- [ ] Multi-environment support via `.tfvars` files
- [ ] Remote state configured with S3 + DynamoDB locking
- [ ] GitHub Actions workflows for CI, backend deploy, frontend deploy, and Terraform
- [ ] All sensitive variables marked `sensitive = true`
- [ ] Encryption enabled on RDS, S3, ElastiCache
- [ ] Private subnets for compute and data resources

## 7. Common Mistakes

See `references/aws-common-mistakes.md` for the full list. Key items:

- Hardcoded credentials in `.tf` files
- RDS/ElastiCache in public subnets
- Missing encryption at rest
- IAM policies with `Resource: "*"` in production
- No state locking (DynamoDB)
- CloudFront without custom error response for SPA
- Missing health check on ALB target group
- ECS task definition without log configuration
- No auto-scaling policy on ECS service
- Security groups allowing all traffic between services
