# ADR-004: Eliminacion del microservicio de repartidores (Go)

## Estado
Aceptado

## Contexto
El diseno inicial contemplaba un `ms-repartidores` en Go con PostgreSQL para
asignar repartidores a pedidos entregados. El docente exige como minimo 5
microservicios de negocio con BD por servicio, 2 lenguajes (Node.js + Java) y
1 servicio de alta concurrencia; no exige un sexto servicio ni Go.

## Decision
**No incluir** `ms-repartidores` ni Go en el proyecto final.

## Justificacion
1. **Requisito de lenguajes ya cubierto**: Node.js (ms-clientes, ms-restaurantes,
   ms-pagos, ms-notificaciones, gateway) + Java (ms-pedidos) cumplen ">=2 lenguajes".
2. **Requisito de servicios cubierto**: 5 microservicios de negocio (clientes,
   restaurantes, pedidos, pagos, notificaciones), cada uno con su BD.
3. **Alcance acotado**: agregar un sexto servicio y un tercer lenguaje aumenta
   superficie de pruebas (tests unitarios/integracion/contrato, CI, Helm, JMeter)
   sin sumar puntos que el docente no exige ("cumplir sin exceder").
4. **Dominio suficiente**: la entrega cubre el flujo completo pedido -> pago ->
   confirmacion -> notificacion; la asignacion de repartidores es una extension
   futura.
5. **Consistencia del stack**: todo el equipo domina Node/Java; introducir Go
   agrega riesgo de compilacion y CI (imagen, linters) en la recta final.

## Consecuencias
- Menos servicios que mantener y desplegar (menos RAM en cluster kind, menos
  pipelines, chart Helm mas simple).
- Si en una version futura se agrega repartidores, el ADR se marcaria como
  "sustituido" y se documentaria el nuevo contexto.
