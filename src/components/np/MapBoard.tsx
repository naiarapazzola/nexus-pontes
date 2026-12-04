import { useApp } from "@/lib/app-state";
import { MAP_REGIONS } from "@/lib/catalog";
import { useCourses, useOpportunities, useRequests } from "@/lib/data";
import { filterRequests, regionStats } from "@/lib/np-logic";

export function useRegionStats() {
  const { state } = useApp();
  const opps = useOpportunities().data ?? [];
  const courses = useCourses().data ?? [];
  const requests = filterRequests(useRequests().data ?? [], { ...state.filters, region: "" });
  return regionStats(opps, courses, requests);
}

export function MapBoard({ compact = false }: { compact?: boolean }) {
  const { state, actions } = useApp();
  const region = state.filters.region;
  const stats = useRegionStats();
  const shown = compact ? stats.filter((r) => ["Santo Amaro", "Boa Viagem", "Ibura"].includes(r.name)) : stats;
  const cls = (name: string) => `r${MAP_REGIONS.indexOf(name) + 1}`;
  return (
    <div className={`map ${compact ? "compact" : "mt-4"}`}>
      {shown.map((r) => (
        <button
          key={r.name}
          className={`region ${cls(r.name)} ${region && region !== r.name ? "dimmed" : ""}`}
          onClick={() => actions.openModal({ type: "region", id: r.name })}
        >
          {r.name}
          {!compact && (
            <>
              <br />
              <small>
                {state.mapLayer === "Oportunidades"
                  ? `${r.opportunities} oportunidades`
                  : state.mapLayer === "Qualificação"
                    ? `${r.courses} cursos`
                    : state.mapLayer === "Solicitações"
                      ? `${r.requests} solicitações`
                      : `Atenção territorial · ${r.demand}`}
              </small>
            </>
          )}
        </button>
      ))}
    </div>
  );
}
