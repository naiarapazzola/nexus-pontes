import { createFileRoute } from "@tanstack/react-router";
import { Loading } from "@/components/np/Blocks";
import { Breadcrumbs } from "@/components/np/Layout";
import { useHistory } from "@/lib/data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/cidadao/historico")({
  head: () => pageHead("Meu histórico", "Registro das ações realizadas na sua jornada."),
  component: CitizenHistory,
});

function CitizenHistory() {
  const history = useHistory();
  const items = history.data ?? [];
  return (
    <>
      <Breadcrumbs label="Meu histórico" />
      <span className="eyebrow">Registro de atividades</span>
      <h1 className="page-title">Meu histórico</h1>
      <p className="muted">Ações recentes realizadas na sua jornada.</p>
      <section className="panel card mt-5">
        {history.isLoading ? (
          <Loading />
        ) : items.length ? (
          <div className="timeline">
            {items.map((h) => (
              <div key={h.id} className="timeline-item">
                <strong>{h.date}</strong>
                <p className="muted m-0">{h.action}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="notice">Suas ações, como solicitações e inscrições, aparecerão aqui.</div>
        )}
      </section>
    </>
  );
}
