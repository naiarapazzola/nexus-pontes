// Data layer: reads and writes NexusPontes data in Lovable Cloud through React Query.
// Row-level security decides what each account can see and change.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useApp } from "./app-state";
import {
  SERVICES,
  type AppNotification,
  type CitizenProfile,
  type Course,
  type HistoryEntry,
  type ManagerApplication,
  type Opportunity,
  type RequestStatus,
  type ServiceRequest,
} from "./catalog";
import { availableSpots, formatDate } from "./np-logic";

export type AccountType = "cidadao" | "gestor";
export type Me = {
  id: string;
  accountType: AccountType;
  profile: CitizenProfile;
  isManager: boolean;
  isAdmin: boolean;
  application: ManagerApplication | null;
};

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

function checkMaybe<T>(res: { data: T | null; error: { message: string } | null }): T | null {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

const toProfile = (p: Tables<"profiles">): CitizenProfile => ({
  name: p.name, email: p.email, phone: p.phone, bairro: p.bairro, age: p.age, education: p.education, area: p.area,
  skills: p.skills, experience: p.experience, interests: p.interests, availability: p.availability,
  salaryExpectation: p.salary_expectation, languages: p.languages,
});

const toApplication = (a: Tables<"manager_applications">): ManagerApplication => ({
  id: a.id, userId: a.user_id, name: a.name, email: a.email, agency: a.agency, jobTitle: a.job_title,
  status: a.status as ManagerApplication["status"], date: formatDate(a.created_at),
});

const toOpportunity = (o: Tables<"opportunities">): Opportunity => ({
  id: o.id, role: o.role, org: o.org, region: o.region, area: o.area, modality: o.modality, salary: o.salary,
  education: o.education, experience: o.experience, requirements: o.requirements, date: formatDate(o.created_at), createdAt: o.created_at,
});

const toRequest = (r: Tables<"service_requests">): ServiceRequest => ({
  id: r.id, protocol: r.protocol, userId: r.user_id, citizenName: r.citizen_name, bairro: r.bairro, serviceId: r.service_id,
  service: r.service, category: r.category, agency: r.agency, status: r.status as RequestStatus, date: formatDate(r.created_at),
  updated: formatDate(r.updated_at), deadline: r.deadline, note: r.note, createdAt: r.created_at, updatedAt: r.updated_at,
});

export function useUserId(): string | null {
  return useApp().auth.session?.user.id ?? null;
}

export function useMe() {
  const uid = useUserId();
  return useQuery({
    queryKey: ["me", uid],
    enabled: !!uid,
    queryFn: async (): Promise<Me | null> => {
      const [p, roles, app] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", uid!).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", uid!),
        supabase.from("manager_applications").select("*").eq("user_id", uid!).maybeSingle(),
      ]);
      const profile = checkMaybe(p);
      if (!profile) return null;
      const r = check(roles).map((x) => x.role);
      const a = checkMaybe(app);
      return {
        id: profile.id,
        accountType: profile.account_type as AccountType,
        profile: toProfile(profile),
        isManager: r.includes("gestor"),
        isAdmin: r.includes("admin"),
        application: a ? toApplication(a) : null,
      };
    },
  });
}

export function useOpportunities() {
  const uid = useUserId();
  return useQuery({
    queryKey: ["opportunities"],
    enabled: !!uid,
    queryFn: async () => check(await supabase.from("opportunities").select("*").order("created_at", { ascending: false })).map(toOpportunity),
  });
}

export function useCourses() {
  const uid = useUserId();
  return useQuery({
    queryKey: ["courses", uid],
    enabled: !!uid,
    queryFn: async (): Promise<Course[]> => {
      const [c, e] = await Promise.all([
        supabase.from("courses").select("*").order("created_at", { ascending: false }),
        supabase.from("course_enrollments").select("course_id").eq("user_id", uid!),
      ]);
      const mine = new Set(check(e).map((x) => x.course_id));
      return check(c).map((x) => ({
        id: x.id, name: x.name, institution: x.institution, modality: x.modality, duration: x.duration, level: x.level,
        location: x.location, period: x.period, area: x.area, totalSpots: x.spots, enrolledCount: x.enrolled_count,
        spots: availableSpots(x.spots, x.enrolled_count), enrolled: mine.has(x.id), createdAt: x.created_at,
      }));
    },
  });
}

/** All enrollments (managers only, by RLS). */
export function useEnrollments() {
  const uid = useUserId();
  return useQuery({
    queryKey: ["enrollments"],
    enabled: !!uid,
    queryFn: async () => check(await supabase.from("course_enrollments").select("course_id, user_id, created_at")).map((e) => ({ courseId: e.course_id, userId: e.user_id, createdAt: e.created_at })),
  });
}

/** Citizens get their own requests; managers get all of them (RLS). */
export function useRequests() {
  const uid = useUserId();
  return useQuery({
    queryKey: ["requests", uid],
    enabled: !!uid,
    queryFn: async () => check(await supabase.from("service_requests").select("*").order("created_at", { ascending: false })).map(toRequest),
  });
}

export function useNotifications() {
  const uid = useUserId();
  return useQuery({
    queryKey: ["notifications", uid],
    enabled: !!uid,
    queryFn: async (): Promise<AppNotification[]> =>
      check(await supabase.from("notifications").select("*").order("created_at", { ascending: false })).map((n) => ({
        id: n.id, title: n.title, text: n.text, read: n.read, date: formatDate(n.created_at),
      })),
  });
}

