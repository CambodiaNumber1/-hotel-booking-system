variable "aws_region" {
  description = "AWS region for resources"
  type        = string
  default     = "ap-southeast-1"

  validation {
    condition     = can(regex("^[a-z]{2}-[a-z]+-\\d{1}$", var.aws_region))
    error_message = "Must be a valid AWS region format (e.g., ap-southeast-1)."
  }
}

variable "environment" {
  description = "Environment name (dev, staging, prod)"
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Environment must be one of: dev, staging, prod."
  }
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t2.micro"

  validation {
    condition     = can(regex("^t[2-4]\\.(micro|small|medium|large|xlarge|2xlarge)$", var.instance_type))
    error_message = "Instance type must be a valid EC2 type (e.g., t2.micro, t3.small)."
  }
}

variable "key_name" {
  description = "Name of the EC2 key pair for SSH access"
  type        = string

  validation {
    condition     = length(var.key_name) > 0
    error_message = "Key name cannot be empty."
  }
}

variable "root_volume_size" {
  description = "Size of root EBS volume in GB"
  type        = number
  default     = 20

  validation {
    condition     = var.root_volume_size >= 10 && var.root_volume_size <= 1000
    error_message = "Root volume size must be between 10 and 1000 GB."
  }
}

variable "allowed_ssh_cidr" {
  description = "CIDR blocks allowed for SSH access"
  type        = list(string)
  default     = ["0.0.0.0/0"] # WARNING: Restrict in production!

  validation {
    condition     = length(var.allowed_ssh_cidr) > 0
    error_message = "At least one CIDR block must be specified for SSH access."
  }
}

variable "allowed_monitoring_cidr" {
  description = "CIDR blocks allowed for monitoring (Prometheus, Grafana)"
  type        = list(string)
  default     = ["0.0.0.0/0"] # WARNING: Restrict in production!

  validation {
    condition     = length(var.allowed_monitoring_cidr) > 0
    error_message = "At least one CIDR block must be specified for monitoring access."
  }
}

variable "enable_detailed_monitoring" {
  description = "Enable CloudWatch detailed monitoring"
  type        = bool
  default     = false
}

variable "tags" {
  description = "Additional tags to apply to resources"
  type        = map(string)
  default     = {}
}
