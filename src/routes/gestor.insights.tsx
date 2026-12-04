import { createFileRoute } from "@tanstack/react-router";
import { ManagerFilters } from "@/components/np/Blocks";
import { Breadcrumbs } from "@/components/np/Layout";
import { useApp } from "@/lib/app-state";
import { useCourses, useOpportunities, useRequests } from "@/lib/data";
import { buildInsights, filterRequests } from "@/lib/np-logic";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/gestor/insights")({
  head: () => pageHead("Insights", "Cenários para análise responsável pelo gestor público."),
  component: ManagerInsights,
});

function ManagerInsights() {
  const { state } = useApp();
  const reqs = filterRequests(useRequests().data ?? [], state.filters);
  const insights = buildInsights(reqs, useOpportunities().data ?? [], useCourses().data ?? [], state.filters.period);
  return (
    <>
      <Breadcrumbs label="Insights" />
      <span className="eyebrow">Análise responsável</span>
      <h1 className="page-title">Insights</h1>
      <p className="muted">Os dados indicam cenários para análise, não decisões automáticas.</p>
      <ManagerFilters />
      <section className="np-grid two mt-5">
        {insights.length ? (
          insights.map((i) => (
            <article key={i.title} className="panel card">
              <span className="badge blue">{i.value}</span>
              <h2 className="card-title">{i.title}</h2>
              <p><strong>Período e contexto:</strong> {i.context}</p>
              <p className="muted">{i.text}</p>
            </article>
          ))
        ) : (
          <article className="panel card col-span-full">
            <h2 className="mt-0">Ainda não há dados suficientes</h2>
            <p className="muted">Os insights são gerados a partir das solicitações, oportunidades e cursos registrados no sistema.</p>
          </article>
        )}
      </section>
    </>
  );
}
