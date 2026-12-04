import { createFileRoute } from "@tanstack/react-router";
import { ManagerFilters } from "@/components/np/Blocks";
import { Breadcrumbs } from "@/components/np/Layout";
import { useApp } from "@/lib/app-state";
import { REPORTS } from "@/lib/catalog";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/gestor/relatorios")({
  head: () => pageHead("Relatórios", "Relatórios de atendimento, território, oportunidades e qualificação."),
  component: ManagerReports,
});

function ManagerReports() {
  const { actions } = useApp();
  return (
    <>
      <Breadcrumbs label="Relatórios" />
      <span className="eyebrow">Leituras do território</span>
      <h1 className="page-title">Relatórios</h1>
      <p className="muted">Visualizações geradas a partir dos dados registrados, conforme os filtros abaixo.</p>
      <ManagerFilters />
      <section className="np-grid three mt-5">
        {REPORTS.map((r, index) => (
          <article key={r} className="panel card">
            <span className="badge blue">RELATÓRIO {index + 1}</span>
            <h2 className="text-[1.2rem]">{r}</h2>
            <p className="muted">Indicadores, filtros aplicados, tabela e conclusão descritiva.</p>
            <button className="btn btn-primary" onClick={() => actions.openModal({ type: "report", title: r })}>Visualizar relatório</button>
          </article>
        ))}
      </section>
    </>
  );
}
