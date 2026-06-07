output "instance_id" {
  description = "ID of the EC2 instance"
  value       = aws_instance.app.id
}

output "instance_public_ip" {
  description = "Public IP address of the EC2 instance"
  value       = aws_instance.app.public_ip
}

output "elastic_ip" {
  description = "Elastic IP address for the EC2 instance"
  value       = aws_eip.app.public_ip
}

output "instance_public_dns" {
  description = "Public DNS name of the EC2 instance"
  value       = aws_instance.app.public_dns
}

output "security_group_id" {
  description = "ID of the security group"
  value       = aws_security_group.app.id
}

output "security_group_name" {
  description = "Name of the security group"
  value       = aws_security_group.app.name
}

output "vpc_id" {
  description = "ID of the VPC"
  value       = aws_vpc.main.id
}

output "subnet_id" {
  description = "ID of the public subnet"
  value       = aws_subnet.public.id
}

output "s3_bucket_name" {
  description = "Name of the S3 bucket for backups"
  value       = aws_s3_bucket.backups.id
}

output "s3_bucket_arn" {
  description = "ARN of the S3 bucket for backups"
  value       = aws_s3_bucket.backups.arn
}

output "iam_role_name" {
  description = "Name of the IAM role for the EC2 instance"
  value       = aws_iam_role.app.name
}

output "iam_role_arn" {
  description = "ARN of the IAM role for the EC2 instance"
  value       = aws_iam_role.app.arn
}

output "ami_id" {
  description = "ID of the Ubuntu AMI used"
  value       = data.aws_ami.ubuntu.id
}

output "access_instructions" {
  description = "Instructions for accessing the deployed application"
  value = <<-EOT
    
    ========================================
    Hotel Booking System - Access Information
    ========================================
    
    SSH Access:
      ssh -i /path/to/${var.key_name}.pem ubuntu@${aws_eip.app.public_ip}
    
    Application Access:
      Frontend:    http://${aws_eip.app.public_ip}:3000
      Backend API: http://${aws_eip.app.public_ip}:5000/api/health
      Metrics:     http://${aws_eip.app.public_ip}:5000/metrics
    
    Monitoring:
      Prometheus: http://${aws_eip.app.public_ip}:9090
      Grafana:    http://${aws_eip.app.public_ip}:3001
    
    Docker Commands (via SSH):
      View logs:     docker-compose logs -f
      View status:   docker-compose ps
      Restart:       docker-compose restart
      Stop:          docker-compose down
    
    User Data Log:
      tail -f /var/log/user-data.log
      tail -f /var/log/docker-compose.log
    
    Environment:  ${var.environment}
    Instance ID:  ${aws_instance.app.id}
    Instance Type: ${aws_instance.app.instance_type}
    Region:       ${var.aws_region}
    ========================================
  EOT
}

output "terraform_state_info" {
  description = "Information for managing Terraform state"
  value = <<-EOT
    
    Save Terraform state in version control or remote backend:
    
    Local state file: terraform.tfstate
    Backup state file: terraform.tfstate.backup
    
    Recommended: Use S3 backend for remote state
    
    Example backend configuration (backend.tf):
      terraform {
        backend "s3" {
          bucket         = "my-terraform-state"
          key            = "hotel-booking/terraform.tfstate"
          region         = "ap-southeast-1"
          encrypt        = true
          dynamodb_table = "terraform-lock"
        }
      }
  EOT
}
