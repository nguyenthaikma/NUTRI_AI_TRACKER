# AWS Infrastructure Common Mistakes

Mistakes to avoid when writing Terraform for AWS. Referenced by `aws-infra` skill Phase 12.

---

## Security

| Mistake                                        | Why it's bad                                | Fix                                                     |
| ---------------------------------------------- | ------------------------------------------- | ------------------------------------------------------- |
| **Hardcoded secrets in `.tf` files**           | Secrets in git = leaked credentials         | Use `var.xxx` with `sensitive = true` + Secrets Manager |
| **RDS/ElastiCache in public subnets**          | Database exposed to internet                | Always use private subnets + SG chain                   |
| **IAM policy with `Resource: "*"`**            | Grants access to ALL resources of that type | Scope to specific ARNs: `arn:aws:s3:::my-bucket/*`      |
| **Security group with `0.0.0.0/0` on non-ALB** | Non-public services exposed                 | Reference source SG instead of CIDR                     |
| **S3 bucket without `block_public_access`**    | Accidental public data exposure             | Always set `aws_s3_bucket_public_access_block`          |
| **No encryption at rest on RDS**               | Data breach if disk/snapshot stolen         | `storage_encrypted = true` + KMS key                    |
| **No encryption in transit on ElastiCache**    | Redis traffic readable on network           | `transit_encryption_enabled = true`                     |
| **IAM user access keys for CI/CD**             | Long-lived credentials, hard to rotate      | Use OIDC federation (GitHub Actions → STS)              |
| **Default VPC usage**                          | Shared with other resources, unpredictable  | Always create custom VPC                                |
| **Missing `deletion_protection` on RDS**       | Accidental `terraform destroy` deletes DB   | `deletion_protection = true` (prod)                     |

## Networking

| Mistake                                | Why it's bad                                                 | Fix                                         |
| -------------------------------------- | ------------------------------------------------------------ | ------------------------------------------- |
| **Single AZ deployment**               | AZ failure = total downtime                                  | Distribute across 2+ AZs                    |
| **No NAT Gateway for private subnets** | Private tasks can't reach internet (ECR pull, external APIs) | Add NAT Gateway in public subnet            |
| **Hardcoded AZ names**                 | Not portable across regions                                  | Use `data.aws_availability_zones.available` |
| **Missing route table associations**   | Subnets use main route table (wrong routes)                  | Explicitly associate route tables           |
| **CIDR overlap between environments**  | Can't peer VPCs later                                        | Plan non-overlapping CIDRs per env          |

## Compute (ECS)

| Mistake                                     | Why it's bad                             | Fix                                                             |
| ------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------- |
| **No health check on ECS service**          | Unhealthy tasks stay in service          | Configure ALB health check + grace period                       |
| **Missing circuit breaker**                 | Failed deployments keep retrying forever | `deployment_circuit_breaker { enable = true, rollback = true }` |
| **No log configuration**                    | Can't debug container issues             | `awslogs` log driver + CloudWatch log group                     |
| **Task definition without resource limits** | Container OOM or CPU starvation          | Set `cpu` and `memory` explicitly                               |
| **ECS service without auto-scaling**        | No response to traffic spikes            | Add `aws_appautoscaling_target` + policies                      |
| **Hardcoded Docker image tag `latest`**     | Can't rollback, unpredictable deploys    | Use specific tags (git SHA or semver)                           |
| **Missing `force_new_deployment`**          | Service doesn't pick up new task def     | Set or use CI/CD to trigger deployment                          |
| **ECR without lifecycle policy**            | Unbounded image storage cost             | Set max image count (e.g., keep last 30)                        |

## Database (RDS)

| Mistake                                  | Why it's bad                         | Fix                                                         |
| ---------------------------------------- | ------------------------------------ | ----------------------------------------------------------- |
| **`skip_final_snapshot = true` in prod** | No backup if instance deleted        | `skip_final_snapshot = false` + `final_snapshot_identifier` |
| **Default parameter group**              | Can't customize DB settings          | Create custom `aws_db_parameter_group`                      |
| **No backup retention**                  | Point-in-time recovery unavailable   | `backup_retention_period = 7` (dev) / `30` (prod)           |
| **`publicly_accessible = true`**         | DB exposed to internet               | `publicly_accessible = false` + private subnets             |
| **No `apply_immediately` awareness**     | Some changes need maintenance window | Understand which changes need downtime                      |
| **Using `master_password` directly**     | Password in state file               | Use `manage_master_user_password = true` or Secrets Manager |

## State Management

