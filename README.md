# TaskFlow — GitOps-Driven Application Platform on Amazon EKS

A cloud-native task management application deployed on Amazon EKS using Terraform, Kubernetes, Argo CD, GitHub Actions, and Amazon ECR.

This project demonstrates an end-to-end GitOps workflow: application code is tested and containerized, images are published to ECR, Kubernetes manifests are updated in Git, and Argo CD reconciles the cluster to the desired state.

## Project Overview

TaskFlow consists of a React frontend, Flask REST API, and PostgreSQL database. It runs locally with Docker Compose and is deployed to an AWS EKS development environment.

## Architecture

```mermaid
flowchart TB
    Dev[Developer]
    GH[GitHub Repository]
    Actions[GitHub Actions CI/CD]
    ECR[Amazon ECR]
    Argo[Argo CD]
    EKS[Amazon EKS]
    ALB[AWS Application Load Balancer]
    FE[React Frontend]
    API[Flask API]
    DB[(PostgreSQL)]
    EBS[Amazon EBS gp3]

    Dev --> GH
    GH --> Actions
    Actions --> ECR
    Actions --> GH
    GH --> Argo
    Argo --> EKS
    EKS --> ALB
    ALB --> FE
    FE --> API
    API --> DB
    DB --> EBS
```

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, Nginx |
| Backend | Python, Flask, Gunicorn |
| Database | PostgreSQL 17 |
| Containers | Docker, Amazon ECR |
| Orchestration | Kubernetes, Amazon EKS |
| Infrastructure | Terraform, AWS VPC, IAM |
| GitOps | Argo CD |
| Progressive delivery | Argo Rollouts |
| CI/CD | GitHub Actions, GitHub OIDC |
| Load balancing | AWS Load Balancer Controller, ALB |
| Persistent storage | Amazon EBS gp3 |

## Key Features

- React frontend and Flask REST API.
- PostgreSQL database with persistent Kubernetes storage.
- Local development using Docker Compose.
- AWS infrastructure managed through Terraform modules.
- Amazon EKS development cluster with managed worker nodes.
- Container images stored in Amazon ECR.
- GitHub Actions workflow for application checks, image builds, and publishing.
- GitHub OIDC authentication without long-lived AWS access keys in GitHub Actions.
- Argo CD automated synchronization, pruning, and self-healing.
- Kubernetes ConfigMaps and Secrets for application configuration.
- AWS Application Load Balancer for external application access.
- Argo Rollouts canary and blue/green deployment demonstrations.
- Kubernetes workload security contexts and restricted container privileges.

## Repository Structure

```text
gitops-platform-eks/
├── application/                 # Flask backend
├── frontend/                    # React frontend and Nginx
├── terraform/
│   ├── environments/
│   │   └── dev/                 # Development environment
│   └── modules/
│       ├── eks/
│       ├── iam/
│       └── vpc/
├── kubernetes/
│   ├── backend.yaml
│   ├── frontend.yaml
│   ├── postgres.yaml
│   ├── storageclass.yaml
│   ├── taskflow-ingress.yaml
│   └── rollouts/
│       ├── canary/
│       └── blue-green/
├── .github/
│   └── workflows/
│       └── taskflow-ci-cd.yml
├── argocd-taskflow-app.yaml
├── docker-compose.yml
└── README.md
```

## Local Development

### Prerequisites

- Docker
- Docker Compose
- Git

### Clone the repository

```bash
git clone https://github.com/abhinav73-cloud/gitops-platform-eks.git
cd gitops-platform-eks
```

Configure the backend environment file using the example configuration supplied in the application directory. Do not commit `.env` files or credentials.

### Start the application

```bash
docker compose up -d --build
```

Check running containers:

```bash
docker compose ps
```

Open the application:

`http://localhost:8080`

### Stop the local stack

```bash
docker compose down
```

The named PostgreSQL volume is retained by this command. Removing volumes is a separate destructive operation.

## AWS Infrastructure

The development infrastructure is organized into Terraform modules:

