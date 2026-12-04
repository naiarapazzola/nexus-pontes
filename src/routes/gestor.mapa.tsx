import { createFileRoute } from "@tanstack/react-router";
import { ManagerFilters } from "@/components/np/Blocks";
import { Breadcrumbs } from "@/components/np/Layout";
import { MapBoard } from "@/components/np/MapBoard";
import { useApp } from "@/lib/app-state";
import { MAP_LAYERS } from "@/lib/catalog";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/gestor/mapa")({
  head: () => pageHead("Mapa de oportunidades", "Mapa do Recife com camadas de oportunidades, qualificação e solicitações."),
  component: ManagerMap,
});

function ManagerMap() {
  const { state, actions } = useApp();
  return (
    <>
      <Breadcrumbs label="Mapa de oportunidades" />
      <span className="eyebrow">Território</span>
      <h1 className="page-title">Mapa de oportunidades</h1>
      <p className="muted">Mapa conceitual inspirado no território do Recife, com os números registrados em cada região.</p>
      <ManagerFilters />
      <section className="panel card mt-5">
        <div className="flex gap-2 flex-wrap mb-4">
          {MAP_LAYERS.map((l) => (
            <button key={l} className={`btn ${state.mapLayer === l ? "btn-primary" : "btn-soft"}`} onClick={() => actions.setMapLayer(l)} aria-pressed={state.mapLayer === l}>
              {l}
            </button>
          ))}
        </div>
        <p className="notice">Camada ativa: <strong>{state.mapLayer}</strong>.</p>
        <MapBoard />
        <p className="muted text-sm mt-4">
          <strong>Legenda textual:</strong> regiões em verde indicam maior concentração; azul destaca qualificação e acompanhamento; a leitura deve ser contextualizada pelo gestor.
        </p>
      </section>
    </>
  );
}
