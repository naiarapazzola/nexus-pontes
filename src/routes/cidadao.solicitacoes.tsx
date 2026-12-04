import { createFileRoute } from "@tanstack/react-router";
import { Loading, RequestList } from "@/components/np/Blocks";
import { Breadcrumbs } from "@/components/np/Layout";
import { useRequests } from "@/lib/data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/cidadao/solicitacoes")({
  head: () => pageHead("Minhas solicitações", "Acompanhe os protocolos das suas solicitações de serviços."),
  component: CitizenRequests,
});

function CitizenRequests() {
  const q = useRequests();
  return (
    <>
      <Breadcrumbs label="Solicitações" />
      <span className="eyebrow">Acompanhamento</span>
      <h1 className="page-title">Minhas solicitações</h1>
      <p className="muted">Acompanhe o andamento de cada protocolo.</p>
      <section className="panel card mt-5">
        {q.isLoading ? <Loading /> : <RequestList items={q.data ?? []} />}
      </section>
    </>
  );
}
