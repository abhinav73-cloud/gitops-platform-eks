# Argo Rollouts Canary Deployment Lab

## Objective
Demonstrate progressive delivery, manual promotion, and rollback using Argo Rollouts in an isolated Kubernetes namespace.

## Architecture
- Namespace: canary-lab
- Rollout: canary-demo
- Service: canary-demo
- Initial replicas: 5
- Strategy: Canary
- Progression: 20% -> 50% -> 100%
- maxSurge: 1
- maxUnavailable: 0

## Demonstrated workflow
1. Deploy stable-v1 as the initial stable version.
2. Introduce canary-v2 as the candidate release.
3. Progress through the configured 20%, 50%, and 100% steps.
4. Promote canary-v2 as the stable revision.
5. Introduce canary-v3 as a subsequent candidate.
6. Pause and abort the canary-v3 rollout.
7. Verify that canary-v2 remains the stable version.
8. Scale the isolated lab to zero replicas after testing to conserve cluster capacity.

## Useful commands

    kubectl argo rollouts get rollout canary-demo -n canary-lab
    kubectl argo rollouts status canary-demo -n canary-lab
    kubectl argo rollouts promote canary-demo -n canary-lab
    kubectl argo rollouts abort canary-demo -n canary-lab
    kubectl get pods,services,replicasets -n canary-lab

## Security controls
- Non-root container user (UID/GID 10001)
- RuntimeDefault seccomp profile
- Read-only root filesystem
- Privilege escalation disabled
- All Linux capabilities dropped
- Service account token automount disabled
- CPU and memory requests and limits configured

## Traffic-routing limitation
The configured setWeight steps demonstrate replica-based canary progression. This lab does not configure a traffic router for true percentage-based request splitting. Actual request percentages therefore are not guaranteed.

## Isolation and capacity
All resources are contained in the canary-lab namespace, separate from production TaskFlow. The lab was scaled to zero replicas after testing to conserve the limited pod capacity of the EKS node group.

## Reproduction warning
Applying the baseline manifest creates the initial stable-v1 deployment with five replicas. Do not apply it to the live cluster unless sufficient pod capacity is available and you intentionally want to restart the demonstration.
