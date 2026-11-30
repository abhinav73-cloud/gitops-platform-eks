variable "aws_region" {
  description = "AWS region for the development environment"
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = "taskflow-dev"
}

variable "cluster_name" {
  description = "EKS cluster name"
  type        = string
  default     = "taskflow-dev-eks"
}

variable "kubernetes_version" {
  description = "Kubernetes version for EKS"
  type        = string
  default     = "1.37"
}

variable "vpc_cidr" {
  description = "CIDR block for the development VPC"
  type        = string
  default     = "10.20.0.0/16"
}

variable "public_subnet_cidrs" {
  description = "Public subnet CIDR blocks"
  type        = list(string)
  default     = ["10.20.1.0/24", "10.20.2.0/24"]
}

variable "availability_zones" {
  description = "Availability Zones"
  type        = list(string)
  default     = ["ap-south-1a", "ap-south-1b"]
}

variable "instance_types" {
  description = "EC2 worker node instance types"
  type        = list(string)
  default     = ["t3.small"]
}

variable "desired_size" {
  description = "Desired worker node count"
  type        = number
  default     = 3
}

variable "min_size" {
  description = "Minimum worker node count"
  type        = number
  default     = 1
}

variable "max_size" {
  description = "Maximum worker node count"
  type        = number
  default     = 3
}

variable "cluster_endpoint_public_access_cidrs" {
  description = "Allowed IP addresses for EKS API access"
  type        = list(string)
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)

  default = {
    Project     = "TaskFlow"
    Environment = "dev"
    ManagedBy   = "Terraform"
  }
}