| Mistake                               | Why it's bad                        | Fix                                 |
| ------------------------------------- | ----------------------------------- | ----------------------------------- |
| **Local state (no remote backend)**   | State lost, no team collaboration   | S3 backend + DynamoDB locking       |
| **No state locking**                  | Concurrent applies corrupt state    | DynamoDB table for `terraform lock` |
| **State file in git**                 | Secrets in state exposed            | `.gitignore` + remote backend       |
| **Single state for all environments** | One bad apply affects all envs      | Separate state per environment      |
| **No state bucket versioning**        | Can't recover from state corruption | Enable S3 versioning                |

## Load Balancer (ALB)

| Mistake                       | Why it's bad                             | Fix                                            |
| ----------------------------- | ---------------------------------------- | ---------------------------------------------- |
| **No HTTP → HTTPS redirect**  | Unencrypted traffic                      | Add listener rule: 80 → redirect 443           |
| **Missing health check path** | ALB can't determine target health        | Set `health_check { path = "/api/v1/health" }` |
| **Health check on `/`**       | Returns 404 or frontend HTML             | Use dedicated health endpoint                  |
| **No deregistration delay**   | In-flight requests dropped during deploy | `deregistration_delay = 30`                    |
| **Missing `idle_timeout`**    | Long-running requests timeout            | Set based on app needs (default 60s)           |

## Frontend (S3 + CloudFront)

| Mistake                                | Why it's bad                        | Fix                                                         |
| -------------------------------------- | ----------------------------------- | ----------------------------------------------------------- |
| **S3 bucket as website (public)**      | Data exposed                        | Use OAC (Origin Access Control) + private bucket            |
| **Missing SPA error response**         | React routes return 403/404         | Custom error response: 403→`/index.html`, 404→`/index.html` |
| **No cache invalidation after deploy** | Users see stale frontend            | `aws cloudfront create-invalidation --paths "/*"` in CI/CD  |
| **Missing `default_root_object`**      | Root URL returns error              | Set `default_root_object = "index.html"`                    |
| **CloudFront without HTTPS**           | Insecure content delivery           | `viewer_protocol_policy = "redirect-to-https"`              |
| **ACM certificate in wrong region**    | CloudFront requires us-east-1 certs | Create ACM cert in `us-east-1` via aliased provider         |

## CI/CD

| Mistake                            | Why it's bad                 | Fix                                                      |
| ---------------------------------- | ---------------------------- | -------------------------------------------------------- |
| **No `terraform plan` on PR**      | Blind applies, no review     | Add plan step with PR comment output                     |
| **Auto-apply to prod**             | No human gate for production | Manual approval step for prod                            |
| **Missing `terraform fmt -check`** | Inconsistent formatting      | Add as first CI step                                     |
| **Docker build without cache**     | Slow CI builds               | Use `docker/build-push-action` with GitHub Actions cache |
| **No rollback strategy**           | Failed deploy = downtime     | ECS circuit breaker + previous task def revision         |

## Cost

| Mistake                                | Why it's bad                      | Fix                                           |
| -------------------------------------- | --------------------------------- | --------------------------------------------- |
| **NAT Gateway per AZ in dev**          | $32/month × AZ count just for NAT | Single NAT in dev, HA NAT only in prod        |
| **Oversized instances in dev**         | Paying for unused capacity        | Use `t3.micro`/`t3.small` in dev              |
| **No ECR lifecycle policy**            | Unbounded storage cost            | Keep last 30 images, delete untagged          |
| **CloudWatch log retention = forever** | Log storage grows indefinitely    | Set retention: 7d (dev), 90d (prod)           |
| **Unused Elastic IPs**                 | $3.60/month per idle EIP          | Release when not attached to running instance |
| **RDS Multi-AZ in dev**                | 2x cost for dev database          | Multi-AZ only in prod                         |

## Terraform Code Quality

| Mistake                                | Why it's bad                            | Fix                                                      |
| -------------------------------------- | --------------------------------------- | -------------------------------------------------------- |
| **No variable validation**             | Invalid input accepted silently         | Add `validation {}` blocks                               |
| **Missing `description` on variables** | Hard to understand module interface     | Always add descriptions                                  |
| **No `outputs.tf`**                    | Other modules can't reference resources | Export IDs, ARNs, endpoints                              |
| **Hardcoded region**                   | Not portable                            | Use `var.aws_region` or `data.aws_region.current`        |
| **Hardcoded account ID**               | Breaks in other accounts                | Use `data.aws_caller_identity.current`                   |
| **Missing `depends_on`**               | Race conditions on implicit deps        | Add when Terraform can't infer dependency                |
| **No `lifecycle` blocks**              | Accidental resource replacement         | `prevent_destroy = true` on stateful resources (RDS, S3) |
| **`count` instead of `for_each`**      | Index shift on deletion                 | Use `for_each` with map/set for stable addressing        |
