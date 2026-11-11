const CircuitBreaker = require('opossum');

const opciones = {
  timeout: 500,
  errorThresholdPercentage: 50,
  resetTimeout: 10000,
  rollingCountTimeout: 10000,
  rollingCountBuckets: 10,
};

const breaker = new CircuitBreaker(async (tarea) => tarea(), opciones);

breaker.on('open', () => {
  process.stdout.write(JSON.stringify({ msg: 'circuito de pagos ABIERTO' }) + '\n');
});
breaker.on('halfOpen', () => {
  process.stdout.write(JSON.stringify({ msg: 'circuito de pagos en MEDIO-ABIERTO' }) + '\n');
});
breaker.on('close', () => {
  process.stdout.write(JSON.stringify({ msg: 'circuito de pagos CERRADO' }) + '\n');
});

function ejecutarConResiliencia(tarea) {
  return breaker.fire(tarea);
}

module.exports = { ejecutarConResiliencia, breaker };
