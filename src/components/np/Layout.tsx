import { Link, useNavigate, useRouterState, type LinkProps } from "@tanstack/react-router";
import {
  Bell, BriefcaseBusiness, Building2, ClipboardList, FileText, GraduationCap, HandHeart, History, House,
  LayoutDashboard, Lightbulb, LogOut, Map, Menu, Moon, ShieldCheck, Sun, UserRound, ZapOff, type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { useApp, type Profile } from "@/lib/app-state";
import { useMe, useNotifications } from "@/lib/data";
import { Logo } from "./Logo";

export type NavLink = { to: NonNullable<LinkProps["to"]>; icon: LucideIcon; label: string; exact?: boolean };

export const citizenLinks: NavLink[] = [
  { to: "/cidadao", icon: House, label: "Início", exact: true },
  { to: "/cidadao/perfil", icon: UserRound, label: "Meu perfil" },
  { to: "/cidadao/oportunidades", icon: BriefcaseBusiness, label: "Oportunidades" },
  { to: "/cidadao/cursos", icon: GraduationCap, label: "Cursos" },
  { to: "/cidadao/servicos", icon: HandHeart, label: "Serviços" },
  { to: "/cidadao/solicitacoes", icon: ClipboardList, label: "Solicitações" },
  { to: "/cidadao/notificacoes", icon: Bell, label: "Notificações" },
  { to: "/cidadao/historico", icon: History, label: "Meu histórico" },
];

export const managerLinks: NavLink[] = [
  { to: "/gestor", icon: LayoutDashboard, label: "Visão geral", exact: true },
  { to: "/gestor/mapa", icon: Map, label: "Mapa de oportunidades" },
  { to: "/gestor/solicitacoes", icon: ClipboardList, label: "Solicitações" },
  { to: "/gestor/oportunidades", icon: BriefcaseBusiness, label: "Oportunidades" },
  { to: "/gestor/qualificacao", icon: GraduationCap, label: "Qualificação" },
  { to: "/gestor/relatorios", icon: FileText, label: "Relatórios" },
  { to: "/gestor/insights", icon: Lightbulb, label: "Insights" },
  { to: "/gestor/perfil", icon: Building2, label: "Perfil institucional" },
];

export const adminLink: NavLink = { to: "/gestor/acessos", icon: ShieldCheck, label: "Acessos de gestores" };

export function linksFor(profile: Profile, isAdmin: boolean): NavLink[] {
  if (profile === "cidadao") return citizenLinks;
  return isAdmin ? [...managerLinks, adminLink] : managerLinks;
}

export function Topbar() {
  const { state, auth, actions } = useApp();
  const me = useMe();
  const notifications = useNotifications();
  const signedIn = !!auth.session;
  const isManager = me.data?.accountType === "gestor";
  // Pending managers have no area to link to yet.
  const showInbox = !!me.data && (!isManager || me.data.isManager);
  const unread = (notifications.data ?? []).filter((n) => !n.read).length;
  return (
    <header className="topbar">
      <Link to="/" className="logo-button" aria-label="Ir para a página inicial">
        <Logo />
      </Link>
      <div className="top-actions flex gap-2 items-center">
        {signedIn && showInbox && (
          <Link
            to={isManager ? "/gestor/solicitacoes" : "/cidadao/notificacoes"}
            className="btn btn-soft"
            aria-label={isManager ? "Abrir solicitações" : "Abrir notificações"}
          >
            <Bell />
            <span className="hidden sm:inline">{isManager ? "Solicitações" : "Notificações"}</span>
            {!isManager && unread > 0 && <span className="badge">{unread}</span>}
          </Link>
        )}
        <button type="button" className="btn btn-soft" onClick={actions.toggleTheme} aria-label="Alternar aparência">
          {state.theme === "light" ? <Sun /> : <Moon />} Aparência
        </button>
        <button type="button" className="btn btn-soft desktop-only" onClick={actions.toggleReduce} aria-pressed={state.reduce}>
          <ZapOff /> Reduzir animações
        </button>
        {signedIn && showInbox && (
          <button type="button" className="btn btn-soft mobile-menu" onClick={() => actions.openModal({ type: "menu" })} aria-label="Abrir navegação">
            <Menu />
          </button>
        )}
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="section site-footer">
      <div className="np-grid three">
        <section>
          <h2 className="footer-brand">NexusPontes</h2>
          <p>Inteligência Preditiva de Empregabilidade do Recife</p>
        </section>
        <section>
          <h2>Informação responsável</h2>
          <p className="leading-relaxed">Seus dados são usados apenas para conectar você a oportunidades, qualificação e serviços públicos, conforme a LGPD.</p>
        </section>
        <section>
          <h2>Projeto acadêmico</h2>
          <p className="font-semibold">Projeto: Observatório de Emprego e Renda do Recife</p>
        </section>
      </div>
    </footer>
  );
}

export function useLogout() {
  const { actions } = useApp();
  const navigate = useNavigate();
  return () => {
    // Leave the protected area first so its guard doesn't redirect to the access screen.
    void navigate({ to: "/", replace: true }).then(() => actions.logout());
  };
}

function SideNav({ links, label }: { links: NavLink[]; label: string }) {
  const { actions } = useApp();
  const logout = useLogout();
  return (
    <aside className="side">
      <Link to="/" className="logo-button" aria-label="Página inicial">
        <Logo />
      </Link>
      <nav aria-label={label}>
        {links.map(({ to, icon: Icon, label: l, exact }) => (
          <Link
            key={to}
            to={to}
            className="nav-button"
            activeProps={{ className: "nav-button active" }}
            activeOptions={{ exact: !!exact }}
          >
            <Icon /> {l}
          </Link>
        ))}
      </nav>
      <div className="mt-auto">
        <button className="nav-button" onClick={actions.toggleReduce}>
          <ZapOff /> Reduzir animações
        </button>
        <button className="nav-button" onClick={logout}>
          <LogOut /> Sair
        </button>
      </div>
    </aside>
  );
}

export function Shell({ profile, isAdmin, children }: { profile: Profile; isAdmin: boolean; children: ReactNode }) {
  return (
    <div className="shell">
      <SideNav links={linksFor(profile, isAdmin)} label={profile === "gestor" ? "Navegação do gestor" : "Navegação do cidadão"} />
      <div className="min-w-0">
        <Topbar />
        <main className="view">{children}</main>
        <Footer />
      </div>
    </div>
  );
}

export function Breadcrumbs({ label }: { label: string }) {
  const path = useCurrentPath();
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link to={path.startsWith("/gestor") ? "/gestor" : "/cidadao"}>Início</Link>
      <span>/</span>
      <span>{label}</span>
    </nav>
  );
}

export function LogoutButton() {
  const logout = useLogout();
  return (
    <button className="btn btn-outline" onClick={logout}>
      <LogOut /> Sair
    </button>
  );
}

export function useCurrentPath() {
  return useRouterState({ select: (s) => s.location.pathname });
}
