# Hotel Booking System - Terraform Infrastructure as Code

Complete AWS infrastructure provisioning for the Hotel Booking System using Terraform.

## 📁 Directory Structure

```
infrastructure/
├── main.tf                 # Main Terraform configuration
├── variables.tf            # Input variables
├── outputs.tf              # Output values
├── user-data.sh           # EC2 bootstrap script
├── terraform.tfvars       # Variable overrides (example)
└── README.md             # This file
```

## 🏗️ Infrastructure Components

### Networking
- **VPC**: 10.0.0.0/16 CIDR block
- **Public Subnet**: 10.0.1.0/24 CIDR block
- **Internet Gateway**: For external traffic routing
- **Route Table**: Public routing for internet access

### Compute
- **EC2 Instance**: t2.micro (1 vCPU, 1 GB RAM)
- **AMI**: Latest Ubuntu 22.04 LTS
- **Root Volume**: 20 GB GP3 encrypted
- **Auto-monitoring**: CloudWatch metrics enabled

### Network Security
- **Security Group**: Allows ports 22, 80, 443, 3000, 5000, 9090, 3001
- **SSH Access**: Configurable CIDR blocks
- **Monitoring Access**: Restricted CIDR for Prometheus/Grafana

### Elastic IP
- Static public IP address
- Associated with EC2 instance
- Survives instance stop/start

### Storage
- **S3 Bucket**: For application backups
- **Versioning**: Enabled for backup recovery
- **Encryption**: AES256 at rest
- **Lifecycle Policy**: Auto-archive to Glacier after 30 days

### IAM
- **EC2 Role**: Custom IAM role with least privilege
- **S3 Access**: Read/write permissions to backup bucket
- **CloudWatch**: Logs permission for monitoring
- **SSM Session Manager**: Secure instance access without SSH keys

### Monitoring
- **CloudWatch Alarms**:
  - CPU utilization > 80% for 10 minutes
  - Instance status check failures
- **Detailed Monitoring**: Optional (disabled by default)

## 🚀 Quick Start

### Prerequisites

1. **AWS Account**: Active AWS account with appropriate permissions
2. **Terraform**: Version 1.0 or later
3. **AWS CLI**: Configured with credentials
4. **EC2 Key Pair**: Created in the target region

```bash
# Create EC2 key pair in ap-southeast-1
aws ec2 create-key-pair --key-name hotel-booking-key --region ap-southeast-1 --query 'KeyMaterial' --output text > hotel-booking-key.pem
chmod 400 hotel-booking-key.pem
```

### 1. Initialize Terraform

```bash
cd infrastructure
terraform init
```

### 2. Create terraform.tfvars

```bash
cat > terraform.tfvars << EOF
aws_region      = "ap-southeast-1"
environment     = "dev"
instance_type   = "t2.micro"
key_name        = "hotel-booking-key"
root_volume_size = 20

# Restrict SSH access to your IP
allowed_ssh_cidr = ["YOUR.IP.ADDRESS/32"]

# Restrict monitoring access
allowed_monitoring_cidr = ["YOUR.IP.ADDRESS/32"]
EOF
```

### 3. Plan Infrastructure

```bash
terraform plan -out=tfplan
```

Review the plan to ensure all resources are correct.

### 4. Apply Configuration

```bash
terraform apply tfplan
```

Wait for infrastructure to be created (2-5 minutes).

### 5. Retrieve Outputs

```bash
# Get all outputs
terraform output

# Get specific output
terraform output instance_public_ip
terraform output elastic_ip
terraform output access_instructions
```

### 6. SSH into Instance

```bash
# Using Elastic IP
ssh -i hotel-booking-key.pem ubuntu@$(terraform output -raw elastic_ip)

# Using instance DNS
ssh -i hotel-booking-key.pem ubuntu@$(terraform output -raw instance_public_dns)
```

### 7. Verify Docker Installation

```bash
# Check Docker
docker --version
docker-compose --version

# View container status
docker-compose ps

# Check logs
docker-compose logs -f backend
```

## 📋 Variable Configuration

### Required Variables

| Variable | Type | Example | Description |
|----------|------|---------|-------------|
| `key_name` | string | "hotel-booking-key" | EC2 key pair name |

### Optional Variables

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `aws_region` | string | "ap-southeast-1" | AWS region |
| `environment` | string | "dev" | Environment (dev, staging, prod) |
| `instance_type` | string | "t2.micro" | EC2 instance type |
| `root_volume_size` | number | 20 | Root volume size in GB |
| `allowed_ssh_cidr` | list(string) | ["0.0.0.0/0"] | SSH access CIDR blocks |
| `allowed_monitoring_cidr` | list(string) | ["0.0.0.0/0"] | Monitoring access CIDR blocks |
| `enable_detailed_monitoring` | bool | false | CloudWatch detailed monitoring |

### Example: Production Configuration

```hcl
# terraform.tfvars
aws_region      = "ap-southeast-1"
environment     = "prod"
instance_type   = "t2.small"
key_name        = "hotel-booking-prod"
root_volume_size = 50

# Restrict access
allowed_ssh_cidr          = ["203.0.113.0/32"]  # Your office IP
allowed_monitoring_cidr   = ["203.0.113.0/32"]  # Your office IP

# Enable detailed monitoring
enable_detailed_monitoring = true

# Add tags
tags = {
  Owner      = "DevOps Team"
  CostCenter = "Engineering"
  Backup     = "daily"
}
```

## 🔧 Managing Infrastructure

### View Current State

```bash
# Show all resources
terraform show

# Output specific values
terraform output instance_id
terraform output elastic_ip
terraform output s3_bucket_name
```

### Update Infrastructure

```bash
# Modify variables and plan
terraform plan -var="instance_type=t2.small"

# Apply changes
terraform apply
```

