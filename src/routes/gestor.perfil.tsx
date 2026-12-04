import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/np/Layout";
import { useMe } from "@/lib/data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/gestor/perfil")({
  head: () => pageHead("Perfil institucional", "Informações institucionais do gestor público."),
  component: ManagerProfile,
});

function ManagerProfile() {
  const me = useMe().data;
  const a = me?.application;
  return (
    <>
      <Breadcrumbs label="Perfil institucional" />
      <span className="eyebrow">Informação institucional</span>
      <h1 className="page-title">Perfil institucional</h1>
      <section className="panel card mt-5">
        <div className="np-grid two">
          <div><strong>Gestor</strong><p className="muted">{a?.name || me?.profile.name || "—"}</p></div>
          <div><strong>Órgão</strong><p className="muted">{a?.agency || "—"}</p></div>
          <div><strong>Cargo ou função</strong><p className="muted">{a?.jobTitle || "—"}</p></div>
          <div><strong>Contato</strong><p className="muted">{a?.email || me?.profile.email || "—"}</p></div>
          <div><strong>Território</strong><p className="muted">Recife</p></div>
          <div><strong>Perfil de acesso</strong><p className="muted">{me?.isAdmin ? "Administrador e gestor" : "Gestor"}</p></div>
        </div>
      </section>
    </>
  );
}
