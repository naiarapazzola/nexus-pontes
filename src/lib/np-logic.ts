// Pure business rules of NexusPontes (kept free of React for testing).
import { MAP_REGIONS, type CitizenProfile, type Course, type Opportunity, type RequestStatus, type ServiceRequest } from "./catalog";

export type Filters = {
  region: string;
  area: string;
  modality: string;
  status: string;
  period: string;
  category: string;
};

export const emptyFilters = (): Filters => ({
  region: "",
  area: "",
  modality: "",
  status: "",
  period: "Últimos 30 dias",
  category: "",
});

const MONTHS = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];

export function formatDate(d: Date | string): string {
  const x = typeof d === "string" ? new Date(d) : d;
  return `${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}`;
}

export function statusClass(status: string): string {
  if (status === "Concluída") return "";
  if (status === "Em análise" || status === "Em andamento") return "blue";
  if (status === "Aguardando cidadão") return "warn";
  if (status === "Cancelada") return "danger";
  return "gray";
}

/** Timeline stage index for a request status (0..3). */
export function requestStage(status: RequestStatus): number {
  if (status === "Recebida") return 0;
  if (status === "Em análise" || status === "Aguardando cidadão") return 1;
  if (status === "Em andamento") return 2;
  if (status === "Concluída") return 3;
  return 0;
}

const PROFILE_FIELDS: (keyof CitizenProfile)[] = [
  "name", "email", "phone", "bairro", "age", "education", "area", "skills", "experience", "interests",
  "availability", "salaryExpectation", "languages",
];

/** Percentage of filled profile fields. */
export function profileCompletion(p: CitizenProfile): number {
  const filled = PROFILE_FIELDS.filter((k) => p[k].trim().length > 0).length;
  return Math.round((filled / PROFILE_FIELDS.length) * 100);
}

/** Seats left in a course (never negative). */
export function availableSpots(totalSpots: number, enrolledCount: number): number {
  return Math.max(0, totalSpots - enrolledCount);
}

/** Start of the selected period window. */
export function periodStart(period: string, now: Date): Date {
  if (period === "Este ano") return new Date(now.getFullYear(), 0, 1);
  const days = period === "Últimos 90 dias" ? 90 : 30;
  return new Date(now.getTime() - days * 86_400_000);
}

export function inPeriod(iso: string, period: string, now: Date): boolean {
  const t = new Date(iso).getTime();
  return t >= periodStart(period, now).getTime() && t <= now.getTime();
}

export function filterOpportunities(items: Opportunity[], f: Filters): Opportunity[] {
  return items.filter(
    (o) => (!f.region || o.region === f.region) && (!f.area || o.area === f.area) && (!f.modality || o.modality === f.modality),
  );
}

export function filterCourses(items: Course[], f: Filters): Course[] {
  return items.filter(
    (c) =>
      (!f.area || c.area === f.area) &&
      (!f.modality || c.modality === f.modality) &&
      (!f.region || c.location === f.region) &&
      (f.status !== "Disponível" || c.spots > 0),
  );
}

/** Manager view: status, category, region (citizen's bairro) and period. */
export function filterRequests(items: ServiceRequest[], f: Filters, now: Date = new Date()): ServiceRequest[] {
  return items.filter(
    (r) =>
      (!f.status || r.status === f.status) &&
      (!f.category || r.category === f.category) &&
      (!f.region || r.bairro === f.region) &&
      inPeriod(r.createdAt, f.period, now),
  );
}

/** Orders opportunities by how well they match the citizen's area, interests and bairro. */
export function recommendOpportunities(items: Opportunity[], p: CitizenProfile): Opportunity[] {
  const text = `${p.area} ${p.interests} ${p.skills}`.toLowerCase();
  const score = (o: Opportunity) =>
    (o.area && text.includes(o.area.toLowerCase()) ? 2 : 0) + (p.bairro && o.region === p.bairro ? 1 : 0);
  return [...items].sort((a, b) => score(b) - score(a));
}

const decimal = (n: number) => n.toFixed(1).replace(".", ",");

