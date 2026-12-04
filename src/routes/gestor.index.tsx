import { createFileRoute, Link } from "@tanstack/react-router";
import { Chart, Kpi, ManagerFilters, RequestTable } from "@/components/np/Blocks";
import { LogoutButton } from "@/components/np/Layout";
import { MapBoard } from "@/components/np/MapBoard";
import { useApp } from "@/lib/app-state";
import { useCourses, useEnrollments, useOpportunities, useRequests } from "@/lib/data";
import { buildInsights, filterRequests, indicators, inPeriod, requestSeries } from "@/lib/np-logic";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/gestor/")({
  head: () => pageHead("Centro de inteligência pública", "Indicadores para apoio à leitura do território pelo gestor público."),
  component: ManagerDashboard,
});

function ManagerDashboard() {
  const { state } = useApp();
  const now = new Date();
  const f = state.filters;
  const opps = useOpportunities().data ?? [];
  const courses = useCourses().data ?? [];
  const enrollments = (useEnrollments().data ?? []).filter((e) => inPeriod(e.createdAt, f.period, now));
  const reqs = filterRequests(useRequests().data ?? [], f, now);
  const i = indicators(reqs, opps.length, enrollments.length);
  const insights = buildInsights(reqs, opps, courses, f.period).slice(0, 2);
  return (
    <>
      <div className="flex justify-between gap-4 flex-wrap items-start">
        <div>
          <span className="eyebrow">Gestor público</span>
          <h1 className="dash-title">Centro de inteligência pública</h1>
          <p className="muted">Indicadores para apoio à leitura do território.</p>
        </div>
        <LogoutButton />
      </div>
      <ManagerFilters />
      <section className="np-grid four mt-5">
        <Kpi label="Solicitações recebidas" value={i.received} badge="ATENDIMENTO" />
        <Kpi label="Solicitações concluídas" value={i.completed} badge="CONCLUÍDAS" />
        <Kpi label="Solicitações pendentes" value={i.pending} badge="PENDENTES" />
        <Kpi label="Tempo médio de atendimento" value={i.time} badge="TEMPO" />
        <Kpi label="Taxa de conclusão" value={i.rate} badge="RESULTADO" />
        <Kpi label="Pessoas atendidas" value={i.people} badge="PESSOAS" />
        <Kpi label="Oportunidades disponíveis" value={i.opportunities} badge="OPORTUNIDADES" />
        <Kpi label="Encaminhadas à qualificação" value={i.qualified} badge="QUALIFICAÇÃO" />
      </section>
      <section className="np-grid two mt-5">
        <article className="panel card">
          <h2 className="mt-0">Evolução de atendimentos</h2>
          <p className="muted">Solicitações recebidas conforme filtros ativos · {f.period}.</p>
          <Chart values={requestSeries(reqs, f.period, now)} />
        </article>
        <article className="panel card">
          <h2 className="mt-0">Alertas e insights</h2>
          <div className="grid gap-3">
            {insights.length ? (
              insights.map((x) => (
                <div key={x.title} className="notice"><strong>{x.title}:</strong> {x.context} ({x.value}).</div>
              ))
            ) : (
              <div className="notice">Os alertas aparecerão conforme solicitações, cursos e oportunidades forem registrados.</div>
            )}
            <Link to="/gestor/insights" className="btn btn-soft">Consultar insights</Link>
          </div>
        </article>
      </section>
      <section className="np-grid two mt-5">
        <article className="panel card table-wrap">
          <div className="flex justify-between gap-3">
            <h2 className="mt-0">Solicitações recentes</h2>
            <Link to="/gestor/solicitacoes" className="btn btn-soft h-fit">Ver todas</Link>
          </div>
          <RequestTable items={reqs.slice(0, 5)} />
        </article>
        <article className="panel card">
          <h2 className="mt-0">Mapa de atenção</h2>
          <p className="muted">Leitura territorial das regiões do Recife.</p>
          <MapBoard compact />
          <Link to="/gestor/mapa" className="btn btn-soft mt-4">Abrir mapa de oportunidades</Link>
        </article>
      </section>
    </>
  );
}
