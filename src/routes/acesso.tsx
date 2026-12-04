import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Topbar } from "@/components/np/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-state";
import { useMe } from "@/lib/data";
import { pageHead } from "@/lib/seo";

type Search = { perfil?: "cidadao" | "gestor" | undefined; voltar?: string | undefined };
type Mode = "entrar" | "criar" | "recuperar";

export const Route = createFileRoute("/acesso")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    perfil: s["perfil"] === "gestor" ? "gestor" : s["perfil"] === "cidadao" ? "cidadao" : undefined,
    voltar: typeof s["voltar"] === "string" && s["voltar"].startsWith("/") && !s["voltar"].startsWith("//") ? s["voltar"] : undefined,
  }),
  head: () => pageHead("Entrar", "Entre ou crie sua conta no NexusPontes como Cidadão ou Gestor Público."),
  component: Access,
});

function authMessage(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login")) return "E-mail ou senha incorretos.";
  if (m.includes("email not confirmed")) return "Confirme seu e-mail pelo link que enviamos antes de entrar.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Já existe uma conta com este e-mail. Use a opção Entrar.";
  if (m.includes("password")) return "A senha não atende aos requisitos. Use pelo menos 8 caracteres, misturando letras e números.";
  if (m.includes("rate limit")) return "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.";
  return "Não foi possível concluir. Verifique os dados e tente novamente.";
}

