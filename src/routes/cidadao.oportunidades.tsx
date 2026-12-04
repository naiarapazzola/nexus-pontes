import { createFileRoute } from "@tanstack/react-router";
import { FilterBar, Loading } from "@/components/np/Blocks";
import { Breadcrumbs } from "@/components/np/Layout";
import { useApp } from "@/lib/app-state";
import { emptyProfile } from "@/lib/catalog";
import { useMe, useOpportunities } from "@/lib/data";
import { filterOpportunities, recommendOpportunities } from "@/lib/np-logic";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/cidadao/oportunidades")({
  head: () => pageHead("Oportunidades", "Catálogo de oportunidades de trabalho no Recife."),
  component: CitizenOpportunities,
});

function CitizenOpportunities() {
  const { state, actions } = useApp();
  const q = useOpportunities();
  const p = useMe().data?.profile ?? emptyProfile();
  const all = q.data ?? [];
  const results = recommendOpportunities(filterOpportunities(all, state.filters), p);
  return (
    <>
      <Breadcrumbs label="Oportunidades" />
      <span className="eyebrow">Catálogo de oportunidades</span>
      <h1 className="page-title">Oportunidades</h1>
      <p className="muted">Encontramos {results.length} {results.length === 1 ? "oportunidade compatível" : "oportunidades compatíveis"} com seu perfil.</p>
      <FilterBar type="opportunity" />
      <section className="np-grid two mt-5">
        {q.isLoading ? (
          <Loading />
        ) : results.length ? (
          results.map((o) => (
            <article key={o.id} className="panel card">
              <span className="badge blue">{o.area}</span>
              <h2 className="text-[1.3rem]">{o.role}</h2>
              <p className="muted">{o.org} · {o.region} · {o.modality}</p>
              {o.salary && <p><strong>Faixa salarial:</strong> {o.salary}</p>}
              <p>{o.experience && <><strong>Experiência:</strong> {o.experience} · </>}<strong>Publicação:</strong> {o.date}</p>
              <button className="btn btn-primary mt-3" onClick={() => actions.openModal({ type: "opportunity", id: o.id })}>Ver oportunidade</button>
            </article>
          ))
        ) : (
          <section className="panel card col-span-full">
            <h2>{all.length ? "Nenhuma oportunidade encontrada" : "Nenhuma oportunidade publicada ainda"}</h2>
            {all.length ? (
              <>
                <p className="muted">Ajuste seus filtros para explorar outras oportunidades.</p>
                <button className="btn btn-soft" onClick={actions.clearFilters}>Limpar filtros</button>
              </>
            ) : (
              <p className="muted">Novas oportunidades aparecerão aqui assim que forem publicadas pelos gestores.</p>
            )}
          </section>
        )}
      </section>
    </>
  );
}
