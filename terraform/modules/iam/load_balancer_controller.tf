locals {
  alb_controller_policy = jsondecode(
    file("${path.module}/aws_load_balancer_controller_iam_policy.json")
  )
}

resource "aws_iam_role" "load_balancer_controller" {
  name = "${var.cluster_name}-aws-load-balancer-controller"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Principal = {
        Federated = aws_iam_openid_connect_provider.eks.arn
      }
      Action = "sts:AssumeRoleWithWebIdentity"
      Condition = {
        StringEquals = {
          "${replace(var.oidc_issuer_url, "https://", "")}:aud" = "sts.amazonaws.com"
          "${replace(var.oidc_issuer_url, "https://", "")}:sub" = "system:serviceaccount:kube-system:aws-load-balancer-controller"
        }
      }
    }]
  })

  tags = var.tags
}

resource "aws_iam_policy" "load_balancer_controller_part1" {
  name = "${var.cluster_name}-alb-controller-policy-1"

  policy = jsonencode({
    Version   = local.alb_controller_policy.Version
    Statement = slice(local.alb_controller_policy.Statement, 0, 8)
  })

  tags = var.tags
}

resource "aws_iam_policy" "load_balancer_controller_part2" {
  name = "${var.cluster_name}-alb-controller-policy-2"

  policy = jsonencode({
    Version   = local.alb_controller_policy.Version
    Statement = slice(local.alb_controller_policy.Statement, 8, 16)
  })

  tags = var.tags
}

resource "aws_iam_role_policy_attachment" "load_balancer_controller_part1" {
  role       = aws_iam_role.load_balancer_controller.name
  policy_arn = aws_iam_policy.load_balancer_controller_part1.arn
}

resource "aws_iam_role_policy_attachment" "load_balancer_controller_part2" {
  role       = aws_iam_role.load_balancer_controller.name
  policy_arn = aws_iam_policy.load_balancer_controller_part2.arn
}
