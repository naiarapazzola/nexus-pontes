import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Loading } from "@/components/np/Blocks";
import { Breadcrumbs } from "@/components/np/Layout";
import { useApp } from "@/lib/app-state";
import { useOpportunities } from "@/lib/data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/gestor/oportunidades")({
  head: () => pageHead("Oportunidades (gestão)", "Publique e acompanhe as oportunidades de trabalho oferecidas aos cidadãos."),
  component: ManagerOpportunities,
});

function ManagerOpportunities() {
  const { actions } = useApp();
  const q = useOpportunities();
  const items = q.data ?? [];
  return (
    <>
      <Breadcrumbs label="Oportunidades" />
      <div className="flex justify-between gap-4 flex-wrap items-end">
        <div>
          <span className="eyebrow">Gestão de oportunidades</span>
          <h1 className="page-title">Oportunidades</h1>
        </div>
        <button className="btn btn-green mb-4" onClick={() => actions.openModal({ type: "opportunityForm", id: null })}><Plus /> Nova oportunidade</button>
      </div>
      <section className="np-grid two mt-5">
        {q.isLoading ? (
          <Loading />
        ) : items.length ? (
          items.map((o) => (
            <article key={o.id} className="panel card">
              <span className="badge blue">{o.area}</span>
              <h2 className="card-title">{o.role}</h2>
              <p className="muted">{o.org} · {o.region}</p>
              <p>{[o.salary, o.modality].filter(Boolean).join(" · ")}</p>
              <button className="btn btn-soft" onClick={() => actions.openModal({ type: "opportunity", id: o.id })}>Ver oportunidade</button>
            </article>
          ))
        ) : (
          <article className="panel card col-span-full">
            <h2 className="mt-0">Nenhuma oportunidade publicada</h2>
            <p className="muted">Publique a primeira oportunidade para que os cidadãos possam encontrá-la.</p>
          </article>
        )}
      </section>
    </>
  );
}