### Destroy Infrastructure

```bash
# Dry run
terraform plan -destroy

# Destroy all resources
terraform destroy
```

⚠️ **Warning**: This will delete all resources including data in the S3 bucket!

## 📊 Post-Deployment

### 1. Verify Application

```bash
# Check API health
curl http://<elastic-ip>:5000/api/health

# Check metrics
curl http://<elastic-ip>:5000/metrics

# Access frontend
curl http://<elastic-ip>:3000
```

### 2. Access Monitoring

- **Prometheus**: http://<elastic-ip>:9090
- **Grafana**: http://<elastic-ip>:3001 (admin/admin)

### 3. Update Application

```bash
# SSH into instance
ssh -i hotel-booking-key.pem ubuntu@<elastic-ip>

# Navigate to application
cd /opt/hotel-booking-system

# Pull latest code
git pull origin main

# Rebuild containers
docker-compose down
docker-compose build
docker-compose up -d
```

### 4. Backup Database

```bash
# Via SSH
docker-compose exec db pg_dump -U postgres hotel_booking > backup.sql

# Upload to S3
aws s3 cp backup.sql s3://$(terraform output -raw s3_bucket_name)/$(date +%Y%m%d-%H%M%S)-backup.sql
```

## 🔒 Security Best Practices

### ✅ Do

- [ ] Restrict `allowed_ssh_cidr` to your IP in production
- [ ] Use strong EC2 key pair passwords
- [ ] Enable S3 bucket encryption (enabled by default)
- [ ] Use environment-specific variable files
- [ ] Enable CloudWatch alarms and notifications
- [ ] Rotate EC2 key pairs regularly
- [ ] Use Systems Manager Session Manager instead of SSH keys
- [ ] Enable VPC Flow Logs for network monitoring

### ❌ Don't

- [ ] Don't commit `terraform.tfvars` with secrets to Git
- [ ] Don't use `allowed_ssh_cidr = ["0.0.0.0/0"]` in production
- [ ] Don't store Terraform state locally in production
- [ ] Don't disable S3 versioning for backups
- [ ] Don't use t2.micro for production workloads
- [ ] Don't forget to restrict monitoring access (Prometheus, Grafana)

## 🔐 Remote State Management

For production, use remote state to avoid version control conflicts:

### S3 + DynamoDB Backend

1. **Create state bucket and lock table**:

```bash
# Create S3 bucket
aws s3 mb s3://hotel-booking-terraform-state

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket hotel-booking-terraform-state \
  --versioning-configuration Status=Enabled

# Create DynamoDB table for locking
aws dynamodb create-table \
  --table-name terraform-lock \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST
```

2. **Create backend.tf**:

```hcl
terraform {
  backend "s3" {
    bucket         = "hotel-booking-terraform-state"
    key            = "hotel-booking/terraform.tfstate"
    region         = "ap-southeast-1"
    encrypt        = true
    dynamodb_table = "terraform-lock"
  }
}
```

3. **Initialize backend**:

```bash
terraform init
```

## 📈 Scaling Considerations

### Vertical Scaling (Larger Instance)

```bash
# Update instance_type
terraform apply -var="instance_type=t2.small"
```

### Horizontal Scaling (Multiple Instances)

Use `count` or `for_each` to create multiple instances:

```hcl
resource "aws_instance" "app" {
  count = var.instance_count
  # ... configuration
}
```

### Database Scaling

Migrate to RDS for managed PostgreSQL:

```hcl
resource "aws_db_instance" "postgres" {
  allocated_storage    = 20
  storage_type        = "gp2"
  engine              = "postgres"
  engine_version      = "15.3"
  instance_class      = "db.t3.micro"
  db_name             = "hotel_booking"
  # ... additional configuration
}
```

## 🆘 Troubleshooting

### Instance Not Starting

```bash
# Check instance status
aws ec2 describe-instances --instance-ids <instance-id> --query 'Reservations[0].Instances[0].{State: State.Name, StatusChecks: Status}'

# View system log
aws ec2 get-console-output --instance-id <instance-id>

# View detailed logs
tail -f /var/log/user-data.log  # After SSH
```

### Docker Containers Not Running

```bash
# Check container status
docker-compose ps

# View logs
docker-compose logs -f

# Restart containers
docker-compose restart
```

### Cannot Connect to Monitoring

Check security group and CIDR blocks:

```bash
# Update allowed IPs
terraform apply -var="allowed_monitoring_cidr=[\"YOUR_IP/32\"]"
```

## 📚 Additional Resources

- [Terraform AWS Provider Documentation](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [Terraform Best Practices](https://www.terraform.io/language)
- [AWS EC2 Documentation](https://docs.aws.amazon.com/ec2/)
- [AWS VPC Documentation](https://docs.aws.amazon.com/vpc/)

## 🎯 Common Tasks

### Change Instance Type

```bash
# Plan the change
terraform plan -var="instance_type=t2.small"

# Apply (will stop and restart instance)
terraform apply -var="instance_type=t2.small"
```

### Add More Storage

```bash
# Update root volume
terraform apply -var="root_volume_size=50"
```

### Update Security Group Rules

Modify `main.tf` and apply:

```bash
terraform apply
```

### Tag Resources

```bash
terraform apply -var="tags={Environment=prod,Owner=DevOps}"
```

## 📝 Notes

- All resources are tagged with `Environment`, `Project`, `ManagedBy`, and `CreatedAt`
- S3 bucket uses versioning for disaster recovery
- Automatic Glacier archival after 30 days to reduce costs
- CloudWatch detailed monitoring is optional (disabled by default)
- Instance uses IAM role instead of hardcoded credentials

---

**Infrastructure as Code ready for production deployment! ✅**
