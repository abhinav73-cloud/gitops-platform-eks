terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }

    tls = {
      source  = "hashicorp/tls"
      version = "~> 4.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

provider "tls" {}

# Read the existing EKS cluster to obtain its OIDC issuer.
data "aws_eks_cluster" "existing" {
  name = var.cluster_name
}

# Retrieve the TLS certificate for the EKS OIDC issuer.
data "tls_certificate" "eks_oidc" {
  url = data.aws_eks_cluster.existing.identity[0].oidc[0].issuer
}

# VPC infrastructure
module "vpc" {
  source = "../../modules/vpc"

  name                = var.project_name
  vpc_cidr            = var.vpc_cidr
  public_subnet_cidrs = var.public_subnet_cidrs
  availability_zones  = var.availability_zones
  cluster_name        = var.cluster_name
  tags                = var.tags
}

# IAM roles, OIDC providers and permissions
module "iam" {
  source = "../../modules/iam"

  cluster_name      = var.cluster_name
  oidc_issuer_url   = data.aws_eks_cluster.existing.identity[0].oidc[0].issuer
  oidc_thumbprint   = data.tls_certificate.eks_oidc.certificates[0].sha1_fingerprint
  github_repository = "abhinav73-cloud@223506537/gitops-platform-eks@1476816079"

  tags = var.tags
}

# EKS cluster, worker nodes and EBS CSI managed add-on
module "eks" {
  source = "../../modules/eks"

  cluster_name       = var.cluster_name
  cluster_role_arn   = module.iam.cluster_role_arn
  node_role_arn      = module.iam.node_role_arn
  ebs_csi_role_arn   = module.iam.ebs_csi_role_arn
  kubernetes_version = var.kubernetes_version

  subnet_ids = module.vpc.public_subnet_ids

  instance_types = var.instance_types
  desired_size   = var.desired_size
  min_size       = var.min_size
  max_size       = var.max_size

  cluster_endpoint_public_access_cidrs = var.cluster_endpoint_public_access_cidrs

  tags = var.tags

  depends_on = [
    module.iam
  ]
}