/** Dashboard indicators computed from the (already filtered) requests. */
export function indicators(requests: ServiceRequest[], opportunitiesCount: number, enrollmentsCount: number) {
  const done = requests.filter((r) => r.status === "Concluída");
  const pending = requests.filter((r) => r.status !== "Concluída" && r.status !== "Cancelada").length;
  const avgDays = done.length
    ? done.reduce((s, r) => s + (new Date(r.updatedAt).getTime() - new Date(r.createdAt).getTime()) / 86_400_000, 0) / done.length
    : null;
  return {
    received: requests.length,
    completed: done.length,
    pending,
    time: avgDays === null ? "—" : avgDays < 1 ? "Menos de 1 dia" : `${decimal(avgDays)} ${avgDays < 1.05 ? "dia" : "dias"}`,
    rate: requests.length ? `${Math.round((done.length / requests.length) * 100)}%` : "—",
    people: new Set(requests.map((r) => r.userId)).size,
    opportunities: opportunitiesCount,
    qualified: enrollmentsCount,
  };
}

/** Request counts split into equal time buckets over the selected period. */
export function requestSeries(requests: ServiceRequest[], period: string, now: Date, buckets = 7): number[] {
  const start = periodStart(period, now).getTime();
  const span = Math.max(1, now.getTime() - start);
  const out = Array.from({ length: buckets }, () => 0);
  for (const r of requests) {
    const t = new Date(r.createdAt).getTime();
    if (t < start || t > now.getTime()) continue;
    const k = Math.min(buckets - 1, Math.floor(((t - start) / span) * buckets));
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

/** Qualification demand: requests compared with available courses in the region. */
export function demandLevel(requests: number, courses: number): "Alta" | "Média" | "Baixa" {
  if (requests === 0) return "Baixa";
  const ratio = requests / (courses + 1);
  if (ratio >= 3) return "Alta";
  if (ratio >= 1) return "Média";
  return "Baixa";
}

export type RegionStats = { name: string; opportunities: number; courses: number; requests: number; demand: string };

export function regionStats(opps: Opportunity[], courses: Course[], requests: ServiceRequest[]): RegionStats[] {
  return MAP_REGIONS.map((name) => {
    const req = requests.filter((r) => r.bairro === name).length;
    const crs = courses.filter((c) => c.location === name).length;
    return {
      name,
      opportunities: opps.filter((o) => o.region === name).length,
      courses: crs,
      requests: req,
      demand: demandLevel(req, crs),
    };
  });
}

function top<T>(items: T[], key: (x: T) => string): [string, number] | null {
  const counts = new Map<string, number>();
  for (const x of items) {
    const k = key(x);
    if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  let best: [string, number] | null = null;
  for (const e of counts) if (!best || e[1] > best[1]) best = e;
  return best;
}

export type Insight = { title: string; value: string; context: string; text: string };

/** Readings generated from the stored data; empty when there is nothing to analyse. */
export function buildInsights(requests: ServiceRequest[], opps: Opportunity[], courses: Course[], period: string): Insight[] {
  const out: Insight[] = [];
  const region = top(requests, (r) => r.bairro);
  if (region) out.push({ title: "Região com mais solicitações", value: `${region[1]} ${region[1] === 1 ? "solicitação" : "solicitações"}`, context: `${region[0]} · ${period}`, text: "Este cenário pode ser analisado junto aos canais de atendimento da região." });
  const service = top(requests, (r) => r.service);
  if (service) out.push({ title: "Serviço com maior volume de solicitações", value: `${service[1]}`, context: `${service[0]} · ${period}`, text: "Avalie se a capacidade de atendimento acompanha a procura por este serviço." });
  const area = top(opps, (o) => o.area);
  if (area) out.push({ title: "Área com mais oportunidades", value: `${area[1]}`, context: `${area[0]} · oportunidades publicadas`, text: "Recomenda-se avaliar conexões com as qualificações disponíveis nesta área." });
  const full = courses.filter((c) => c.totalSpots > 0 && c.spots === 0);
  if (full.length) out.push({ title: "Cursos com vagas esgotadas", value: `${full.length}`, context: full.map((c) => c.name).slice(0, 3).join(", "), text: "A procura indica espaço para novas turmas de qualificação." });
  return out;
}

export function toCsv(rows: (string | number)[][]): string {
  return rows
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";"))
    .join("\n");
}
