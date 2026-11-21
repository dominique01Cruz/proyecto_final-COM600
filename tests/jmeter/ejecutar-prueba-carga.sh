#!/usr/bin/env bash
# ==============================================================================
# RapidFood - Ejecución Automatizada de Prueba de Carga y Saturación con Apache JMeter
# Requisito 2.12 (Alta concurrencia y saturación de usuarios)
# ==============================================================================

set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

THREADS=${1:-500}
RAMPUP=${2:-10}
LOOPS=${3:-5}
TIPO=${4:-"navegacion"} # "navegacion" o "pedidos"

echo "=========================================================="
echo " RapidFood: Prueba de Saturación y Concurrencia (JMeter)"
echo " Modo: $TIPO | Hilos concurrentes: $THREADS | Ramp-up: ${RAMPUP}s | Loops: $LOOPS"
echo "=========================================================="

rm -rf reporte/ resultados.csv
mkdir -p reporte

if [ "$TIPO" = "pedidos" ]; then
  echo "1. Obteniendo credenciales JWT de cliente..."
  TOKEN=$(curl -s -X POST http://localhost:5173/api/clientes/v1/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"cliente@rapidfood.com","password":"RapidFood123!"}' | jq -r .accessToken)

  if [ -z "$TOKEN" ] || [ "$TOKEN" = "null" ]; then
    echo "ERROR: No se pudo obtener el token JWT de login."
    exit 1
  fi

  echo "2. Obteniendo restaurante y plato disponible..."
  REST_INFO=$(curl -s "http://localhost:5173/api/restaurantes/v1/restaurantes?pagina=1&limite=1")
  REST_ID=$(echo "$REST_INFO" | jq -r '.resultados[0]._id // .resultados[0].id')
  PRODUCTO=$(echo "$REST_INFO" | jq -r '.resultados[0].menu[0].nombre')
  PRECIO=$(echo "$REST_INFO" | jq -r '.resultados[0].menu[0].precio')

  echo "   -> Restaurante ID: $REST_ID"
  echo "   -> Plato: $PRODUCTO (Bs $PRECIO)"
  echo "3. Ejecutando JMeter (POST /api/pedidos/v1/pedidos)..."

  jmeter -n -t rapidfood-pedidos.jmx \
    -JTOKEN="$TOKEN" \
    -JRESTAURANTE_ID="$REST_ID" \
    -JPRODUCTO="$PRODUCTO" \
    -JPRECIO="$PRECIO" \
    -JTHREADS="$THREADS" \
    -JRAMPUP="$RAMPUP" \
    -JLOOPS="$LOOPS" \
    -l resultados.csv \
    -e -o reporte/

else
  echo "1. Ejecutando prueba de navegación y catálogo web (GET / + GET /restaurantes + POST /graphql)..."

  jmeter -n -t rapidfood-navegacion.jmx \
    -JTHREADS="$THREADS" \
    -JRAMPUP="$RAMPUP" \
    -JLOOPS="$LOOPS" \
    -l resultados.csv \
    -e -o reporte/

fi

echo ""
echo "=========================================================="
echo " ¡Prueba de carga finalizada con éxito!"
echo " Reporte HTML generado en: $DIR/reporte/index.html"
echo " Archivo de traza CSV:     $DIR/resultados.csv"
echo "=========================================================="
