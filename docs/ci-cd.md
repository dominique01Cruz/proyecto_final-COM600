# CI/CD - Estrategia de branching

## Ramas

- `main`: protegida, siempre desplegable (Argo CD observa esta rama).
- `feature/<servicio>-<descripcion>`: una por cambio.
- `fix/<descripcion>`: correcciones.

## Flujo

1. Crear rama desde `main`: `git checkout -b feature/ms-pagos-idempotencia`
2. Desarrollar + tests locales (`npm test` / `mvn verify`)
3. Push y abrir Pull Request a `main`
4. GitHub Actions ejecuta el workflow del servicio afectado:
   checkout -> install -> lint -> test -> coverage -> docker build ->
   Trivy (CRITICAL) -> SBOM CycloneDX -> push a GHCR (solo en `main`)
5. Revisar, mergear con check verde
6. En `main`: push de imagen con tag `${{ github.sha }}` + `latest`
7. Argo CD detecta el cambio de imagen (o nuevo commit) y sincroniza el cluster
   (`selfHeal: true`, `prune: true`)

## Imagenes

- Registro: `ghcr.io/<owner>/rapidfood/<servicio>`
- Tags: `sha-<commit>` (inmutable) y `latest` (solo en main)

## Demostracion pipeline rojo -> verde

1. PR con un test que falla -> job `ci` en rojo, merge bloqueado.
2. Corregir el test -> push -> job `ci` en verde -> merge permitido.

## Secrets necesarios

- `GITHUB_TOKEN` (provisto por GitHub) para push a GHCR.
- Para despliegue: kubeconfig del cluster kind como secret si se automatiza el
  despliegue (Argo CD lo hace desde el cluster, no desde Actions).
