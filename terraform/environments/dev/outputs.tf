output "vpc_id" {
  description = "Development VPC ID"
  value       = module.vpc.vpc_id
}

output "vpc_cidr" {
  description = "Development VPC CIDR"
  value       = module.vpc.vpc_cidr
}

output "public_subnet_ids" {
  description = "Development public subnet IDs"
  value       = module.vpc.public_subnet_ids
}

output "internet_gateway_id" {
  description = "Development Internet Gateway ID"
  value       = module.vpc.internet_gateway_id
}