function Access() {
  const { perfil, voltar } = Route.useSearch();
  const { auth } = useApp();
  const me = useMe();
  const navigate = useNavigate();
  const router = useRouter();
  const profile = perfil ?? "cidadao";
  const isManager = profile === "gestor";
  const title = isManager ? "Gestor Público" : "Cidadão";

  const [mode, setMode] = useState<Mode>("entrar");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agency, setAgency] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  // Signed in: go to the account's own area (or back to the page that asked for sign-in).
  useEffect(() => {
    if (!auth.session || !me.data) return;
    const home = me.data.accountType === "gestor" ? "/gestor" : "/cidadao";
    router.history.replace(voltar && voltar.startsWith(home) ? voltar : home);
  }, [auth.session, me.data, voltar, router]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setError("");
    setInfo("");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    const mail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return setError("Informe um e-mail válido.");
    if (mode === "recuperar") {
      setBusy(true);
      const { error: err } = await supabase.auth.resetPasswordForEmail(mail, { redirectTo: `${window.location.origin}/redefinir-senha` });
      setBusy(false);
      if (err) return setError(authMessage(err.message));
      return setInfo("Se houver uma conta com este e-mail, você receberá um link para criar uma nova senha.");
    }
    if (password.length < 8) return setError("A senha deve ter pelo menos 8 caracteres.");
    if (mode === "entrar") {
      setBusy(true);
      const { error: err } = await supabase.auth.signInWithPassword({ email: mail, password });
      setBusy(false);
      if (err) setError(authMessage(err.message));
      return;
    }
    if (name.trim().length < 2) return setError("Informe seu nome completo.");
    if (password !== confirm) return setError("As senhas não conferem.");
    if (isManager && agency.trim().length < 2) return setError("Informe o órgão em que você trabalha.");
    if (isManager && jobTitle.trim().length < 2) return setError("Informe o seu cargo ou função.");
    setBusy(true);
    const { data, error: err } = await supabase.auth.signUp({
      email: mail,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/acesso?perfil=${profile}`,
        data: { account_type: profile, name: name.trim(), agency: agency.trim(), job_title: jobTitle.trim() },
      },
    });
    setBusy(false);
    if (err) return setError(authMessage(err.message));
    if (!data.session) {
      setMode("entrar");
      setPassword("");
      setConfirm("");
      setInfo(
        isManager
          ? `Enviamos um link de confirmação para ${mail}. Depois de confirmar, seu acesso como gestor ainda precisa ser aprovado por um administrador.`
          : `Enviamos um link de confirmação para ${mail}. Confirme o e-mail e depois entre com sua senha.`,
      );
    }
  };

  const heading = mode === "entrar" ? "Entrar" : mode === "criar" ? "Criar conta" : "Recuperar senha";

  return (
    <>
      <Topbar />
      <main className="flex justify-center p-6 min-h-[calc(100vh-76px)]">
        <section className="panel card w-full max-w-xl self-center">
          <button className="btn btn-outline" onClick={() => navigate({ to: "/" })}><ArrowLeft /> Voltar</button>
          <span className="eyebrow block mt-6">{title}</span>
          <h1 className="text-[2.2rem]">{heading}</h1>
          {mode !== "recuperar" && (
            <div className="flex gap-2 flex-wrap mt-2" role="tablist" aria-label="Entrar ou criar conta">
              <button type="button" role="tab" aria-selected={mode === "entrar"} className={`btn ${mode === "entrar" ? "btn-primary" : "btn-soft"}`} onClick={() => switchMode("entrar")}>Já tenho conta</button>
              <button type="button" role="tab" aria-selected={mode === "criar"} className={`btn ${mode === "criar" ? "btn-primary" : "btn-soft"}`} onClick={() => switchMode("criar")}>Criar conta</button>
            </div>
          )}
          {mode === "criar" && isManager && (
            <div className="notice mt-5">Contas de gestor público são liberadas somente após aprovação de um administrador do sistema.</div>
          )}
          {mode === "recuperar" && <p className="muted">Informe o e-mail da sua conta para receber um link de nova senha.</p>}
          <form className="grid gap-4 mt-5" onSubmit={submit} noValidate>
            {mode === "criar" && (
              <div className="field">
                <label htmlFor="a-name">Nome completo</label>
                <input id="a-name" autoComplete="name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            )}
            <div className="field">
              <label htmlFor="a-email">{isManager ? "E-mail institucional" : "E-mail"}</label>
              <input id="a-email" type="email" autoComplete="email" maxLength={160} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {mode === "criar" && isManager && (
              <>
                <div className="field">
                  <label htmlFor="a-agency">Órgão</label>
                  <input id="a-agency" maxLength={120} value={agency} onChange={(e) => setAgency(e.target.value)} placeholder="Ex.: Secretaria de Desenvolvimento Econômico" />
                </div>
                <div className="field">
                  <label htmlFor="a-job">Cargo ou função</label>
                  <input id="a-job" maxLength={120} value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
                </div>
              </>
            )}
            {mode !== "recuperar" && (
              <div className="field">
                <label htmlFor="a-pass">Senha</label>
                <input id="a-pass" type="password" autoComplete={mode === "criar" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
            )}
            {mode === "criar" && (
              <div className="field">
                <label htmlFor="a-pass2">Confirmar senha</label>
                <input id="a-pass2" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </div>
            )}
            {error && <span className="field-error" role="alert">{error}</span>}
            {info && <div className="notice" role="status">{info}</div>}
            <button className="btn btn-green" type="submit" disabled={busy}>
              {busy ? "Aguarde…" : mode === "entrar" ? `Entrar como ${title}` : mode === "criar" ? "Criar conta" : "Enviar link"}
            </button>
          </form>
          <div className="grid gap-3 mt-4">
            {mode === "entrar" && <button className="btn btn-outline" onClick={() => switchMode("recuperar")}>Esqueci minha senha</button>}
            {mode === "recuperar" && <button className="btn btn-outline" onClick={() => switchMode("entrar")}>Voltar para entrar</button>}
            <button
              className="btn btn-outline"
              onClick={() => navigate({ to: "/acesso", search: { perfil: isManager ? "cidadao" : "gestor" } })}
            >
              Acessar como {isManager ? "Cidadão" : "Gestor Público"}
            </button>
          </div>
        </section>
      </main>
    </>
  );
}
