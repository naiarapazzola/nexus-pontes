import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Landmark, UserRound } from "lucide-react";
import { Footer, Topbar } from "@/components/np/Layout";
import { IntroOverlay, WelcomeModal } from "@/components/np/Overlays";
import { useApp, type Profile } from "@/lib/app-state";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NexusPontes · Dados do mercado de trabalho em oportunidades reais" },
      { name: "description", content: "Plataforma que conecta cidadãos, competências, qualificação e serviços públicos no Recife." },
      { property: "og:title", content: "NexusPontes · Inteligência Preditiva de Empregabilidade do Recife" },
      { property: "og:description", content: "Plataforma que conecta cidadãos, competências, qualificação e serviços públicos no Recife." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { auth, actions } = useApp();
  const navigate = useNavigate();
  const choose = (p: Profile) => {
    actions.closeWelcome();
    if (auth.session) navigate({ to: p === "gestor" ? "/gestor" : "/cidadao" });
    else navigate({ to: "/acesso", search: { perfil: p } });
  };
  return (
    <>
      <Topbar />
      <main>
        <section className="hero">
          <div>
            <span className="eyebrow">GovTech · Recife · Dados e oportunidades</span>
            <h1>Transformando dados do mercado de trabalho em oportunidades reais.</h1>
            <p className="muted">
              O NexusPontes conecta cidadãos, competências, qualificação e serviços públicos em uma jornada orientada por dados.
            </p>
            <div className="flex gap-3 flex-wrap mt-7">
              <button className="btn btn-green" onClick={() => choose("cidadao")}><UserRound /> Sou Cidadão</button>
              <button className="btn btn-primary" onClick={() => choose("gestor")}><Landmark /> Sou Gestor Público</button>
            </div>
          </div>
          <div className="hero-art">
            <span className="badge badge-on-brand">PLATAFORMA NEXUSPONTES</span>
            <h2>Dados. Inteligência. Oportunidades.</h2>
            <p className="m-0 leading-relaxed">Uma ponte entre as necessidades do território e caminhos possíveis para cidadãos e gestores públicos.</p>
          </div>
        </section>
        <section className="section">
          <span className="eyebrow">Jornada NexusPontes</span>
          <h2 className="text-[2rem] mt-2">Como a plataforma funciona?</h2>
          <div className="np-grid three mt-7">
            <article className="panel card"><span className="badge">01 · ENTENDA</span><h3>Dados do território</h3><p className="muted">Leituras sobre demandas, serviços e oportunidades do Recife.</p></article>
            <article className="panel card"><span className="badge">02 · CONECTE</span><h3>Jornadas possíveis</h3><p className="muted">Cidadãos encontram serviços e gestores visualizam cenários de atendimento.</p></article>
            <article className="panel card"><span className="badge">03 · AJA</span><h3>Decisões informadas</h3><p className="muted">Informações organizadas para apoiar ações públicas.</p></article>
          </div>
        </section>
      </main>
      <Footer />
      <WelcomeModal onChoose={choose} />
      <IntroOverlay />
    </>
  );
}
