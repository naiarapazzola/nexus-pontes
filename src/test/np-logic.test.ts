import { describe, expect, it } from "vitest";
import { emptyProfile, type Course, type Opportunity, type ServiceRequest } from "@/lib/catalog";
import {
  availableSpots, demandLevel, emptyFilters, filterCourses, filterOpportunities, filterRequests, indicators,
  profileCompletion, recommendOpportunities, requestStage,
} from "@/lib/np-logic";

const NOW = new Date("2026-11-12T12:00:00Z");
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86_400_000).toISOString();

const opp = (id: string, region: string, area: string): Opportunity => ({
  id, role: id, org: "Org", region, area, modality: "Presencial", salary: "", education: "", experience: "", requirements: "", date: "", createdAt: daysAgo(1),
});
const course = (id: string, spots: number): Course => ({
  id, name: id, institution: "Inst", modality: "Online", duration: "", level: "", location: "Ibura", period: "", spots, totalSpots: 10, enrolledCount: 10 - spots, area: "Atendimento", enrolled: false, createdAt: daysAgo(1),
});
const req = (id: string, status: ServiceRequest["status"], created: number, updated: number, userId = "u1", bairro = "Ibura"): ServiceRequest => ({
  id, protocol: id, userId, citizenName: "", bairro, serviceId: "s1", service: "S", category: "Emprego e renda", agency: "A", status,
  date: "", updated: "", deadline: "", note: "", createdAt: daysAgo(created), updatedAt: daysAgo(updated),
});

describe("NexusPontes rules", () => {
  it("filters opportunities by region", () => {
    const res = filterOpportunities([opp("a", "Ibura", "Logística"), opp("b", "Várzea", "Logística")], { ...emptyFilters(), region: "Ibura" });
    expect(res.map((o) => o.id)).toEqual(["a"]);
  });

  it("hides courses without seats when 'Com vagas disponíveis' is chosen", () => {
    const res = filterCourses([course("c1", 3), course("c2", 0)], { ...emptyFilters(), status: "Disponível" });
    expect(res.map((c) => c.id)).toEqual(["c1"]);
  });

  it("never shows negative seats", () => {
    expect(availableSpots(20, 5)).toBe(15);
    expect(availableSpots(5, 8)).toBe(0);
  });

  it("computes profile completion from the 13 profile fields", () => {
    expect(profileCompletion(emptyProfile())).toBe(0);
    expect(profileCompletion({ ...emptyProfile(), name: "Ana", email: "a@b.com" })).toBe(15);
  });

  it("maps 'Aguardando cidadão' to the documentation stage", () => {
    expect(requestStage("Aguardando cidadão")).toBe(1);
  });

  it("keeps only requests inside the selected period", () => {
    const items = [req("r1", "Recebida", 10, 10), req("r2", "Recebida", 60, 60)];
    expect(filterRequests(items, emptyFilters(), NOW).map((r) => r.id)).toEqual(["r1"]);
    expect(filterRequests(items, { ...emptyFilters(), period: "Últimos 90 dias" }, NOW)).toHaveLength(2);
  });

  it("computes indicators from stored requests", () => {
    const items = [
      req("r1", "Concluída", 6, 2, "u1"),
      req("r2", "Concluída", 4, 2, "u2"),
      req("r3", "Em análise", 1, 1, "u1"),
      req("r4", "Cancelada", 1, 1, "u3"),
    ];
    const i = indicators(items, 7, 2);
    expect(i.received).toBe(4);
    expect(i.completed).toBe(2);
    expect(i.pending).toBe(1);
    expect(i.rate).toBe("50%");
    expect(i.time).toBe("3,0 dias");
    expect(i.people).toBe(3);
    expect(i.opportunities).toBe(7);
    expect(i.qualified).toBe(2);
  });

  it("shows a dash instead of a rate when nothing was received", () => {
    expect(indicators([], 0, 0).rate).toBe("—");
  });

  it("rates qualification demand by requests per course in the region", () => {
    expect(demandLevel(0, 0)).toBe("Baixa");
    expect(demandLevel(6, 1)).toBe("Alta");
    expect(demandLevel(2, 1)).toBe("Média");
    expect(demandLevel(1, 3)).toBe("Baixa");
  });

  it("recommends opportunities in the citizen's area first", () => {
    const res = recommendOpportunities([opp("a", "Várzea", "Logística"), opp("b", "Várzea", "Administração")], { ...emptyProfile(), area: "Administração" });
    expect(res[0]!.id).toBe("b");
  });
});

describe("service time indicator", () => {
  it("reads 'Menos de 1 dia' when requests are closed the same day", () => {
    expect(indicators([req("r1", "Concluída", 1, 0.5)], 0, 0).time).toBe("Menos de 1 dia");
  });
});
