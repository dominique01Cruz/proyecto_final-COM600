import { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const PROMETHEUS_URL = import.meta.env.VITE_PROMETHEUS_URL || '/prometheus';

export default function AdminDashboard() {
  const [metricas, setMetricas] = useState(null);
  const [error, setError] = useState('');

  async function consultar(query) {
    const r = await axios.get(`${PROMETHEUS_URL}/api/v1/query`, {
      params: { query },
    });
    const resultados = r.data?.data?.result || [];
    return resultados.reduce((suma, serie) => suma + Number(serie.value?.[1] || 0), 0);
  }

  useEffect(() => {
    (async () => {
      try {
        const [creados, confirmados, peticiones] = await Promise.all([
          consultar('sum(pedidos_creados_total)'),
          consultar('sum(pedidos_confirmados_total)'),
          consultar('sum(rate(http_requests_total[1m]))'),
        ]);
        setMetricas({ creados, confirmados, peticiones });
      } catch (e) {
        setError(`No se pudo consultar Prometheus: ${e.message}`);
      }
    })();
  }, []);

  return (
    <>
      <Navbar />

      <main className="cog-section">
        <div className="cog-section-header">
          <span className="cog-mono-tag">04 · PANEL OPERACIONAL · PROMETHEUS / GRAFANA</span>
          <h1 className="cog-section-title">Telemetría y Control del Clúster</h1>
          <p className="cog-section-subtitle">
            Supervisión continua de rendimiento, contadores transaccionales de negocio y auditoría de la plataforma de microservicios.
          </p>
        </div>

        {error && (
          <div style={estilos.errorBox}>
            <p>{error}</p>
          </div>
        )}

        {/* Minimalist Metric Strip */}
        <div className="cog-metric-strip">
          <div className="cog-metric-cell">
            <span className="cog-mono-tag">KPI 01 · PEDIDOS REGISTRADOS</span>
            <div className="cog-metric-number">{metricas ? metricas.creados : '—'}</div>
            <div className="cog-metric-label">Métrica: pedidos_creados_total (ms-pedidos)</div>
          </div>

          <div className="cog-metric-cell">
            <span className="cog-mono-tag">KPI 02 · PEDIDOS CONFIRMADOS</span>
            <div className="cog-metric-number" style={{ color: 'var(--cog-emerald)' }}>
              {metricas ? metricas.confirmados : '—'}
            </div>
            <div className="cog-metric-label">Métrica: pedidos_confirmados_total</div>
          </div>

          <div className="cog-metric-cell">
            <span className="cog-mono-tag">KPI 03 · CARGA TRANSACCIONAL</span>
            <div className="cog-metric-number" style={{ color: 'var(--cog-text-primary)' }}>
              {metricas ? metricas.peticiones.toFixed(2) : '—'} req/s
            </div>
            <div className="cog-metric-label">Métrica: rate(http_requests_total[1m])</div>
          </div>
        </div>

        {/* Modular External Observability Grid */}
        <div className="cog-section-header" style={{ marginTop: '48px', marginBottom: '24px' }}>
          <span className="cog-mono-tag">SUITE DE HERRAMIENTAS ACTIVAS</span>
          <h2 style={{ fontSize: '20px', fontWeight: 800 }}>Consolas de Control de Infraestructura</h2>
        </div>

        <div style={estilos.herramientasGrid}>
          <a
            href="http://localhost:3000"
            target="_blank"
            rel="noreferrer"
            className="cog-card"
            style={estilos.herramientaCard}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="cog-mono-tag">PUERTO: 3000</span>
              <span className="cog-badge cog-badge-neutral">METRICS</span>
            </div>
            <h3 style={estilos.herramientaTitulo}>Grafana</h3>
            <p style={estilos.herramientaDesc}>
              Tablero pre-aprovisionado "RapidFood - Salud" con tasa de errores 5xx, latencias p50/p95/p99 y throughput por servicio.
            </p>
            <span className="cog-btn-secondary" style={{ width: '100%', marginTop: '16px' }}>
              Abrir Tablero (admin/admin) ↗
            </span>
          </a>

          <a
            href="http://localhost:16686"
            target="_blank"
            rel="noreferrer"
            className="cog-card"
            style={estilos.herramientaCard}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="cog-mono-tag">PUERTO: 16686</span>
              <span className="cog-badge cog-badge-neutral">TRACES</span>
            </div>
            <h3 style={estilos.herramientaTitulo}>Jaeger UI</h3>
            <p style={estilos.herramientaDesc}>
              Trazabilidad distribuida con OpenTelemetry. Registro de spans de 3 saltos atravesando Gateway, gRPC, PostgreSQL y RabbitMQ.
            </p>
            <span className="cog-btn-secondary" style={{ width: '100%', marginTop: '16px' }}>
              Inspeccionar Trazas ↗
            </span>
          </a>

          <a
            href="http://localhost:9090"
            target="_blank"
            rel="noreferrer"
            className="cog-card"
            style={estilos.herramientaCard}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="cog-mono-tag">PUERTO: 9090</span>
              <span className="cog-badge cog-badge-neutral">PROMETHEUS</span>
            </div>
            <h3 style={estilos.herramientaTitulo}>Prometheus</h3>
            <p style={estilos.herramientaDesc}>
              Recolección periódica de métricas (/metrics y /actuator/prometheus), alertas de SLO (&lt; 99% en 2s) y tasa de 5xx.
            </p>
            <span className="cog-btn-secondary" style={{ width: '100%', marginTop: '16px' }}>
              Explorador PromQL ↗
            </span>
          </a>

          <a
            href="http://localhost:15672"
            target="_blank"
            rel="noreferrer"
            className="cog-card"
            style={estilos.herramientaCard}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="cog-mono-tag">PUERTO: 15672</span>
              <span className="cog-badge cog-badge-neutral">BROKER</span>
            </div>
            <h3 style={estilos.herramientaTitulo}>RabbitMQ Management</h3>
            <p style={estilos.herramientaDesc}>
              Inspección de colas de eventos (pedido.creado, pago.aprobado), intercambio rapidfood.events y Dead Letter Queue (DLQ).
            </p>
            <span className="cog-btn-secondary" style={{ width: '100%', marginTop: '16px' }}>
              Panel de Mensajería ↗
            </span>
          </a>
        </div>
      </main>
    </>
  );
}

const estilos = {
  herramientasGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '20px',
  },
  herramientaCard: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '24px',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'all 0.15s ease',
  },
  herramientaTitulo: {
    fontSize: '18px',
    fontWeight: '800',
    color: 'var(--cog-text-primary)',
    margin: '12px 0 6px',
  },
  herramientaDesc: {
    fontSize: '13px',
    color: 'var(--cog-text-muted)',
    lineHeight: '1.6',
  },
  errorBox: {
    background: 'var(--cog-rose-subtle)',
    color: 'var(--cog-rose)',
    padding: '14px 18px',
    borderRadius: 'var(--cog-radius-md)',
    border: '1px solid rgba(225, 29, 72, 0.2)',
    marginBottom: '24px',
    fontSize: '14px',
  },
};
