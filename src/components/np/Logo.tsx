import symbol from "@/assets/np-symbol.png";

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className={`np-logo ${onDark ? "on-dark" : ""}`}>
      <img src={symbol} alt="" width={256} height={176} />
      <span>
        <span className="np-logo-name">
          Nexus<em>Pontes</em>
        </span>
        <span className="np-logo-sub">Inteligência Preditiva de Empregabilidade</span>
      </span>
    </span>
  );
}
