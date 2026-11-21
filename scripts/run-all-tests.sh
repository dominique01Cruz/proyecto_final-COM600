#!/usr/bin/env bash
# ==============================================================================
# RapidFood - Ejecución unificada de la suite de pruebas (COM-600 Microservicios)
# Requisito 2.7: "toda la suite corre con un solo comando"
# ==============================================================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}====================================================${NC}"
echo -e "${BLUE}   RapidFood: Ejecutando Suite de Pruebas Unificada ${NC}"
echo -e "${BLUE}====================================================${NC}"

BASE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

run_service_tests() {
  local dir=$1
  local name=$2
  echo -e "\n${BLUE}--> [${name}] Ejecutando pruebas unitarias con cobertura...${NC}"
  cd "${BASE_DIR}/${dir}"
  if [ -f "package.json" ]; then
    npm test -- --coverage --silent
  elif [ -f "pom.xml" ]; then
    mvn test
  fi
  echo -e "${GREEN}✓ [${name}] Pruebas superadas con éxito.${NC}"
}

echo -e "\n1. Verificando Microservicios Node.js & Gateway..."
run_service_tests "services/ms-clientes" "ms-clientes"
run_service_tests "services/ms-pagos" "ms-pagos"
run_service_tests "services/ms-notificaciones" "ms-notificaciones"
run_service_tests "gateway" "gateway-graphql"

echo -e "\n2. Verificando Microservicio NestJS & TypeScript..."
run_service_tests "services/ms-restaurantes" "ms-restaurantes"

echo -e "\n3. Verificando Microservicio Java Spring Boot (Maven)..."
run_service_tests "services/ms-pedidos" "ms-pedidos"

echo -e "\n${GREEN}====================================================${NC}"
echo -e "${GREEN}   ¡TODA LA SUITE DE PRUEBAS COMPLETADA EN VERDE!   ${NC}"
echo -e "${GREEN}====================================================${NC}"

