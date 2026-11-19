import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import Navbar from '../components/Navbar';

export default function Home() {
  const { user } = useAuth();

  return (
    <>
      <Navbar />

      <main style={{ background: '#f5f5f7', minHeight: '100vh', paddingBottom: '60px' }}>
        {/* =================================================================
            APPLE KEYNOTE HERO SECTION
            ================================================================= */}
        <section className="apple-hero-section">
          <div style={{ maxWidth: '980px', margin: '0 auto' }}>
            <div className="apple-hero-eyebrow">
              <span className="cog-status-dot" />
              <span>RAPIDFOOD PRO · ARQUITECTURA DISTRIBUIDA</span>
            </div>

            <h1 className="apple-hero-title">
              Orquestar. Despachar. Supervisar.
            </h1>

            <p className="apple-hero-subtitle">
              Plataforma transaccional de alta disponibilidad. Coordinación síncrona en baja latencia vía gRPC, orquestación asíncrona desacoplada mediante RabbitMQ y observabilidad unificada con OpenTelemetry.
            </p>

            <div className="apple-hero-ctas">
              {user ? (
                <Link
                  to={user.rol === 'admin' ? '/admin' : user.rol === 'restaurante' ? '/restaurante' : '/cliente'}
                  className="apple-btn-pill-primary"
                >
                  Continuar como {user.nombre} ({user.rol}) ›
                </Link>
              ) : (
                <>
                  <Link to="/login" className="apple-btn-pill-primary">
                    Acceder a la Plataforma ›
                  </Link>
                  <a
                    href="http://localhost/graphql"
                    target="_blank"
                    rel="noreferrer"
                    className="apple-btn-pill-secondary"
                  >
                    Consultar Gateway GraphQL ↗
                  </a>
                </>
              )}
            </div>

            <div style={{ marginTop: '24px' }}>
              <Link to="/cliente" className="apple-link">
                Explorar catálogo de restaurantes en vivo ›
              </Link>
            </div>
          </div>
        </section>

        {/* =================================================================
            APPLE BENTO GRID (The Showcase Mosaic)
            ================================================================= */}
        <section style={{ maxWidth: '1200px', margin: '40px auto 60px', padding: '0 24px' }}>
          <div style={{ marginBottom: '24px', textAlign: 'left' }}>
            <span className="cog-mono-tag">CAPACIDADES TÉCNICAS · BENTO SHOWCASE</span>
            <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#1d1d1f', letterSpacing: '-0.03em', marginTop: '4px' }}>
              Ingeniería de Microservicios sin Compromisos.
            </h2>
          </div>

          <div className="apple-bento-grid">
            {/* Bento Card 1: Space Black / Titanium - gRPC High Performance */}
            <div className="apple-bento-card apple-card-dark apple-bento-span-7">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span className="cog-mono-tag" style={{ color: '#a1a1aa' }}>01 // GRPC & PROTOBUF V3</span>
                  <span className="cog-badge" style={{ background: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.2)', color: '#ffffff' }}>
                    HTTP/2 MULTIPLEX
                  </span>
                </div>

                <h3 style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.15, marginBottom: '10px' }}>
                  Rendimiento en Sub-milisegundos.
                </h3>
                <p style={{ color: '#a1a1aa', fontSize: '15px', lineHeight: 1.5, maxWidth: '520px' }}>
                  Llamadas síncronas entre el Gateway BFF y los microservicios de Clientes y Restaurantes. Contratos binarios estrictos con deadlines de 500 ms y Circuit Breakers integrados para prevenir fallos en cascada.
                </p>
              </div>

              {/* Technical Code / Protocol Block */}
              <div style={{
                background: 'rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                padding: '16px 20px',
                margin: '24px 0 16px',
                fontFamily: 'var(--cog-font-sans)',
                fontSize: '12.5px',
                lineHeight: 1.6,
                color: '#e4e4e7',
              }}>
                <div style={{ color: '#a1a1aa', marginBottom: '4px' }}>// Contrato Inter-servicios · Protocol Buffers v3</div>
                <div><span style={{ color: '#38bdf8' }}>rpc</span> ValidarCliente (ClienteRequest) <span style={{ color: '#38bdf8' }}>returns</span> (ClienteResponse);</div>
                <div style={{ color: '#38bdf8', marginTop: '6px' }}>● Status: DEADLINE_EXCEEDED_SAFE [Circuit: CLOSED · Latency: 3.4ms]</div>
              </div>

              <div>
                <a href="http://localhost/api/clientes/docs" target="_blank" rel="noreferrer" className="apple-link" style={{ color: '#38bdf8' }}>
                  Inspeccionar documentación gRPC / Swagger ›
                </a>
              </div>
            </div>

            {/* Bento Card 2: Deep Plum / Garnet - RabbitMQ Sagas (like Apple holiday gift tile) */}
            <div className="apple-bento-card apple-card-plum apple-bento-span-5">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span className="cog-mono-tag" style={{ color: '#fbcfe8' }}>02 // SAGAS DE EVENTOS</span>
                  <span className="cog-badge" style={{ background: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.3)', color: '#ffffff' }}>
                    RABBITMQ 3.13
                  </span>
                </div>

                <h3 style={{ fontSize: '26px', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.15, marginBottom: '10px' }}>
                  Cero Inconsistencias.
                </h3>
                <p style={{ color: '#fbcfe8', fontSize: '14.5px', lineHeight: 1.5 }}>
                  Orquestación transaccional desacoplada sobre Topic Exchanges. Consumidores idempotentes, confirmación manual de recepción (ACK) y enrutamiento a Dead Letter Queues (DLQ).
                </p>
              </div>

              {/* Event Pipeline visual */}
              <div style={{
                background: 'rgba(0, 0, 0, 0.25)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '12px',
                padding: '16px',
                margin: '20px 0',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontFamily: 'var(--cog-font-sans)',
                fontSize: '12px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#38bdf8', fontWeight: 700 }}>✓</span>
                  <span>pedido.creado ──▶ ms-pagos</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#38bdf8', fontWeight: 700 }}>✓</span>
                  <span>pago.aprobado ──▶ ms-pedidos</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#38bdf8', fontWeight: 700 }}>✓</span>
                  <span>pedido.confirmado ──▶ ms-notificaciones</span>
                </div>
              </div>

              <div>
                <a href="http://localhost:15672" target="_blank" rel="noreferrer" className="apple-link" style={{ color: '#ffffff' }}>
                  Consola RabbitMQ (guest/guest) ↗
                </a>
              </div>
            </div>

            {/* Bento Card 3: Titanium Silver - MongoDB NoSQL & Redis */}
            <div className="apple-bento-card apple-card-silver apple-bento-span-5">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span className="cog-mono-tag">03 // CATÁLOGO NoSQL & CACHÉ</span>
                  <span className="cog-badge cog-badge-neutral">MONGODB 7</span>
                </div>

                <div style={{ fontSize: '52px', fontWeight: 900, fontFamily: 'var(--cog-font-sans)', color: '#1d1d1f', letterSpacing: '-0.04em', lineHeight: 1 }}>
                  10,000
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.02em', margin: '8px 0 6px', color: '#1d1d1f' }}>
                  Restaurantes Sembrados.
                </h3>
                <p style={{ color: '#6e6e73', fontSize: '14px', lineHeight: 1.5 }}>
                  Búsqueda por ciudad y cocina optimizada mediante índices compuestos en MongoDB 7 y capa de caché en Redis LRU con límite estricto de memoria.
                </p>
              </div>

              <div style={{ marginTop: '24px' }}>
                <Link to="/cliente" className="apple-link">
                  Consultar catálogo federado ›
                </Link>
              </div>
            </div>

            {/* Bento Card 4: Crisp White - Observability & Jaeger */}
            <div className="apple-bento-card apple-card-white apple-bento-span-7">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span className="cog-mono-tag">04 // TELEMETRÍA OPENTELEMETRY</span>
                  <span className="cog-badge cog-badge-neutral">W3C TRACE CONTEXT</span>
                </div>

                <h3 style={{ fontSize: '26px', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.2, marginBottom: '8px', color: '#1d1d1f' }}>
                  Trazabilidad Extremo a Extremo.
                </h3>
                <p style={{ color: '#6e6e73', fontSize: '14.5px', lineHeight: 1.5, maxWidth: '520px' }}>
                  Propagación de contexto distribuido en 3 saltos continuos (Gateway → RabbitMQ → PostgreSQL). Métricas de tasa 5xx, throughput y percentiles en Prometheus y Grafana.
                </p>
              </div>

              {/* 3 Metric Pills */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', margin: '20px 0' }}>
                <div style={{ background: '#f5f5f7', border: '1px solid var(--cog-border)', borderRadius: '12px', padding: '12px 18px', flex: 1, minWidth: '120px' }}>
                  <div style={{ fontSize: '11px', fontFamily: 'var(--cog-font-sans)', color: 'var(--cog-text-muted)' }}>TRAZA W3C</div>
                  <div style={{ fontSize: '20px', fontWeight: 800, color: '#1d1d1f', marginTop: '2px' }}>3 Saltos</div>
                </div>

                <div style={{ background: '#f5f5f7', border: '1px solid var(--cog-border)', borderRadius: '12px', padding: '12px 18px', flex: 1, minWidth: '120px' }}>
                  <div style={{ fontSize: '11px', fontFamily: 'var(--cog-font-sans)', color: 'var(--cog-text-muted)' }}>OBJETIVO SLO</div>
                  <div style={{ fontSize: '20px', fontWeight: 800, color: '#0071e3', marginTop: '2px' }}>99.0%</div>
                </div>

                <div style={{ background: '#f5f5f7', border: '1px solid var(--cog-border)', borderRadius: '12px', padding: '12px 18px', flex: 1, minWidth: '120px' }}>
                  <div style={{ fontSize: '11px', fontFamily: 'var(--cog-font-sans)', color: 'var(--cog-text-muted)' }}>LATENCIA P99</div>
                  <div style={{ fontSize: '20px', fontWeight: 800, color: '#1d1d1f', marginTop: '2px' }}>&lt; 120ms</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <a href="http://localhost:16686" target="_blank" rel="noreferrer" className="apple-link">
                  Abrir Jaeger UI (16686) ↗
                </a>
                <a href="http://localhost:3000" target="_blank" rel="noreferrer" className="apple-link">
                  Tablero Grafana (3000) ↗
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            APPLE ROLE PRODUCT SHOWCASE (Family Cards: Cliente, Restaurante, Admin)
            ================================================================= */}
        <section style={{ maxWidth: '1200px', margin: '0 auto 80px', padding: '0 24px' }}>
          <div style={{ marginBottom: '28px', textAlign: 'left' }}>
            <span className="cog-mono-tag">ACCESO POR ROL · FAMILIA DE EXPERIENCIAS</span>
            <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#1d1d1f', letterSpacing: '-0.03em', marginTop: '4px' }}>
              Diseñado para Cada Participante de la Red.
            </h2>
          </div>

          <div className="apple-role-grid">
            {/* Role 1: Cliente */}
            <div className="apple-role-card">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span className="cog-mono-tag">ROL 01</span>
                  <span className="cog-badge cog-badge-neutral">CONSUMIDOR</span>
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#1d1d1f', letterSpacing: '-0.02em', marginBottom: '8px' }}>
                  Cliente
                </h3>
                <p style={{ color: '#6e6e73', fontSize: '14px', lineHeight: 1.6, marginBottom: '20px' }}>
                  Exploración instantánea de restaurantes y menús mediante Apollo GraphQL BFF. Despacho transaccional seguro y seguimiento en vivo de órdenes.
                </p>

                <div style={{ background: '#f5f5f7', borderRadius: '8px', padding: '10px 14px', marginBottom: '24px', fontFamily: 'var(--cog-font-sans)', fontSize: '12px' }}>
                  <span style={{ color: 'var(--cog-text-muted)' }}>Demo: </span>
                  <strong>cliente@rapidfood.com</strong>
                </div>
              </div>

              <Link to="/cliente" className="apple-btn-pill-primary" style={{ width: '100%' }}>
                Ingresar como Cliente ›
              </Link>
            </div>

            {/* Role 2: Restaurante */}
            <div className="apple-role-card">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span className="cog-mono-tag">ROL 02</span>
                  <span className="cog-badge cog-badge-neutral">COCINA & GESTIÓN</span>
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#1d1d1f', letterSpacing: '-0.02em', marginBottom: '8px' }}>
                  Restaurante
                </h3>
                <p style={{ color: '#6e6e73', fontSize: '14px', lineHeight: 1.6, marginBottom: '20px' }}>
                  Control de menú y stock en tiempo real con persistencia en MongoDB 7. Recepción reactiva de pedidos pagados y avance de preparación.
                </p>

                <div style={{ background: '#f5f5f7', borderRadius: '8px', padding: '10px 14px', marginBottom: '24px', fontFamily: 'var(--cog-font-sans)', fontSize: '12px' }}>
                  <span style={{ color: 'var(--cog-text-muted)' }}>Demo: </span>
                  <strong>restaurante@rapidfood.com</strong>
                </div>
              </div>

              <Link to="/restaurante" className="apple-btn-pill-primary" style={{ width: '100%' }}>
                Ingresar como Restaurante ›
              </Link>
            </div>

            {/* Role 3: Administrador */}
            <div className="apple-role-card">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span className="cog-mono-tag">ROL 03</span>
                  <span className="cog-badge cog-badge-neutral">INFRAESTRUCTURA</span>
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#1d1d1f', letterSpacing: '-0.02em', marginBottom: '8px' }}>
                  Administrador
                </h3>
                <p style={{ color: '#6e6e73', fontSize: '14px', lineHeight: 1.6, marginBottom: '20px' }}>
                  Supervisión global de KPIs, throughput por segundo, tasas de error y acceso a las consolas de Grafana, Jaeger, Prometheus y RabbitMQ.
                </p>

                <div style={{ background: '#f5f5f7', borderRadius: '8px', padding: '10px 14px', marginBottom: '24px', fontFamily: 'var(--cog-font-sans)', fontSize: '12px' }}>
                  <span style={{ color: 'var(--cog-text-muted)' }}>Demo: </span>
                  <strong>admin@rapidfood.com</strong>
                </div>
              </div>

              <Link to="/admin" className="apple-btn-pill-primary" style={{ width: '100%' }}>
                Ingresar como Administrador ›
              </Link>
            </div>
          </div>
        </section>

        {/* =================================================================
            APPLE DIRECTORY FOOTER
            ================================================================= */}
        <footer style={{ background: '#ffffff', borderTop: '1px solid var(--cog-border)', padding: '56px 24px 40px' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '32px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <span style={{ fontWeight: 800, fontSize: '18px', color: '#1d1d1f' }}>RapidFood</span>
                  <span className="cog-badge cog-badge-neutral">v1.0-COM600</span>
                </div>
                <p style={{ color: '#6e6e73', fontSize: '13.5px', maxWidth: '380px', lineHeight: 1.6 }}>
                  Sistema distribuido de microservicios con gRPC, RabbitMQ y OpenTelemetry. Universidad San Francisco Xavier de Chuquisaca.
                </p>
              </div>

              <div>
                <span className="cog-mono-tag" style={{ display: 'block', marginBottom: '10px' }}>CONTRATOS & SWAGGER</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13.5px' }}>
                  <a href="http://localhost/api/clientes/docs" target="_blank" rel="noreferrer" className="apple-link">Swagger ms-clientes ↗</a>
                  <a href="http://localhost/api/restaurantes/docs" target="_blank" rel="noreferrer" className="apple-link">Swagger ms-restaurantes ↗</a>
                  <a href="http://localhost/api/pedidos/docs" target="_blank" rel="noreferrer" className="apple-link">Swagger ms-pedidos (Spring) ↗</a>
                  <a href="http://localhost/graphql" target="_blank" rel="noreferrer" className="apple-link">Apollo GraphQL Studio ↗</a>
                </div>
              </div>

              <div>
                <span className="cog-mono-tag" style={{ display: 'block', marginBottom: '10px' }}>INFRAESTRUCTURA & SALUD</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13.5px' }}>
                  <a href="http://localhost:3000" target="_blank" rel="noreferrer" className="apple-link">Grafana Dashboard (3000) ↗</a>
                  <a href="http://localhost:16686" target="_blank" rel="noreferrer" className="apple-link">Jaeger Distributed Tracing (16686) ↗</a>
                  <a href="http://localhost:9090" target="_blank" rel="noreferrer" className="apple-link">Prometheus Targets (9090) ↗</a>
                  <a href="http://localhost:15672" target="_blank" rel="noreferrer" className="apple-link">RabbitMQ Management (15672) ↗</a>
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--cog-border-subtle)', marginTop: '40px', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <span className="cog-mono-tag">ESTADO DEL CLÚSTER: 100% OPERATIVO EN DOCKER COMPOSE</span>
              <span style={{ fontSize: '12px', color: '#86868b' }}>
                COM-600 Microservicios · Gestión 2/2026
              </span>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
