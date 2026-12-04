import { createFileRoute } from "@tanstack/react-router";
import { FilterBar, Loading } from "@/components/np/Blocks";
import { Breadcrumbs } from "@/components/np/Layout";
import { useApp } from "@/lib/app-state";
import { useCourses } from "@/lib/data";
import { filterCourses } from "@/lib/np-logic";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/cidadao/cursos")({
  head: () => pageHead("Cursos e qualificação", "Cursos de qualificação profissional no Recife."),
  component: CitizenCourses,
});

function CitizenCourses() {
  const { state, actions } = useApp();
  const courses = useCourses();
  const all = courses.data ?? [];
  const results = filterCourses(all, state.filters);
  return (
    <>
      <Breadcrumbs label="Cursos" />
      <span className="eyebrow">Qualificação</span>
      <h1 className="page-title">Cursos e qualificação</h1>
      <p className="muted">Encontre alternativas de aprendizagem para a sua jornada.</p>
      <FilterBar type="course" />
      <section className="np-grid two mt-5">
        {courses.isLoading ? (
          <Loading />
        ) : results.length ? (
          results.map((c) => (
            <article key={c.id} className="panel card">
              <span className="badge blue">{c.area}</span>
              <h2 className="card-title">{c.name}</h2>
              <p className="muted">{c.institution}</p>
              <p><strong>{c.modality}</strong>{c.duration && ` · ${c.duration}`}{c.level && ` · ${c.level}`}</p>
              <p>{c.location}{c.period && ` · ${c.period}`} · {c.spots ? `${c.spots} ${c.spots === 1 ? "vaga disponível" : "vagas disponíveis"}` : "Sem vagas disponíveis"}</p>
              <button
                className={`btn ${c.enrolled ? "btn-soft" : "btn-green"} mt-3`}
                onClick={() => actions.openModal({ type: "course", id: c.id })}
                disabled={!c.spots && !c.enrolled}
              >
                {c.enrolled ? "Inscrição realizada" : "Quero me inscrever"}
              </button>
            </article>
          ))
        ) : (
          <section className="panel card col-span-full">
            <h2>{all.length ? "Nenhum curso encontrado" : "Nenhum curso publicado ainda"}</h2>
            {all.length ? (
              <button className="btn btn-soft" onClick={actions.clearFilters}>Limpar filtros</button>
            ) : (
              <p className="muted">Novos cursos aparecerão aqui assim que forem publicados pelos gestores.</p>
            )}
          </section>
        )}
      </section>
    </>
  );
}
