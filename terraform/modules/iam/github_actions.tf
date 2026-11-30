# GitHub Actions OIDC identity provider.
resource "aws_iam_openid_connect_provider" "github_actions" {
  url = "https://token.actions.githubusercontent.com"

  client_id_list = [
    "sts.amazonaws.com"
  ]

  tags = var.tags
}

# Dedicated role assumed by the TaskFlow GitHub Actions workflow.
resource "aws_iam_role" "github_actions" {
  name        = "${var.cluster_name}-github-actions-role"
  description = "GitHub Actions role for building and pushing TaskFlow images to ECR"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "AllowTaskFlowGitHubActions"
        Effect = "Allow"

        Principal = {
          Federated = aws_iam_openid_connect_provider.github_actions.arn
        }

        Action = "sts:AssumeRoleWithWebIdentity"

        Condition = {
          StringEquals = {
            "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
            "token.actions.githubusercontent.com:sub" = "repo:${var.github_repository}:ref:refs/heads/main"
          }
        }
      }
    ]
  })

  tags = var.tags
}

# Allow image pushes only to the two TaskFlow ECR repositories.
resource "aws_iam_role_policy" "github_actions_ecr" {
  name = "${var.cluster_name}-github-actions-ecr-policy"
  role = aws_iam_role.github_actions.id

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [
      {
        Sid    = "AllowECRAuthentication"
        Effect = "Allow"

        Action = [
          "ecr:GetAuthorizationToken"
        ]

        Resource = "*"
      },
      {
        Sid    = "AllowTaskFlowImagePush"
        Effect = "Allow"

        Action = [
          "ecr:BatchCheckLayerAvailability",
          "ecr:BatchGetImage",
          "ecr:CompleteLayerUpload",
          "ecr:InitiateLayerUpload",
          "ecr:PutImage",
          "ecr:UploadLayerPart"
        ]

        Resource = [
          "arn:aws:ecr:ap-south-1:570035913949:repository/taskflow-backend",
          "arn:aws:ecr:ap-south-1:570035913949:repository/taskflow-frontend"
        ]
      }
    ]
  })
}