export function useHistory() {
  const uid = useUserId();
  return useQuery({
    queryKey: ["history", uid],
    enabled: !!uid,
    queryFn: async (): Promise<HistoryEntry[]> =>
      check(await supabase.from("activity_history").select("*").order("created_at", { ascending: false }).limit(200)).map((h) => ({
        id: h.id, action: h.action, date: formatDate(h.created_at),
      })),
  });
}

export function useApplications(enabled: boolean) {
  return useQuery({
    queryKey: ["applications"],
    enabled,
    queryFn: async () => check(await supabase.from("manager_applications").select("*").order("created_at", { ascending: false })).map(toApplication),
  });
}

export type OpportunityInput = Omit<Opportunity, "id" | "date" | "createdAt">;
export type CourseInput = { name: string; institution: string; modality: string; duration: string; level: string; location: string; period: string; area: string; spots: number };

/** Write operations. Each returns true on success and shows a message either way. */
export function useDataActions() {
  const qc = useQueryClient();
  const { actions } = useApp();
  const uid = useUserId();

  const run = useCallback(
    async (fn: () => Promise<unknown>, success: string | null, keys: string[]): Promise<boolean> => {
      try {
        await fn();
        await Promise.all(keys.map((k) => qc.invalidateQueries({ queryKey: [k] })));
        if (success) actions.toast(success);
        return true;
      } catch (e) {
        actions.toast(e instanceof Error ? e.message : "Não foi possível concluir a ação.");
        return false;
      }
    },
    [qc, actions],
  );

  return useMemo(
    () => ({
      logHistory(action: string) {
        if (!uid) return;
        void supabase.from("activity_history").insert({ action, user_id: uid }).then(() => qc.invalidateQueries({ queryKey: ["history"] }));
      },
      saveProfile(p: CitizenProfile) {
        return run(async () => {
          check(await supabase.from("profiles").update({
            name: p.name, email: p.email, phone: p.phone, bairro: p.bairro, age: p.age, education: p.education, area: p.area,
            skills: p.skills, experience: p.experience, interests: p.interests, availability: p.availability,
            salary_expectation: p.salaryExpectation, languages: p.languages,
          }).eq("id", uid!));
          check(await supabase.from("activity_history").insert({ action: "Atualizou o cadastro.", user_id: uid! }));
        }, "Cadastro atualizado.", ["me", "history"]);
      },
      async submitRequest(serviceId: string, note: string): Promise<string | null> {
        const s = SERVICES.find((x) => x.id === serviceId);
        if (!s || !uid) return null;
        let protocol = "";
        const ok = await run(async () => {
          const res = await supabase.from("service_requests").insert({
            user_id: uid, service_id: s.id, service: s.name, agency: s.agency, category: s.category, deadline: s.deadline, note,
          }).select("protocol").single();
          if (res.error) throw new Error(res.error.message);
          protocol = res.data.protocol;
        }, null, ["requests", "notifications", "history"]);
        if (ok) actions.toast(`Solicitação registrada com sucesso. Protocolo: ${protocol}.`);
        return ok ? protocol : null;
      },
      updateRequestStatus(id: string, status: RequestStatus) {
        return run(async () => check(await supabase.from("service_requests").update({ status }).eq("id", id)), "Status da solicitação atualizado. O cidadão foi notificado.", ["requests"]);
      },
      enrollCourse(id: string) {
        return run(async () => check(await supabase.rpc("enroll_course", { _course_id: id })), "Inscrição realizada com sucesso.", ["courses", "notifications", "history", "enrollments"]);
      },
      markRead(id: string, silent = false) {
        return run(async () => check(await supabase.from("notifications").update({ read: true }).eq("id", id)), silent ? null : "Notificação marcada como lida.", ["notifications"]);
      },
      markAllRead() {
        return run(async () => check(await supabase.from("notifications").update({ read: true }).eq("read", false).eq("user_id", uid!)), "Todas as notificações foram marcadas como lidas.", ["notifications"]);
      },
      saveOpportunity(id: string | null, o: OpportunityInput) {
        return run(async () => {
          if (id) check(await supabase.from("opportunities").update(o).eq("id", id));
          else check(await supabase.from("opportunities").insert(o));
        }, id ? "Oportunidade atualizada." : "Oportunidade publicada.", ["opportunities"]);
      },
      deleteOpportunity(id: string) {
        return run(async () => check(await supabase.from("opportunities").delete().eq("id", id)), "Oportunidade removida.", ["opportunities"]);
      },
      saveCourse(id: string | null, c: CourseInput) {
        return run(async () => {
          if (id) check(await supabase.from("courses").update(c).eq("id", id));
          else check(await supabase.from("courses").insert(c));
        }, id ? "Curso atualizado." : "Curso publicado.", ["courses"]);
      },
      deleteCourse(id: string) {
        return run(async () => check(await supabase.from("courses").delete().eq("id", id)), "Curso removido.", ["courses", "enrollments"]);
      },
      reviewApplication(id: string, approve: boolean) {
        return run(async () => check(await supabase.rpc("review_manager_application", { _application_id: id, _approve: approve })), approve ? "Acesso de gestor aprovado." : "Acesso de gestor recusado.", ["applications"]);
      },
    }),
    [run, uid, qc, actions],
  );
}
