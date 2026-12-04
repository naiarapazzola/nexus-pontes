import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/np/Layout";
import { useApp } from "@/lib/app-state";
import { emptyProfile } from "@/lib/catalog";
import { useMe } from "@/lib/data";
import { profileCompletion } from "@/lib/np-logic";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/cidadao/perfil")({
  head: () => pageHead("Meu perfil", "Cadastro do cidadão para personalizar a jornada."),
  component: CitizenProfilePage,
});

function CitizenProfilePage() {
  const { actions } = useApp();
  const p = useMe().data?.profile ?? emptyProfile();
  const pct = profileCompletion(p);
  const rows: [string, string][] = [
    ["Nome", p.name], ["E-mail", p.email], ["Telefone", p.phone], ["Bairro", p.bairro], ["Faixa etária", p.age],
    ["Escolaridade", p.education], ["Área profissional", p.area], ["Competências", p.skills], ["Experiência", p.experience], ["Interesses", p.interests],
    ["Disponibilidade", p.availability], ["Pretensão salarial", p.salaryExpectation], ["Idiomas", p.languages],
  ];
  return (
    <>
      <Breadcrumbs label="Meu perfil" />
      <div className="flex justify-between gap-4 flex-wrap">
        <div>
          <span className="eyebrow">Meu cadastro</span>
          <h1 className="page-title">Meu perfil</h1>
          <p className="muted">Suas informações personalizam as sugestões da sua jornada.</p>
        </div>
        <button className="btn btn-green" onClick={() => actions.openModal({ type: "profileForm" })}>Atualizar meu cadastro</button>
      </div>
      <section className="panel card mt-5">
        <div className="flex justify-between gap-4 flex-wrap">
          <div>
            <h2 className="mt-0">Seu perfil está {pct}% completo</h2>
            <p className="muted">{pct < 100 ? "Complete informações para receber sugestões mais contextualizadas." : "Perfil completo — sugestões mais contextualizadas na sua jornada."}</p>
          </div>
          <button className="btn btn-soft" onClick={() => actions.openModal({ type: "profileForm" })}>Completar perfil</button>
        </div>
        <div className="progress-track mt-4" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-bar" style={{ width: `${pct}%` }} />
        </div>
      </section>
      <section className="panel card mt-5">
        <h2 className="mt-0">Resumo cadastral</h2>
        <div className="np-grid two">
          {rows.map(([k, v]) => (
            <div key={k} className="info-row">
              <strong className="text-sm">{k}</strong>
              <p className="muted m-0">{v || "Não informado"}</p>
            </div>
          ))}
        </div>
      </section>
      <aside className="notice mt-5">
        <strong>Privacidade e LGPD:</strong> seus dados ficam salvos na sua conta e são usados apenas para conectar você a oportunidades, qualificação e serviços públicos. Somente você pode ver e alterar o seu cadastro.
      </aside>
    </>
  );
}
