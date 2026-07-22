# Terraform Conventions

Standards for all Terraform code in this project.

---

## File Structure

Every Terraform module (root or child) MUST have:

| File           | Purpose                                     |
| -------------- | ------------------------------------------- |
| `main.tf`      | Resource definitions                        |
| `variables.tf` | Input variables with descriptions and types |
| `outputs.tf`   | Output values with descriptions             |

Optional files:

| File          | Purpose                                                             |
| ------------- | ------------------------------------------------------------------- |
| `locals.tf`   | Computed local values                                               |
| `versions.tf` | Terraform and provider version constraints (root and child modules) |
| `backend.tf`  | Remote state configuration (root module only)                       |
| `data.tf`     | Data sources (when there are many)                                  |

## Naming Conventions

| Context      | Convention                | Example                   |
| ------------ | ------------------------- | ------------------------- |
| Resources    | `snake_case`, descriptive | `aws_ecs_service.backend` |
| Variables    | `snake_case`              | `var.vpc_cidr_block`      |
| Outputs      | `snake_case`              | `output.vpc_id`           |
| Modules      | `snake_case`              | `module.networking`       |
| Local values | `snake_case`              | `local.common_tags`       |
| Files        | `snake_case.tf`           | `main.tf`, `variables.tf` |
| Directories  | `kebab-case`              | `modules/s3-cloudfront/`  |

### Resource Naming Pattern

```hcl
resource "aws_ecs_service" "backend" {
  name = "${var.project}-${var.environment}-backend"
  # ...
}
```

Pattern: `{project}-{environment}-{component}`

## Variable Conventions

```hcl
variable "environment" {
  description = "Deployment environment (dev, staging, prod)"
  type        = string

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Environment must be dev, staging, or prod."
  }
}

variable "db_password" {
  description = "RDS master password"
  type        = string
  sensitive   = true
}

variable "instance_type" {
  description = "EC2/RDS instance type"
  type        = string
  default     = "db.t3.micro"
}
```

Rules:

- Always include `description`
- Always specify `type`
- Use `sensitive = true` for secrets
- Use `validation` blocks for constrained values
- Use `default` only when a sensible default exists
- Group variables: required first, optional (with defaults) after

## Tags Convention

ALL AWS resources MUST have these tags:

```hcl
locals {
  common_tags = {
    Project     = var.project
    Environment = var.environment
    ManagedBy   = "terraform"
    Repository  = var.repository_url
  }
}
```

Apply via `tags = merge(local.common_tags, { Name = "..." })` on every resource.

## Module Interface Design

### Input Variables

- Expose only what consumers need to customize
- Use sane defaults for non-critical settings
- Document all variables with `description`
- Use `object({})` for complex inputs instead of many separate variables

### Outputs

- Output resource IDs, ARNs, and endpoints that other modules need
- Always include `description` on outputs
- Use `sensitive = true` for secret outputs

### Module Calls

```hcl
module "networking" {
  source = "./modules/networking"

  project     = var.project
  environment = var.environment
  vpc_cidr    = var.vpc_cidr

  tags = local.common_tags
}
```

## Environment Management

Use `.tfvars` files per environment:

```text
environments/
├── dev.tfvars
├── staging.tfvars
└── prod.tfvars
```

Apply with: `terraform plan -var-file=environments/dev.tfvars`

### Environment-specific Sizing

| Resource             | Dev            | Staging        | Prod            |
| -------------------- | -------------- | -------------- | --------------- |
| ECS CPU/Memory       | 256/512        | 512/1024       | 1024/2048       |
| ECS desired count    | 1              | 1              | 2+              |
| RDS instance         | db.t3.micro    | db.t3.small    | db.r6g.large    |
| RDS Multi-AZ         | false          | false          | true            |
| ElastiCache node     | cache.t3.micro | cache.t3.small | cache.r6g.large |
| NAT Gateway          | 1 (single AZ)  | 1              | 1 per AZ        |
| CloudWatch retention | 7 days         | 30 days        | 90 days         |

## State Management

### Remote State (S3 + DynamoDB)

```hcl
terraform {
  backend "s3" {
    bucket         = "{project}-terraform-state"
    key            = "{environment}/terraform.tfstate"
    region         = "ap-southeast-1"
    encrypt        = true
    dynamodb_table = "{project}-terraform-locks"
  }
}
```

Rules:

- S3 bucket: versioning enabled, encryption enabled, public access blocked
- DynamoDB: PAY_PER_REQUEST billing, `LockID` as partition key
- Separate state file per environment (via `key` path)
- NEVER commit `.tfstate` files to git

## Provider Pinning

```hcl
terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}
```

## Code Style

- 2-space indentation
- Align `=` signs within a block
- Blank line between resource blocks
- Group related resources together
- Comments: `#` for single line, use sparingly
- Always run `terraform fmt -recursive` before commit

## .gitignore

```gitignore
# Terraform
.terraform/
*.tfstate
*.tfstate.*
*.tfplan
crash.log
crash.*.log
override.tf
override.tf.json
*_override.tf
*_override.tf.json
.terraformrc
terraform.rc

# Environment-specific (keep examples, ignore actual)
# environments/*.tfvars  ← uncomment if tfvars contain secrets
```
