# Prueba de carga JMeter - POST /pedidos

Prueba: **5.000 usuarios concurrentes** sobre `POST /api/pedidos/v1/pedidos`
(ramp-up 60s, 10 iteraciones por usuario = 50.000 peticiones), a traves de NGINX.

## Preparacion

1. Levantar el sistema: `docker compose up -d --build`
2. Obtener un access token (usuario cliente demo):

```bash
TOKEN=$(curl -s -X POST http://localhost/api/clientes/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"cliente@rapidfood.com","password":"RapidFood123!"}' | jq -r .accessToken)
echo $TOKEN
```

3. Obtener un `_id` real de restaurante:

```bash
curl -s "http://localhost/api/restaurantes/v1/restaurantes?pagina=1&limite=1" | jq -r '.resultados[0]._id'
```

4. Editar `rapidfood-pedidos.jmx` y reemplazar las variables `TOKEN` y
   `RESTAURANTE_ID` en el Test Plan.

## Ejecucion (modo no grafico)

```bash
jmeter -n -t rapidfood-pedidos.jmx -l resultados.csv -e -o reporte/
```

- `-n` no grafico
- `-l resultados.csv` archivo de resultados
- `-e -o reporte/` genera reporte HTML en `reporte/`

Abrir `reporte/index.html`.

## Interfaz grafica (solo para editar la prueba)

```bash
jmeter -t rapidfood-pedidos.jmx
```

## Notas

- Ajustar el heap de JMeter para 5.000 hilos: `HEAP="-Xms2g -Xmx4g" jmeter -n ...`
  (o editar `jmeter.bat`/`jmeter` con `-Xmx4g`).
- En una sola maquina, 5.000 hilos consumen CPU y RAM considerables; usar 2+
  generadores o aumentar el heap si hay errores de memoria del generador.
- El servicio ms-pedidos es el objetivo de alta concurrencia: revisar en Grafana
  la latencia p95/p99 y el escalado del HPA en Kubernetes.
