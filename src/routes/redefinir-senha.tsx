import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Topbar } from "@/components/np/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-state";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/redefinir-senha")({
  head: () => pageHead("Nova senha", "Crie uma nova senha para a sua conta NexusPontes."),
  component: ResetPassword,
});

function ResetPassword() {
  const { auth, actions } = useApp();
  const navigate = useNavigate();
  const [isRecovery, setIsRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setIsRecovery(true);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setIsRecovery(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError("A senha deve ter pelo menos 8 caracteres.");
    if (password !== confirm) return setError("As senhas não conferem.");
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) return setError("Não foi possível salvar a nova senha. Solicite um novo link e tente novamente.");
    actions.toast("Senha atualizada.");
    navigate({ to: "/acesso" });
  };

  const ready = auth.ready && auth.session && isRecovery;
  return (
    <>
      <Topbar />
      <main className="flex justify-center p-6 min-h-[calc(100vh-76px)]">
        <section className="panel card w-full max-w-xl self-center">
          <span className="eyebrow block">Minha conta</span>
          <h1 className="text-[2.2rem]">Criar nova senha</h1>
          {!auth.ready ? (
            <p className="muted" role="status">Verificando o link…</p>
          ) : !ready ? (
            <>
              <p className="muted">Este link é inválido ou expirou. Solicite um novo link na tela de acesso.</p>
              <button className="btn btn-primary mt-4" onClick={() => navigate({ to: "/acesso" })}>Ir para o acesso</button>
            </>
          ) : (
            <form className="grid gap-4 mt-5" onSubmit={submit} noValidate>
              <div className="field">
                <label htmlFor="r-pass">Nova senha</label>
                <input id="r-pass" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="r-pass2">Confirmar nova senha</label>
                <input id="r-pass2" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </div>
              {error && <span className="field-error" role="alert">{error}</span>}
              <button className="btn btn-green" type="submit" disabled={busy}>{busy ? "Salvando…" : "Salvar nova senha"}</button>
            </form>
          )}
        </section>
      </main>
    </>
  );
}
