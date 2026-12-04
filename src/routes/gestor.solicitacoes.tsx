import { createFileRoute } from "@tanstack/react-router";
import { Loading, ManagerFilters, RequestTable } from "@/components/np/Blocks";
import { Breadcrumbs } from "@/components/np/Layout";
import { useApp } from "@/lib/app-state";
import { useRequests } from "@/lib/data";
import { filterRequests } from "@/lib/np-logic";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/gestor/solicitacoes")({
  head: () => pageHead("Gestão de solicitações", "Acompanhe e atualize o status das solicitações dos cidadãos."),
  component: ManagerRequests,
});

function ManagerRequests() {
  const { state } = useApp();
  const q = useRequests();
  const items = filterRequests(q.data ?? [], state.filters);
  return (
    <>
      <Breadcrumbs label="Solicitações" />
      <span className="eyebrow">Gestão de atendimento</span>
      <h1 className="page-title">Solicitações</h1>
      <p className="muted">Abra os detalhes de uma solicitação para atualizar seu status. O cidadão é notificado automaticamente.</p>
      <ManagerFilters />
      <section className="panel card table-wrap mt-5">
        {q.isLoading ? <Loading /> : <RequestTable items={items} />}
      </section>
    </>
  );
}
