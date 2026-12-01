# Argo Rollouts Blue/Green Deployment Lab

## Objective
Demonstrate blue/green deployments using Argo Rollouts in an isolated Kubernetes namespace.

## Architecture
- Namespace: bluegreen-lab
- Rollout: bluegreen-demo
- Active Service: bluegreen-active
- Preview Service: bluegreen-preview
- Replicas: 2
- Strategy: Blue/Green
- Automatic promotion: Disabled

## Deployment
Install Argo Rollouts and its kubectl plugin first.

    kubectl apply -f bluegreen-demo.yaml
    kubectl argo rollouts status bluegreen-demo -n bluegreen-lab

## Demonstrated workflow
1. Deploy blue-v1 as the stable version.
2. Deploy green-v2 as the preview version.
3. Validate green-v2 through the preview service.
4. Manually promote green-v2.
5. Verify the active service returns green-v2.
6. Deploy green-v3 as a preview candidate.
7. Abort green-v3 before promotion.
8. Verify active traffic continues reaching green-v2.
9. Restore and verify the healthy green-v2 revision.

## Useful commands

    kubectl argo rollouts get rollout bluegreen-demo -n bluegreen-lab
    kubectl get pods,services -n bluegreen-lab
    kubectl argo rollouts promote bluegreen-demo -n bluegreen-lab
    kubectl argo rollouts abort bluegreen-demo -n bluegreen-lab

## Security controls
- Non-root container user (UID/GID 10001)
- RuntimeDefault seccomp profile
- Read-only root filesystem
- Privilege escalation disabled
- All Linux capabilities dropped
- Service account token automount disabled

## Traffic-routing limitation
This lab demonstrates service-selector switching through Argo Rollouts Blue/Green strategy. It does not configure weighted traffic routing through an Ingress controller or AWS Application Load Balancer.

## Isolation
All demonstration resources are deployed in the bluegreen-lab namespace, separate from production TaskFlow in the taskflow namespace.
