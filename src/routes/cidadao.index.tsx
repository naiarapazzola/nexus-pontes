import { createFileRoute, Link } from "@tanstack/react-router";
import { HandHeart } from "lucide-react";
import { CourseList, Kpi, Loading, OpportunityList, RequestList } from "@/components/np/Blocks";
import { LogoutButton } from "@/components/np/Layout";
import { useApp } from "@/lib/app-state";
import { SERVICES, emptyProfile } from "@/lib/catalog";
import { useCourses, useMe, useNotifications, useOpportunities, useRequests } from "@/lib/data";
import { profileCompletion, recommendOpportunities } from "@/lib/np-logic";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/cidadao/")({
  head: () => pageHead("Área do cidadão", "Painel do cidadão com oportunidades, cursos, serviços e solicitações."),
  component: CitizenDashboard,
});

function CitizenDashboard() {
  const { actions } = useApp();
  const p = useMe().data?.profile ?? emptyProfile();
  const opps = useOpportunities();
  const courses = useCourses();
  const requests = useRequests().data ?? [];
  const unread = (useNotifications().data ?? []).filter((n) => !n.read).length;
  const pct = profileCompletion(p);
  const summary = [p.area, p.bairro, p.education].filter(Boolean).join(" · ");
  return (
    <>
      <div className="flex justify-between gap-4 flex-wrap items-start">
        <div>
          <span className="eyebrow">Área do cidadão</span>
          <h1 className="dash-title">Olá, {p.name.split(" ")[0] || "cidadão"}.</h1>
          <p className="muted">Acompanhe oportunidades, cursos e serviços pensados para a sua jornada.</p>
        </div>
        <LogoutButton />
      </div>
      <section className="panel card mt-6 brand-banner">
        <span className="badge badge-on-brand">JORNADA DO CIDADÃO</span>
        <h2>Seu perfil abre caminhos possíveis</h2>
        <p className="max-w-[750px] leading-relaxed">
          {summary ? `Resumo: ${summary}.` : "Complete seu cadastro para receber sugestões mais alinhadas ao seu perfil."}
        </p>
        <div className="flex gap-3 flex-wrap mt-5">
          <Link to="/cidadao/oportunidades" className="btn btn-on-brand">Encontrar oportunidades</Link>
          <Link to="/cidadao/cursos" className="btn btn-on-brand">Encontrar cursos</Link>
          <Link to="/cidadao/servicos" className="btn btn-ghost-brand">Solicitar serviço</Link>
          <Link to="/cidadao/solicitacoes" className="btn btn-ghost-brand">Acompanhar solicitação</Link>
        </div>
      </section>
      <section className="np-grid four mt-6">
        <Kpi badge="PERFIL" value={`${pct}%`} label={`Seu perfil está ${pct}% completo`} />
        <Kpi badge="OPORTUNIDADES" tone="blue" value={opps.data?.length ?? 0} label="Disponíveis para você" />
        <Kpi badge="SOLICITAÇÕES" value={requests.length} label="Em sua jornada" />
        <Kpi badge="AVISOS" tone="warn" value={unread} label="Notificações não lidas" />
      </section>
      <section className="np-grid two mt-6">
        <article className="panel card">
          <div className="flex justify-between gap-3">
            <div>
              <h2 className="mt-0">Oportunidades recomendadas</h2>
              <p className="muted">Selecionadas a partir da sua área e do seu bairro.</p>
            </div>
            <Link to="/cidadao/oportunidades" className="btn btn-soft h-fit">Ver todas</Link>
          </div>
          {opps.isLoading ? <Loading /> : <OpportunityList items={recommendOpportunities(opps.data ?? [], p).slice(0, 2)} />}
        </article>
        <article className="panel card">
          <div className="flex justify-between gap-3">
            <div>
              <h2 className="mt-0">Cursos recomendados</h2>
              <p className="muted">Qualificação para seus próximos passos.</p>
            </div>
            <Link to="/cidadao/cursos" className="btn btn-soft h-fit">Ver cursos</Link>
          </div>
          {courses.isLoading ? <Loading /> : <CourseList items={(courses.data ?? []).slice(0, 2)} />}
        </article>
      </section>
      <section className="np-grid two mt-6">
        <article className="panel card">
          <h2 className="mt-0">Solicitações recentes</h2>
          <RequestList items={requests.slice(0, 2)} />
          <Link to="/cidadao/solicitacoes" className="btn btn-soft mt-4">Acompanhar solicitações</Link>
        </article>
        <article className="panel card">
          <h2 className="mt-0">Serviços públicos</h2>
          <p className="muted">Encontre atendimento e orientação para a sua jornada.</p>
          <div className="flex gap-2 flex-wrap">
            {SERVICES.slice(0, 3).map((s) => (
              <button key={s.id} className="badge blue" onClick={() => actions.openModal({ type: "service", id: s.id })}>{s.category}</button>
            ))}
          </div>
          <Link to="/cidadao/servicos" className="btn btn-green mt-5"><HandHeart /> Solicitar serviço</Link>
        </article>
      </section>
    </>
  );
}
