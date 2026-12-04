import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Loading } from "@/components/np/Blocks";
import { Breadcrumbs } from "@/components/np/Layout";
import { useApplications, useDataActions, useMe } from "@/lib/data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/gestor/acessos")({
  head: () => pageHead("Acessos de gestores", "Aprove ou recuse pedidos de acesso de gestores públicos."),
  component: ManagerAccess,
});

const LABEL = { pendente: "Pendente", aprovado: "Aprovado", recusado: "Recusado" } as const;
const TONE = { pendente: "warn", aprovado: "", recusado: "danger" } as const;

function ManagerAccess() {
  const me = useMe().data;
  const isAdmin = !!me?.isAdmin;
  const q = useApplications(isAdmin);
  const data = useDataActions();
  const [busy, setBusy] = useState<string | null>(null);
  if (!isAdmin) {
    return (
      <section className="panel card mt-5">
        <h1 className="mt-0">Acesso restrito</h1>
        <p className="muted">Somente administradores podem aprovar acessos de gestores.</p>
        <Link to="/gestor" className="btn btn-soft">Voltar à visão geral</Link>
      </section>
    );
  }
  const items = q.data ?? [];
  const pending = items.filter((a) => a.status === "pendente");
  const others = items.filter((a) => a.status !== "pendente");
  const review = async (id: string, approve: boolean) => {
    setBusy(id);
    await data.reviewApplication(id, approve);
    setBusy(null);
  };
  const row = (a: (typeof items)[number]) => (
    <tr key={a.id}>
      <td>{a.name || "—"}<span className="muted text-sm block">{a.email}</span></td>
      <td>{a.agency || "—"}<span className="muted text-sm block">{a.jobTitle}</span></td>
      <td>{a.date}</td>
      <td><span className={`badge ${TONE[a.status]}`}>{LABEL[a.status]}</span></td>
      <td>
        {a.userId === me?.id ? (
          <span className="muted text-sm">Sua conta</span>
        ) : (
          <div className="flex gap-2 flex-wrap">
            {a.status !== "aprovado" && <button className="btn btn-green" disabled={busy === a.id} onClick={() => review(a.id, true)}>Aprovar</button>}
            {a.status !== "recusado" && <button className="btn btn-outline" disabled={busy === a.id} onClick={() => review(a.id, false)}>{a.status === "aprovado" ? "Revogar" : "Recusar"}</button>}
          </div>
        )}
      </td>
    </tr>
  );
  const table = (list: typeof items) => (
    <table className="table">
      <thead><tr><th>Gestor</th><th>Órgão e cargo</th><th>Pedido em</th><th>Situação</th><th>Ação</th></tr></thead>
      <tbody>{list.map(row)}</tbody>
    </table>
  );
  return (
    <>
      <Breadcrumbs label="Acessos de gestores" />
      <span className="eyebrow">Administração</span>
      <h1 className="page-title">Acessos de gestores</h1>
      <p className="muted">Novos gestores criam a conta na tela de acesso e só entram na área do gestor depois da sua aprovação.</p>
      <section className="panel card table-wrap mt-5">
        <h2 className="mt-0">Pedidos pendentes</h2>
        {q.isLoading ? <Loading /> : pending.length ? table(pending) : <div className="notice">Nenhum pedido aguardando aprovação.</div>}
      </section>
      <section className="panel card table-wrap mt-5">
        <h2 className="mt-0">Gestores cadastrados</h2>
        {q.isLoading ? <Loading /> : others.length ? table(others) : <div className="notice">Nenhum gestor cadastrado ainda.</div>}
      </section>
    </>
  );
}
