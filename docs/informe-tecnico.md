# Informe tecnico - RapidFood (plantilla final)

Proyecto final COM-600 Microservicios. Completar las secciones marcadas con
"(completar)" con las capturas y resultados de la demostracion.

## 1. Introduccion

RapidFood es un sistema de pedidos de comida rapida construido con 5
microservicios de negocio, un gateway GraphQL (BFF) y una SPA React. El objetivo
es demostrar los requisitos minimos del curso: BD por servicio, 2 lenguajes,
alta concurrencia, REST+OpenAPI+gRPC, mensajeria con RabbitMQ y DLQ, idempotencia,
observabilidad, seguridad, CI/CD, Kubernetes y pruebas de carga.

## 2. Objetivos

- Implementar el flujo pedido -> pago -> confirmacion -> notificacion.
- Cumplir los 25 requisitos del docente sin exceder el alcance.

## 3. Arquitectura

- Ver `docs/arquitectura.md` (dominio, contextos, esquemas, saga).
- Ver `docs/c4-contexto.mmd` y `docs/c4-contenedores.mmd` (C4 en Mermaid).
- Decisiones: `docs/adr/` (REST vs gRPC, GraphQL BFF, RabbitMQ vs Kafka,
  eliminacion de ms-repartidores).

## 4. Desarrollo

### 4.1 Microservicios y responsabilidades

(completar: tabla resumen, capturas de Swagger de cada servicio)

### 4.2 Comunicacion

- REST versionado `/v1` con OpenAPI 3.0.3 y Swagger UI en `/docs`.
- gRPC ms-pedidos -> ms-clientes/ms-restaurantes (deadline 500ms).
- RabbitMQ topic + DLQ + idempotencia.

(completar: capturas de RabbitMQ management mostrando colas, consumidores y DLQ)

### 4.3 Alta concurrencia

ms-pedidos (Java 21 + Spring Boot): pool Hikari, indices, circuit breaker,
HPA 2-10 replicas en Kubernetes.

(completar: captura de HPA y latencias)

### 4.4 Observabilidad

Prometheus + Grafana + Jaeger + ELK.

(completar: captura del tablero Grafana, traza de 3 saltos en Jaeger, alerta
disparada)

### 4.5 Seguridad

JWT RS256, bcrypt 12, matriz de roles, modelo de amenazas OWASP.

(completar: capturas 401 sin token, 403 rol insuficiente, 200 rol correcto)

## 5. Pruebas

- Tests unitarios: ms-clientes (5), ms-restaurantes (8), ms-pedidos (6),
  ms-pagos (5), ms-notificaciones (5), gateway (5).
- Tests de integracion con Testcontainers (PostgreSQL, MongoDB, Redis).
- Prueba de contrato/OpenAPI.
- Carga JMeter: 5.000 usuarios sobre POST /pedidos (ver
  `tests/jmeter/analisis-antes-despues.md`).

(completar: tabla de cobertura y resultados JMeter)

## 6. CI/CD y despliegue

- GitHub Actions por servicio: lint, tests, coverage, docker build, Trivy (bloquea
  CRITICAL), SBOM CycloneDX, push a GHCR con tag SHA.
- Helm con values-dev/values-prod + HPA; Argo CD con selfHeal/prune.

(completar: captura de pipeline rojo -> verde, Argo CD Synced, kubectl get pods)

## 7. Conclusiones

(completar: cumplimiento de requisitos, lecciones aprendidas, trabajo futuro)

## Anexos

- Checklist de verificacion del README.
- Capturas de evidencia.
