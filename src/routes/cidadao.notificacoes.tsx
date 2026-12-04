import { createFileRoute } from "@tanstack/react-router";
import { Loading } from "@/components/np/Blocks";
import { Breadcrumbs } from "@/components/np/Layout";
import { useApp } from "@/lib/app-state";
import { useDataActions, useNotifications } from "@/lib/data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/cidadao/notificacoes")({
  head: () => pageHead("Notificações", "Central de notificações do cidadão."),
  component: CitizenNotifications,
});

function CitizenNotifications() {
  const { actions } = useApp();
  const data = useDataActions();
  const q = useNotifications();
  const items = q.data ?? [];
  const unread = items.filter((n) => !n.read).length;
  return (
    <>
      <Breadcrumbs label="Notificações" />
      <div className="flex justify-between gap-4 flex-wrap items-end">
        <div>
          <span className="eyebrow">Central de avisos</span>
          <h1 className="page-title">Notificações</h1>
        </div>
        {unread > 0 && <button className="btn btn-outline mb-4" onClick={() => void data.markAllRead()}>Marcar todas como lidas</button>}
      </div>
      <section className="grid gap-3 mt-5">
        {q.isLoading && <Loading />}
        {!q.isLoading && !items.length && <div className="notice">Você ainda não tem notificações.</div>}
        {items.map((n) => (
          <article key={n.id} className={`panel card ${n.read ? "" : "unread"}`}>
            <div className="flex justify-between gap-3 flex-wrap">
              <div>
                <span className={`badge ${n.read ? "gray" : "blue"}`}>{n.read ? "Lida" : "Nova"}</span>
                <h2 className="text-[1.15rem] mb-1">{n.title}</h2>
                <p className="muted">{n.text}</p>
                <span className="text-sm">{n.date}</span>
              </div>
              <div className="flex gap-2 h-fit flex-wrap">
                <button className="btn btn-soft" onClick={() => actions.openModal({ type: "notification", id: n.id })}>Abrir detalhe</button>
                {!n.read && <button className="btn btn-outline" onClick={() => void data.markRead(n.id)}>Marcar como lida</button>}
              </div>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
