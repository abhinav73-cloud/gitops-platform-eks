variable "cluster_name" {
  description = "Name prefix for EKS IAM roles"
  type        = string
}

variable "oidc_issuer_url" {
  description = "OIDC issuer URL from the EKS cluster"
  type        = string
}

variable "oidc_thumbprint" {
  description = "TLS certificate thumbprint for the EKS OIDC issuer"
  type        = string
}

variable "github_repository" {
  description = "GitHub repository allowed to assume the GitHub Actions IAM role"
  type        = string
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}