- **VPC module:** networking and subnet resources.
- **EKS module:** Kubernetes control plane, managed node group, and EBS CSI add-on integration.
- **IAM module:** cluster, worker node, storage, load balancer, and GitHub Actions permissions.

The development Terraform root uses an existing EKS cluster as a data source for its OIDC issuer while managing the configured infrastructure through modules.

### Terraform commands

Run these commands from the development environment:

```bash
cd terraform/environments/dev
terraform init
terraform validate
terraform plan -var-file=terraform.tfvars
```

Review the plan carefully before applying any infrastructure changes.

## CI/CD Workflow

The GitHub Actions workflow is defined in:

`.github/workflows/taskflow-ci-cd.yml`

The workflow:

1. Runs backend Python checks.
2. Installs frontend dependencies and runs lint/build checks.
3. Authenticates to AWS using GitHub OIDC.
4. Builds backend and frontend Docker images.
5. Pushes images to Amazon ECR using commit-based tags and `latest`.
6. Updates Kubernetes image references in Git.
7. Pushes updated manifests to the main branch.

The workflow uses OIDC authentication rather than requiring long-lived AWS access keys in GitHub Actions.

## GitOps with Argo CD

The Argo CD Application is defined in `argocd-taskflow-app.yaml`.

It monitors the repository's `kubernetes/` directory and deploys resources into the `taskflow` namespace.

Configured synchronization behavior:

- Automated synchronization.
- Pruning of resources removed from Git.
- Self-healing when live resources drift from Git.
- Prune-last synchronization ordering.

Git is the declarative source of truth for the application resources managed by this Argo CD Application.

## Progressive Delivery with Argo Rollouts

Two isolated deployment labs demonstrate progressive delivery concepts.

### Canary Deployment

Location: `kubernetes/rollouts/canary/`

Demonstrates:

- Staged rollout progression.
- Configured rollout pauses.
- Promotion of a new version.
- Abort and rollback behavior.

The configured canary weights are demonstrated through replica-based progression. They do not represent precise percentages of incoming HTTP traffic because a dedicated traffic router is not configured.

### Blue/Green Deployment

Location: `kubernetes/rollouts/blue-green/`

Demonstrates:

- Active and preview Services.
- Previewing a new ReplicaSet.
- Manual promotion.
- Aborting a preview.
- Retaining the previously active version after an aborted rollout.

The demonstration switches Service selectors; it does not implement weighted traffic splitting.

## Security Practices

- GitHub Actions uses AWS OIDC federation.
- Application secrets are supplied through Kubernetes Secrets.
- Containers use non-root security contexts where configured.
- Privilege escalation is disabled in the rollout demonstration workloads.
- Linux capabilities are dropped in the rollout demonstration workloads.
- RuntimeDefault seccomp profiles are configured in the rollout demonstration workloads.
- Persistent EBS storage is encrypted.
- Terraform state, plans, environment files, and variable files are excluded through `.gitignore`.

Never commit real credentials, private keys, Terraform state, or populated environment files.

## Verification

### Kubernetes cluster

```bash
kubectl get nodes
kubectl get pods -n taskflow
kubectl get services -n taskflow
kubectl get ingress -n taskflow
```

### Argo CD

```bash
kubectl get applications -n argocd
```

### Argo Rollouts

```bash
kubectl get rollouts -A
```

### Application health endpoints

- `/api/v1/health`
- `/api/v1/ready`

## Project Scope and Notes

This repository currently documents and configures the AWS development environment. Staging and production environments are not represented as completed deployments.

The canary and blue/green examples are isolated Argo Rollouts labs. They demonstrate rollout control and recovery behavior, not production-grade weighted traffic management.

Terraform changes can affect billable AWS resources. Inspect plans before applying changes.

Do not destroy the EKS environment or delete the PostgreSQL PersistentVolumeClaim unless you intentionally want to remove the associated infrastructure or database data.

## Author

**Abhinav**

GitHub: https://github.com/abhinav73-cloud
