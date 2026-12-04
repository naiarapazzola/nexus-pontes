import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Loading } from "@/components/np/Blocks";
import { Breadcrumbs } from "@/components/np/Layout";
import { useApp } from "@/lib/app-state";
import { useCourses } from "@/lib/data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/gestor/qualificacao")({
  head: () => pageHead("Qualificação (gestão)", "Publique cursos e acompanhe vagas e inscrições de qualificação."),
  component: ManagerQualification,
});

function ManagerQualification() {
  const { actions } = useApp();
  const q = useCourses();
  const items = q.data ?? [];
  return (
    <>
      <Breadcrumbs label="Qualificação" />
      <div className="flex justify-between gap-4 flex-wrap items-end">
        <div>
          <span className="eyebrow">Gestão de qualificação</span>
          <h1 className="page-title">Qualificação</h1>
        </div>
        <button className="btn btn-green mb-4" onClick={() => actions.openModal({ type: "courseForm", id: null })}><Plus /> Novo curso</button>
      </div>
      <section className="np-grid two mt-5">
        {q.isLoading ? (
          <Loading />
        ) : items.length ? (
          items.map((c) => (
            <article key={c.id} className="panel card">
              <span className="badge blue">{c.area}</span>
              <h2 className="card-title">{c.name}</h2>
              <p className="muted">{c.location} · {c.modality}</p>
              <p>{c.spots} vagas disponíveis · {c.enrolledCount} {c.enrolledCount === 1 ? "inscrito" : "inscritos"}{c.level && ` · ${c.level}`}</p>
              <button className="btn btn-soft" onClick={() => actions.openModal({ type: "course", id: c.id })}>Ver detalhes</button>
            </article>
          ))
        ) : (
          <article className="panel card col-span-full">
            <h2 className="mt-0">Nenhum curso publicado</h2>
            <p className="muted">Publique o primeiro curso para abrir inscrições aos cidadãos.</p>
          </article>
        )}
      </section>
    </>
  );
}
