import { FILTER_AREAS, FILTER_MODALITIES, FILTER_REGIONS, MANAGER_CATEGORIES, MAP_REGIONS, PERIODS, REQUEST_STATUSES, type Course, type Opportunity, type ServiceRequest } from "@/lib/catalog";
import { statusClass } from "@/lib/np-logic";
import { useApp } from "@/lib/app-state";

export function Loading({ label = "Carregando…" }: { label?: string }) {
  return <div className="notice" role="status">{label}</div>;
}

export function OpportunityList({ items }: { items: Opportunity[] }) {
  const { actions } = useApp();
  if (!items.length) return <div className="notice">Nenhuma oportunidade publicada no momento.</div>;
  return (
    <div className="grid gap-3">
      {items.map((o) => (
        <article key={o.id} className="item">
          <div className="flex justify-between gap-3 flex-wrap">
            <div>
              <strong>{o.role}</strong>
              <p className="muted text-sm m-0">{o.org} · {o.region} · {o.modality}</p>
            </div>
            <span className="badge blue">{o.area}</span>
          </div>
          <button className="btn btn-soft mt-3" onClick={() => actions.openModal({ type: "opportunity", id: o.id })}>Ver oportunidade</button>
        </article>
      ))}
    </div>
  );
}

export function CourseList({ items }: { items: Course[] }) {
  const { actions } = useApp();
  if (!items.length) return <div className="notice">Nenhum curso publicado no momento.</div>;
  return (
    <div className="grid gap-3">
      {items.map((c) => (
        <article key={c.id} className="item">
          <div className="flex justify-between gap-3 flex-wrap">
            <div>
              <strong>{c.name}</strong>
              <p className="muted text-sm m-0">{c.institution} · {c.modality} · {c.spots ? `${c.spots} ${c.spots === 1 ? "vaga" : "vagas"}` : "Sem vagas"}</p>
            </div>
            <span className={`badge ${c.enrolled ? "" : "blue"}`}>{c.enrolled ? "Inscrição realizada" : c.level || c.area}</span>
          </div>
          <button className="btn btn-soft mt-3" onClick={() => actions.openModal({ type: "course", id: c.id })}>
            {c.enrolled ? "Ver inscrição" : "Quero me inscrever"}
          </button>
        </article>
      ))}
    </div>
  );
}

export function RequestList({ items }: { items: ServiceRequest[] }) {
  const { actions } = useApp();
  if (!items.length) return <div className="notice">Você ainda não possui solicitações.</div>;
  return (
    <div className="grid gap-3">
      {items.map((r) => (
        <article key={r.id} className="item">
          <div className="flex justify-between gap-3 flex-wrap">
            <div>
              <strong>{r.protocol}</strong>
              <p className="muted text-sm m-0">{r.service} · {r.updated}</p>
            </div>
            <span className={`badge ${statusClass(r.status)}`}>{r.status}</span>
          </div>
          <button className="btn btn-soft mt-3" onClick={() => actions.openModal({ type: "request", id: r.id })}>Ver solicitação</button>
        </article>
      ))}
    </div>
  );
}

export function RequestTable({ items }: { items: ServiceRequest[] }) {
  const { actions } = useApp();
  if (!items.length) return <div className="notice">Nenhuma solicitação encontrada com os filtros selecionados.</div>;
  return (
    <table className="table">
      <thead>
        <tr><th>Protocolo</th><th>Cidadão</th><th>Serviço</th><th>Status</th><th>Ação</th></tr>
      </thead>
      <tbody>
        {items.map((r) => (
          <tr key={r.id}>
            <td>{r.protocol}</td>
            <td>{r.citizenName || "—"}{r.bairro ? <span className="muted text-sm block">{r.bairro}</span> : null}</td>
            <td>{r.service}</td>
            <td><span className={`badge ${statusClass(r.status)}`}>{r.status}</span></td>
            <td><button className="btn btn-soft" onClick={() => actions.openModal({ type: "request", id: r.id })}>Detalhes</button></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function FilterBar({ type }: { type: "opportunity" | "course" }) {
  const { state, actions } = useApp();
  const f = state.filters;
  return (
    <section className="panel filters mt-5" aria-label="Filtros">
      <select value={f.region} onChange={(e) => actions.setFilter("region", e.target.value)} aria-label="Filtrar por região">
        <option value="">Todas as regiões</option>
        {FILTER_REGIONS.map((x) => <option key={x}>{x}</option>)}
      </select>
      <select value={f.area} onChange={(e) => actions.setFilter("area", e.target.value)} aria-label="Filtrar por área">
        <option value="">Todas as áreas</option>
        {FILTER_AREAS.map((x) => <option key={x}>{x}</option>)}
      </select>
      <select value={f.modality} onChange={(e) => actions.setFilter("modality", e.target.value)} aria-label="Filtrar por modalidade">
        <option value="">Todas as modalidades</option>
        {FILTER_MODALITIES.map((x) => <option key={x}>{x}</option>)}
      </select>
      {type === "course" && (
        <select value={f.status} onChange={(e) => actions.setFilter("status", e.target.value)} aria-label="Filtrar por disponibilidade">
          <option value="">Toda disponibilidade</option>
          <option value="Disponível">Com vagas disponíveis</option>
        </select>
      )}
      <button className="btn btn-outline" onClick={actions.clearFilters}>Limpar filtros</button>
    </section>
  );
}

export function ManagerFilters() {
  const { state, actions } = useApp();
  const f = state.filters;
  return (
    <section className="panel filters mt-6" aria-label="Filtros globais">
      <select value={f.period} onChange={(e) => actions.setFilter("period", e.target.value)} aria-label="Período">
        {PERIODS.map((x) => <option key={x}>{x}</option>)}
      </select>
      <select value={f.region} onChange={(e) => actions.setFilter("region", e.target.value)} aria-label="Região">
        <option value="">Todas as regiões</option>
        {MAP_REGIONS.map((r) => <option key={r}>{r}</option>)}
      </select>
      <select value={f.category} onChange={(e) => actions.setFilter("category", e.target.value)} aria-label="Categoria">
        <option value="">Todas as categorias</option>
        {MANAGER_CATEGORIES.map((x) => <option key={x}>{x}</option>)}
      </select>
      <select value={f.status} onChange={(e) => actions.setFilter("status", e.target.value)} aria-label="Status">
        <option value="">Todos os status</option>
        {REQUEST_STATUSES.map((x) => <option key={x}>{x}</option>)}
      </select>
      <button className="btn btn-outline" onClick={actions.clearFilters}>Limpar filtros</button>
    </section>
  );
}

/** Line chart of request counts per time bucket. */
export function Chart({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  const step = 600 / Math.max(1, values.length - 1);
  const ys = values.map((v) => 195 - (v / max) * 165);
  const line = ys.map((y, i) => `${i ? "L" : "M"}${Math.round(i * step)} ${Math.round(y)}`).join(" ");
  const total = values.reduce((a, b) => a + b, 0);
  return (
    <div className="chart">
      <svg viewBox="0 0 600 205" preserveAspectRatio="none" role="img" aria-label={`Gráfico de evolução: ${total} solicitações no período`}>
        <path d={line} fill="none" className="chart-line" strokeWidth={5} />
        <path d={`${line} L600 205 L0 205Z`} className="chart-area" />
      </svg>
    </div>
  );
}

export function Kpi({ label, value, badge, tone = "" }: { label: string; value: string | number; badge: string; tone?: string }) {
  return (
    <article className="panel kpi">
      <span className={`badge ${tone}`}>{badge}</span>
      <strong>{value}</strong>
      <span className="muted">{label}</span>
    </article>
  );
}
