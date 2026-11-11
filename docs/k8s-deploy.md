# Despliegue en Kubernetes (kind + Helm + Argo CD)

## 1. Crear el cluster kind (1 control-plane + 2 workers)

```bash
kind create cluster --config infra/kind/cluster-config.yaml
kubectl get nodes
```

## 2. Instalar ingress-nginx

```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/kind/deploy.yaml
kubectl wait --namespace ingress-nginx \
  --for=condition=ready pod \
  --selector=app.kubernetes.io/component=controller \
  --timeout=120s
```

## 3. Instalar Argo CD

```bash
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
kubectl -n argocd wait --for=condition=ready pod -l app.kubernetes.io/name=argocd-server --timeout=300s
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d
kubectl port-forward svc/argocd-server -n argocd 8080:443
```

## 4. Preparar secretos y claves JWT

```bash
# namespace
kubectl create namespace rapidfood

# claves JWT (par RSA 2048)
bash security/generate-keys.sh
kubectl -n rapidfood create secret generic rapidfood-jwt-keys \
  --from-file=private.pem=security/keys/private.pem \
  --from-file=public.pem=security/keys/public.pem

# secreto de aplicacion (dev). En produccion usar Sealed Secrets/SOPS.
kubectl -n rapidfood create secret generic rapidfood-secret \
  --from-literal=SPRING_DATASOURCE_USERNAME=rapidfood \
  --from-literal=SPRING_DATASOURCE_PASSWORD=rapidfood_dev_pwd \
  --from-literal=SPRING_RABBITMQ_USERNAME=rapidfood \
  --from-literal=SPRING_RABBITMQ_PASSWORD=rapidfood_dev_pwd \
  --from-literal=POSTGRES_PASSWORD=rapidfood_dev_pwd \
  --from-literal=MONGO_PASSWORD=rapidfood_dev_pwd \
  --from-literal=REDIS_PASSWORD=rapidfood_dev_pwd
```

Nota: las bases de datos y el broker deben existir en el cluster (por ejemplo con
sus propios charts o como pods auxiliares). El chart RapidFood despliega los 5
microservicios + gateway + frontend y espera `postgres`, `mongo`, `redis`,
`rabbitmq` y `jaeger` resolubles en el namespace.

## 5. Aplicar la Application de Argo CD

```bash
kubectl apply -f infra/argocd/rapidfood-application.yaml
kubectl -n argocd get applications
```

Argo CD sincroniza `infra/helm/rapidfood` con `values.yaml` + `values-dev.yaml`
(`selfHeal: true`, `prune: true`).

## 6. Verificar

```bash
kubectl -n rapidfood get pods
# esperado: READY 1/1 en cada pod

kubectl -n rapidfood get hpa   # solo con values-prod (HPA de ms-pedidos)
```

## 7. Probar la app

```bash
# mapear rapidfood.local al IP del control-plane
# Linux/Mac: /etc/hosts -> <IP> rapidfood.local
curl -k https://rapidfood.local/health
curl -k https://rapidfood.local/graphql -H "Content-Type: application/json" -d '{"query":"{ restaurantes(limite:1){ total } }"}'
```

## Produccion

Cambiar `values-dev.yaml` por `values-prod.yaml` en la Application
(3 replicas, recursos mayores y HPA 2-10 con CPU 50% para ms-pedidos).
