import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/np/Layout";
import { useApp } from "@/lib/app-state";
import { SERVICES } from "@/lib/catalog";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/cidadao/servicos")({
  head: () => pageHead("Serviços públicos", "Serviços públicos para solicitar atendimento e orientação."),
  component: CitizenServices,
});

function CitizenServices() {
  const { actions } = useApp();
  return (
    <>
      <Breadcrumbs label="Serviços" />
      <span className="eyebrow">Atendimento</span>
      <h1 className="page-title">Serviços públicos</h1>
      <p className="muted">Selecione um serviço para conhecer a jornada e registrar uma solicitação.</p>
      <section className="np-grid two mt-5">
        {SERVICES.map((s) => (
          <article key={s.id} className="panel card">
            <span className="badge blue">{s.category}</span>
            <h2 className="card-title">{s.name}</h2>
            <p className="muted">{s.agency}</p>
            <p>{s.description}</p>
            <p className="text-sm"><strong>Prazo estimado:</strong> {s.deadline}</p>
            <button className="btn btn-green mt-3" onClick={() => actions.openModal({ type: "service", id: s.id })}>Solicitar</button>
          </article>
        ))}
      </section>
    </>
  );
}
