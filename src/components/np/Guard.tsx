import { Link, Navigate, Outlet, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { useApp, type Profile } from "@/lib/app-state";
import { useMe } from "@/lib/data";
import { Shell, Topbar, useLogout } from "./Layout";

function Centered({ children }: { children: ReactNode }) {
  return (
    <>
      <Topbar />
      <main className="flex justify-center p-6 min-h-[calc(100vh-76px)]">
        <section className="panel card w-full max-w-xl self-center">{children}</section>
      </main>
    </>
  );
}

function AccessMessage({ eyebrow, title, text, children }: { eyebrow: string; title: string; text: string; children?: ReactNode }) {
  const logout = useLogout();
  return (
    <Centered>
      <span className="eyebrow block">{eyebrow}</span>
      <h1 className="text-[2rem]">{title}</h1>
      <p className="muted">{text}</p>
      <div className="grid gap-3 mt-6">
        {children}
        <button className="btn btn-outline" onClick={logout}>Sair</button>
      </div>
    </Centered>
  );
}

/** Protects a profile area: requires a signed-in account of the matching type (and approval for managers). */
export function ProfileArea({ profile }: { profile: Profile }) {
  const { auth } = useApp();
  const me = useMe();
  const current = useRouterState({ select: (s) => s.location.pathname });
  // Freeze the first path: the guard may re-render while the redirect is in flight.
  const [path] = useState(current);

  if (!auth.ready || (auth.session && me.isLoading)) {
    return (
      <Centered>
        <p className="muted m-0" role="status">Carregando sua conta…</p>
      </Centered>
    );
  }
  if (!auth.session) {
    return <Navigate to="/acesso" search={{ perfil: profile, voltar: path }} replace />;
  }
  if (me.isError || !me.data) {
    return (
      <AccessMessage eyebrow="Conta" title="Não foi possível carregar sua conta" text="Tente novamente em alguns instantes.">
        <button className="btn btn-primary" onClick={() => void me.refetch()}>Tentar novamente</button>
      </AccessMessage>
    );
  }
  const m = me.data;
  if (profile === "gestor" && !m.isManager) {
    if (m.accountType === "cidadao") {
      return (
        <AccessMessage eyebrow="Gestor Público" title="Esta conta é de cidadão" text="A área do gestor é exclusiva para contas de gestores públicos aprovadas.">
          <Link to="/cidadao" className="btn btn-green">Ir para a área do cidadão</Link>
        </AccessMessage>
      );
    }
    if (m.application?.status === "recusado") {
      return <AccessMessage eyebrow="Gestor Público" title="Acesso não aprovado" text="Seu pedido de acesso como gestor público foi recusado pelo administrador. Em caso de dúvida, procure o responsável pelo sistema no seu órgão." />;
    }
    return (
      <AccessMessage
        eyebrow="Gestor Público"
        title="Aguardando aprovação"
        text="Seu pedido de acesso foi recebido. Assim que um administrador aprovar sua conta, a área do gestor será liberada."
      >
        <button className="btn btn-primary" onClick={() => void me.refetch()}>Verificar novamente</button>
      </AccessMessage>
    );
  }
  if (profile === "cidadao" && m.accountType === "gestor") {
    return (
      <AccessMessage eyebrow="Cidadão" title="Esta conta é de gestor público" text="A área do cidadão é exclusiva para contas de cidadãos.">
        <Link to="/gestor" className="btn btn-primary">Ir para a área do gestor</Link>
      </AccessMessage>
    );
  }
  return (
    <Shell profile={profile} isAdmin={m.isAdmin}>
      <Outlet />
    </Shell>
  );
}
