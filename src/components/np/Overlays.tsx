import { useNavigate } from "@tanstack/react-router";
import { Download, Pencil, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useApp } from "@/lib/app-state";
import {
  FILTER_AREAS, FILTER_MODALITIES, FILTER_REGIONS, REQUEST_STATUSES, SERVICES, emptyProfile,
  type CitizenProfile, type RequestStatus,
} from "@/lib/catalog";
import {
  useCourses, useDataActions, useEnrollments, useMe, useNotifications, useOpportunities, useRequests,
  type CourseInput, type OpportunityInput,
} from "@/lib/data";
import { filterRequests, indicators, inPeriod, requestSeries, requestStage, statusClass, toCsv } from "@/lib/np-logic";
import { Chart, RequestTable } from "./Blocks";
import { linksFor, useCurrentPath, useLogout } from "./Layout";
import { Logo } from "./Logo";
import { useRegionStats } from "./MapBoard";

function ModalFrame({ eyebrow, title, children, labelledBy = "modal-title" }: { eyebrow?: string; title: string; children: ReactNode; labelledBy?: string }) {
  const { actions } = useApp();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) actions.closeModal();
      }}
    >
      <section className="modal" ref={ref} tabIndex={-1}>
        <div className="flex justify-between gap-4 items-start">
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h2 id={labelledBy}>{title}</h2>
          </div>
          <button className="btn btn-outline" onClick={actions.closeModal} aria-label="Fechar">
            <X />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

const useIsManagerArea = () => useCurrentPath().startsWith("/gestor");

function ServiceForm({ id }: { id: string }) {
  const { actions } = useApp();
  const data = useDataActions();
  const navigate = useNavigate();
  const s = SERVICES.find((x) => x.id === id);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!s) return null;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const text = note.trim();
    if (text.length < 5) return setError("Descreva sua necessidade com pelo menos 5 caracteres.");
    if (text.length > 500) return setError("A mensagem deve ter no máximo 500 caracteres.");
    setBusy(true);
    const protocol = await data.submitRequest(s.id, text);
    setBusy(false);
    if (protocol) {
      actions.closeModal();
      navigate({ to: "/cidadao/solicitacoes" });
    }
  };
  return (
    <ModalFrame eyebrow="Formulário de solicitação" title="Solicitar serviço">
      <p className="muted">{s.name} · {s.agency}</p>
      <form onSubmit={submit} className="grid gap-4 mt-4" noValidate>
        <div className="field">
          <label htmlFor="service-note">Mensagem ou necessidade</label>
          <textarea
            id="service-note"
            required
            maxLength={500}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setError("");
            }}
            placeholder="Descreva sua necessidade."
            aria-invalid={!!error}
          />
          {error && <span className="field-error" role="alert">{error}</span>}
        </div>
        <button className="btn btn-green" type="submit" disabled={busy}>{busy ? "Enviando…" : "Confirmar solicitação"}</button>
      </form>
    </ModalFrame>
  );
}

function ProfileForm() {
  const me = useMe();
  const data = useDataActions();
  const { actions } = useApp();
  const [form, setForm] = useState<CitizenProfile>(() => ({ ...(me.data?.profile ?? emptyProfile()) }));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof CitizenProfile) => (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()])) as CitizenProfile;
    if (!trimmed.name) return setError("Informe seu nome.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.email)) return setError("Informe um e-mail válido.");
    setBusy(true);
    const ok = await data.saveProfile(trimmed);
    setBusy(false);
    if (ok) actions.closeModal();
  };
  const fields: [keyof CitizenProfile, string, string?][] = [
    ["name", "Nome"],
    ["email", "E-mail para contato", "email"],
    ["phone", "Telefone", "tel"],
    ["bairro", "Bairro"],
    ["age", "Faixa etária"],
    ["education", "Escolaridade"],
    ["area", "Área profissional"],
    ["skills", "Competências"],
    ["experience", "Experiência"],
    ["availability", "Disponibilidade"],
    ["salaryExpectation", "Pretensão salarial"],
    ["languages", "Idiomas"],
  ];
  return (
    <ModalFrame eyebrow="Meu cadastro" title="Atualizar meu cadastro">
      <form onSubmit={submit} className="np-grid two gap-4 mt-4" noValidate>
        {fields.map(([k, label, type]) => (
          <div className="field" key={k}>
            <label htmlFor={`p-${k}`}>{label}</label>
            <input
              id={`p-${k}`}
              type={type ?? "text"}
              maxLength={120}
              value={form[k]}
              onChange={set(k)}
              list={k === "bairro" ? "bairros" : k === "area" ? "areas" : undefined}
            />
          </div>
        ))}
        <datalist id="bairros">{FILTER_REGIONS.filter((r) => r !== "Todo o Recife").map((r) => <option key={r} value={r} />)}</datalist>
        <datalist id="areas">{FILTER_AREAS.map((r) => <option key={r} value={r} />)}</datalist>
        <div className="field col-span-full">
          <label htmlFor="p-interest">Interesses profissionais</label>
          <input id="p-interest" maxLength={160} value={form.interests} onChange={set("interests")} />
        </div>
        {error && <span className="field-error col-span-full" role="alert">{error}</span>}
        <button className="btn btn-green col-span-full" type="submit" disabled={busy}>{busy ? "Salvando…" : "Salvar alterações"}</button>
      </form>
    </ModalFrame>
  );
}

function RequestDetail({ id }: { id: string }) {
  const { actions } = useApp();
  const data = useDataActions();
  const isManager = useIsManagerArea();
  const r = (useRequests().data ?? []).find((x) => x.id === id);
  const [next, setNext] = useState<RequestStatus>(r?.status ?? "Recebida");
  const [busy, setBusy] = useState(false);
  if (!r) return null;
  const stages = ["Solicitação recebida", "Documentação analisada", "Em atendimento", "Concluída"];
  const current = requestStage(r.status);
  return (
    <ModalFrame eyebrow="Solicitação" title={r.protocol}>
      <p><strong>{r.service}</strong></p>
      <p className="muted">{r.agency} · registrada em {r.date}</p>
      {isManager && <p className="muted">Cidadão: {r.citizenName || "—"}{r.bairro ? ` · ${r.bairro}` : ""}</p>}
      <span className={`badge ${statusClass(r.status)}`}>{r.status}</span>
      <p className="mt-4">
        <strong>Última atualização:</strong> {r.updated}
        <br />
        <strong>Prazo estimado:</strong> {r.deadline}
      </p>
      {r.note && <p><strong>Mensagem:</strong> <span className="muted">{r.note}</span></p>}
      {isManager && (
        <div className="panel card mt-4">
          <div className="field">
            <label htmlFor="req-status">Atualizar status</label>
            <select id="req-status" value={next} onChange={(e) => setNext(e.target.value as RequestStatus)}>
              {REQUEST_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <button
            className="btn btn-primary mt-3"
            disabled={next === r.status || busy}
            onClick={async () => {
              setBusy(true);
              await data.updateRequestStatus(r.id, next);
              setBusy(false);
            }}
          >
            Salvar status
          </button>
        </div>
      )}
      <h3>Linha do tempo</h3>
      <div className="timeline">
        {stages.map((s, i) => (
          <div key={s} className={`timeline-item ${i > current ? "future" : ""}`}>
            <strong>{s}</strong>
            <p className="muted m-0">{i <= current ? "Etapa registrada." : "Etapa ainda não alcançada."}</p>
          </div>
        ))}
      </div>
      <button className="btn btn-soft" onClick={actions.closeModal}>Voltar</button>
    </ModalFrame>
  );
}

function slug(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-");
}

function ReportDetail({ title }: { title: string }) {
  const { state, actions } = useApp();
  const f = state.filters;
  const now = new Date();
  const allRequests = useRequests().data ?? [];
  const opps = useOpportunities().data ?? [];
  const courses = useCourses().data ?? [];
  const enrollments = (useEnrollments().data ?? []).filter((e) => inPeriod(e.createdAt, f.period, now));
  const regions = useRegionStats();
  const reqs = filterRequests(allRequests, f, now);
  const i = indicators(reqs, opps.length, enrollments.length);
  const filtersText = `${f.region || "Todas as regiões"} · ${f.category || "Todas as categorias"} · ${f.status || "Todos os status"}`;

  let head: string[];
  let body: (string | number)[][];
  let conclusion: string;
  if (title === "Relatório territorial") {
    head = ["Região", "Oportunidades", "Cursos", "Solicitações", "Demanda por qualificação"];
    body = regions.map((r) => [r.name, r.opportunities, r.courses, r.requests, r.demand]);
    const busiest = [...regions].sort((a, b) => b.requests - a.requests)[0];
    conclusion = busiest && busiest.requests ? `${busiest.name} concentra o maior número de solicitações no período (${busiest.requests}).` : "Ainda não há solicitações registradas no período selecionado.";
  } else if (title === "Relatório de oportunidades") {
    head = ["Função", "Organização", "Região", "Área", "Modalidade", "Publicação"];
    body = opps.filter((o) => !f.region || o.region === f.region).map((o) => [o.role, o.org, o.region, o.area, o.modality, o.date]);
    conclusion = `${body.length} ${body.length === 1 ? "oportunidade publicada" : "oportunidades publicadas"} no recorte selecionado.`;
  } else if (title === "Relatório de qualificação") {
    head = ["Curso", "Instituição", "Local", "Vagas", "Inscritos", "Disponíveis"];
    body = courses.filter((c) => !f.region || c.location === f.region).map((c) => [c.name, c.institution, c.location, c.totalSpots, c.enrolledCount, c.spots]);
    conclusion = `${enrollments.length} ${enrollments.length === 1 ? "inscrição registrada" : "inscrições registradas"} em cursos no período.`;
  } else {
    head = ["Protocolo", "Cidadão", "Bairro", "Serviço", "Órgão", "Status", "Registrada em", "Última atualização"];
    body = reqs.map((r) => [r.protocol, r.citizenName, r.bairro, r.service, r.agency, r.status, r.date, r.updated]);
    conclusion = reqs.length
      ? `No período, ${i.received} ${i.received === 1 ? "solicitação foi recebida" : "solicitações foram recebidas"} e ${i.completed} ${i.completed === 1 ? "foi concluída" : "foram concluídas"} (taxa de conclusão ${i.rate}).`
      : "Ainda não há solicitações registradas no recorte selecionado.";
  }

  const exportCsv = () => {
    const rows: (string | number)[][] = [
      [title],
      ["Período", f.period],
      ["Filtros", filtersText],
      [],
      ["Indicador", "Valor"],
      ["Recebidas", i.received],
      ["Concluídas", i.completed],
      ["Pendentes", i.pending],
      ["Taxa de conclusão", i.rate],
      [],
      head,
      ...body,
    ];
    const blob = new Blob(["\ufeff" + toCsv(rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug(title)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    actions.toast("Relatório exportado em CSV.");
  };
  return (
    <ModalFrame eyebrow="Relatório" title={title}>
      <p><strong>Período:</strong> {f.period}</p>
      <p><strong>Filtros aplicados:</strong> {filtersText}</p>
      <div className="np-grid three">
        <div className="panel card"><strong>Recebidas</strong><p className="muted">{i.received}</p></div>
        <div className="panel card"><strong>Concluídas</strong><p className="muted">{i.completed}</p></div>
        <div className="panel card"><strong>Taxa</strong><p className="muted">{i.rate}</p></div>
      </div>
      <div className="mt-5"><Chart values={requestSeries(reqs, f.period, now)} /></div>
      <div className="table-wrap mt-5">
        {head[0] === "Protocolo" ? (
          <RequestTable items={reqs.slice(0, 3)} />
        ) : body.length ? (
          <table className="table">
            <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{body.slice(0, 5).map((r, k) => <tr key={k}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody>
          </table>
        ) : (
          <div className="notice">Nenhum registro no recorte selecionado.</div>
        )}
      </div>
      <p className="notice mt-5">Conclusão descritiva: {conclusion}</p>
      <div className="flex gap-3 flex-wrap mt-4">
        <button className="btn btn-primary" onClick={actions.closeModal}>Fechar visualização</button>
        <button className="btn btn-outline" onClick={exportCsv}><Download /> Exportar relatório</button>
      </div>
    </ModalFrame>
  );
}

function MenuModal() {
  const { actions } = useApp();
  const navigate = useNavigate();
  const logout = useLogout();
  const me = useMe();
  const links = linksFor(useIsManagerArea() ? "gestor" : "cidadao", !!me.data?.isAdmin);
  return (
    <ModalFrame title="Navegação">
      <div className="grid gap-2 mt-5">
        {links.map(({ to, label, icon: Icon }) => (
          <button
            key={String(to)}
            className="btn btn-soft"
            onClick={() => {
              actions.closeModal();
              navigate({ to });
            }}
          >
            <Icon /> {label}
          </button>
        ))}
        <button
          className="btn btn-outline"
          onClick={() => {
            actions.closeModal();
            logout();
          }}
        >
          Sair
        </button>
      </div>
    </ModalFrame>
  );
}

function OpportunityDetail({ id }: { id: string }) {
  const { actions } = useApp();
  const data = useDataActions();
  const isManager = useIsManagerArea();
  const o = (useOpportunities().data ?? []).find((x) => x.id === id);
  const logged = useRef(false);
  useEffect(() => {
    if (o && !isManager && !logged.current) {
      logged.current = true;
      data.logHistory(`Visualizou a oportunidade ${o.role}.`);
    }
  }, [o, isManager, data]);
  if (!o) return null;
  return (
    <ModalFrame eyebrow="Oportunidade" title={o.role}>
      <p className="muted">{o.org} · {o.region} · {o.modality}</p>
      <div className="grid gap-3">
        {o.salary && <p className="m-0"><strong>Faixa salarial:</strong> {o.salary}</p>}
        {o.education && <p className="m-0"><strong>Escolaridade:</strong> {o.education}</p>}
        {o.experience && <p className="m-0"><strong>Experiência:</strong> {o.experience}</p>}
        {o.requirements && <p className="m-0"><strong>Requisitos:</strong> {o.requirements}</p>}
        <p className="m-0 muted text-sm">Publicada em {o.date}</p>
      </div>
      {isManager ? (
        <div className="flex gap-3 flex-wrap mt-4">
          <button className="btn btn-primary" onClick={() => actions.openModal({ type: "opportunityForm", id: o.id })}><Pencil /> Editar</button>
          <button
            className="btn btn-outline"
            onClick={async () => {
              if (!window.confirm(`Remover a oportunidade "${o.role}"?`)) return;
              if (await data.deleteOpportunity(o.id)) actions.closeModal();
            }}
          >
            <Trash2 /> Remover
          </button>
        </div>
      ) : (
        <button className="btn btn-primary mt-4" onClick={actions.closeModal}>Voltar ao catálogo</button>
      )}
    </ModalFrame>
  );
}

function SelectField({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}

function TextField({ id, label, value, onChange, max = 120, type = "text", full = false }: { id: string; label: string; value: string; onChange: (v: string) => void; max?: number; type?: string; full?: boolean }) {
  return (
    <div className={`field ${full ? "col-span-full" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function OpportunityForm({ id }: { id: string | null }) {
  const { actions } = useApp();
  const data = useDataActions();
  const all = useOpportunities().data ?? [];
  const existing = id ? all.find((x) => x.id === id) : undefined;
  const [f, setF] = useState<OpportunityInput>(() => ({
    role: existing?.role ?? "", org: existing?.org ?? "", region: existing?.region ?? FILTER_REGIONS[0]!, area: existing?.area ?? FILTER_AREAS[0]!,
    modality: existing?.modality ?? FILTER_MODALITIES[0]!, salary: existing?.salary ?? "", education: existing?.education ?? "",
    experience: existing?.experience ?? "", requirements: existing?.requirements ?? "",
  }));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof OpportunityInput) => (v: string) => setF({ ...f, [k]: v });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const t = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()])) as OpportunityInput;
    if (t.role.length < 2) return setError("Informe a função da oportunidade.");
    if (t.org.length < 2) return setError("Informe a organização.");
    setBusy(true);
    const ok = await data.saveOpportunity(id, t);
    setBusy(false);
    if (ok) actions.closeModal();
  };
  return (
    <ModalFrame eyebrow="Gestão de oportunidades" title={id ? "Editar oportunidade" : "Nova oportunidade"}>
      <form onSubmit={submit} className="np-grid two gap-4 mt-4" noValidate>
        <TextField id="o-role" label="Função" value={f.role} onChange={set("role")} />
        <TextField id="o-org" label="Organização" value={f.org} onChange={set("org")} />
        <SelectField id="o-region" label="Região" value={f.region} options={FILTER_REGIONS} onChange={set("region")} />
        <SelectField id="o-area" label="Área" value={f.area} options={FILTER_AREAS} onChange={set("area")} />
        <SelectField id="o-mod" label="Modalidade" value={f.modality} options={FILTER_MODALITIES} onChange={set("modality")} />
        <TextField id="o-salary" label="Faixa salarial" value={f.salary} onChange={set("salary")} />
        <TextField id="o-edu" label="Escolaridade" value={f.education} onChange={set("education")} />
        <TextField id="o-exp" label="Experiência" value={f.experience} onChange={set("experience")} />
        <TextField id="o-req" label="Requisitos" value={f.requirements} onChange={set("requirements")} max={300} full />
        {error && <span className="field-error col-span-full" role="alert">{error}</span>}
        <button className="btn btn-green col-span-full" type="submit" disabled={busy}>{busy ? "Salvando…" : id ? "Salvar alterações" : "Publicar oportunidade"}</button>
      </form>
    </ModalFrame>
  );
}

function CourseForm({ id }: { id: string | null }) {
  const { actions } = useApp();
  const data = useDataActions();
  const all = useCourses().data ?? [];
  const existing = id ? all.find((x) => x.id === id) : undefined;
  const [f, setF] = useState(() => ({
    name: existing?.name ?? "", institution: existing?.institution ?? "", modality: existing?.modality ?? FILTER_MODALITIES[0]!,
    duration: existing?.duration ?? "", level: existing?.level ?? "Inicial", location: existing?.location ?? FILTER_REGIONS[0]!,
    period: existing?.period ?? "", area: existing?.area ?? FILTER_AREAS[0]!, spots: String(existing?.totalSpots ?? 20),
  }));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const spots = Number(f.spots);
    const t: CourseInput = {
      name: f.name.trim(), institution: f.institution.trim(), modality: f.modality, duration: f.duration.trim(), level: f.level,
      location: f.location, period: f.period.trim(), area: f.area, spots,
    };
    if (t.name.length < 2) return setError("Informe o nome do curso.");
    if (t.institution.length < 2) return setError("Informe a instituição.");
    if (!Number.isInteger(spots) || spots < 0 || spots > 10000) return setError("Informe um número de vagas entre 0 e 10.000.");
    if (existing && spots < existing.enrolledCount) return setError(`Já existem ${existing.enrolledCount} inscritos; o total de vagas não pode ser menor.`);
    setBusy(true);
    const ok = await data.saveCourse(id, t);
    setBusy(false);
    if (ok) actions.closeModal();
  };
  return (
    <ModalFrame eyebrow="Gestão de qualificação" title={id ? "Editar curso" : "Novo curso"}>
      <form onSubmit={submit} className="np-grid two gap-4 mt-4" noValidate>
        <TextField id="c-name" label="Nome do curso" value={f.name} onChange={set("name")} />
        <TextField id="c-inst" label="Instituição" value={f.institution} onChange={set("institution")} />
        <SelectField id="c-mod" label="Modalidade" value={f.modality} options={FILTER_MODALITIES} onChange={set("modality")} />
        <SelectField id="c-area" label="Área" value={f.area} options={FILTER_AREAS} onChange={set("area")} />
        <SelectField id="c-loc" label="Local" value={f.location} options={FILTER_REGIONS} onChange={set("location")} />
        <SelectField id="c-level" label="Nível" value={f.level} options={["Inicial", "Intermediário", "Avançado"]} onChange={set("level")} />
        <TextField id="c-dur" label="Duração (ex.: 40 horas)" value={f.duration} onChange={set("duration")} />
        <TextField id="c-per" label="Turno (ex.: Noite)" value={f.period} onChange={set("period")} />
        <TextField id="c-spots" label="Total de vagas" type="number" value={f.spots} onChange={set("spots")} />
        {error && <span className="field-error col-span-full" role="alert">{error}</span>}
        <button className="btn btn-green col-span-full" type="submit" disabled={busy}>{busy ? "Salvando…" : id ? "Salvar alterações" : "Publicar curso"}</button>
      </form>
    </ModalFrame>
  );
}

function CourseDetail({ id }: { id: string }) {
  const { actions } = useApp();
  const data = useDataActions();
  const isManager = useIsManagerArea();
  const c = (useCourses().data ?? []).find((x) => x.id === id);
  const [busy, setBusy] = useState(false);
  if (!c) return null;
  return (
    <ModalFrame eyebrow="Curso" title={c.name}>
      <p className="muted">{c.institution} · {c.location}</p>
      <p><strong>Modalidade:</strong> {c.modality}{c.duration && <> · <strong>Duração:</strong> {c.duration}</>}</p>
      <p>{c.period && <><strong>Turno:</strong> {c.period} · </>}<strong>Vagas disponíveis:</strong> {c.spots}</p>
      {isManager ? (
        <>
          <p className="muted">{c.enrolledCount} {c.enrolledCount === 1 ? "inscrito" : "inscritos"} de {c.totalSpots} vagas.</p>
          <div className="flex gap-3 flex-wrap mt-4">
            <button className="btn btn-primary" onClick={() => actions.openModal({ type: "courseForm", id: c.id })}><Pencil /> Editar</button>
            <button
              className="btn btn-outline"
              onClick={async () => {
                if (!window.confirm(`Remover o curso "${c.name}"? As inscrições também serão removidas.`)) return;
                if (await data.deleteCourse(c.id)) actions.closeModal();
              }}
            >
              <Trash2 /> Remover
            </button>
          </div>
        </>
      ) : c.enrolled ? (
        <>
          <div className="notice">Sua inscrição neste curso está confirmada.</div>
          <button className="btn btn-soft mt-4" onClick={actions.closeModal}>Fechar</button>
        </>
      ) : c.spots <= 0 ? (
        <>
          <div className="notice">Este curso está sem vagas disponíveis no momento.</div>
          <button className="btn btn-soft mt-4" onClick={actions.closeModal}>Fechar</button>
        </>
      ) : (
        <button
          className="btn btn-green mt-4"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const ok = await data.enrollCourse(c.id);
            setBusy(false);
            if (ok) actions.closeModal();
          }}
        >
          {busy ? "Confirmando…" : "Confirmar inscrição"}
        </button>
      )}
    </ModalFrame>
  );
}

function NotificationDetail({ id }: { id: string }) {
  const { actions } = useApp();
  const data = useDataActions();
  const n = (useNotifications().data ?? []).find((x) => x.id === id);
  const unread = !!n && !n.read;
  useEffect(() => {
    if (unread) void data.markRead(id, true);
  }, [unread, id, data]);
  if (!n) return null;
  return (
    <ModalFrame eyebrow="Notificação" title={n.title}>
      <p>{n.text}</p>
      <p className="muted">{n.date}</p>
      <button className="btn btn-primary" onClick={actions.closeModal}>Entendi</button>
    </ModalFrame>
  );
}

function RegionDetail({ name }: { name: string }) {
  const { actions } = useApp();
  const r = useRegionStats().find((x) => x.name === name);
  if (!r) return null;
  return (
    <ModalFrame eyebrow="Mapa do território" title={r.name}>
      <div className="np-grid two mt-4">
        <div className="panel card"><strong>Oportunidades</strong><p className="muted">{r.opportunities}</p></div>
        <div className="panel card"><strong>Solicitações</strong><p className="muted">{r.requests}</p></div>
        <div className="panel card"><strong>Cursos disponíveis</strong><p className="muted">{r.courses}</p></div>
        <div className="panel card"><strong>Demanda por qualificação</strong><p className="muted">{r.demand}</p></div>
      </div>
      <button className="btn btn-soft mt-5" onClick={actions.closeModal}>Fechar painel</button>
    </ModalFrame>
  );
}

export function ModalHost() {
  const { state } = useApp();
  const m = state.modal;
  if (!m) return null;
  switch (m.type) {
    case "opportunity":
      return <OpportunityDetail key={m.id} id={m.id} />;
    case "opportunityForm":
      return <OpportunityForm key={m.id ?? "new"} id={m.id} />;
    case "course":
      return <CourseDetail key={m.id} id={m.id} />;
    case "courseForm":
      return <CourseForm key={m.id ?? "new"} id={m.id} />;
    case "service": {
      const s = SERVICES.find((x) => x.id === m.id);
      if (!s) return null;
      return <ServiceDetail id={s.id} />;
    }
    case "serviceForm":
      return <ServiceForm key={m.id} id={m.id} />;
    case "request":
      return <RequestDetail key={m.id} id={m.id} />;
    case "notification":
      return <NotificationDetail key={m.id} id={m.id} />;
    case "profileForm":
      return <ProfileForm />;
    case "region":
      return <RegionDetail name={m.id} />;
    case "report":
      return <ReportDetail title={m.title} />;
    case "menu":
      return <MenuModal />;
  }
}

function ServiceDetail({ id }: { id: string }) {
  const { actions } = useApp();
  const s = SERVICES.find((x) => x.id === id)!;
  return (
    <ModalFrame eyebrow={s.category} title={s.name}>
      <p className="muted">{s.agency}</p>
      <p>{s.description}</p>
      <p><strong>Documentos necessários:</strong> {s.documents}</p>
      <p><strong>Prazo estimado:</strong> {s.deadline}</p>
      <button className="btn btn-green mt-4" onClick={() => actions.openModal({ type: "serviceForm", id: s.id })}>Continuar solicitação</button>
    </ModalFrame>
  );
}

export function Toast() {
  const { state } = useApp();
  return (
    <div className={`toast ${state.toast ? "" : "hidden"}`} role="status" aria-live="polite">
      {state.toast}
    </div>
  );
}

export function WelcomeModal({ onChoose }: { onChoose: (p: "cidadao" | "gestor") => void }) {
  const { state, auth, actions } = useApp();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (state.introShown) ref.current?.focus();
  }, [state.introShown]);
  if (!state.welcome || !auth.ready || auth.session) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <section className="modal" ref={ref} tabIndex={-1}>
        <div className="flex justify-between gap-4 items-start">
          <div>
            <span className="eyebrow">NexusPontes</span>
            <h2 id="welcome-title">Seja bem-vindo ao NexusPontes</h2>
          </div>
          <button className="btn btn-outline" onClick={actions.closeWelcome} aria-label="Fechar"><X /></button>
        </div>
        <p className="muted">Escolha como deseja acessar a plataforma.</p>
        <div className="grid gap-3 mt-6">
          <button className="btn btn-green" onClick={() => onChoose("cidadao")}>Sou Cidadão</button>
          <button className="btn btn-primary" onClick={() => onChoose("gestor")}>Sou Gestor Público</button>
          <button className="btn btn-outline" onClick={actions.closeWelcome}>Fechar</button>
        </div>
      </section>
    </div>
  );
}

export function IntroOverlay() {
  const { state, actions } = useApp();
  const [leaving, setLeaving] = useState(false);
  const [reducedPref, setReducedPref] = useState(false);
  const skipRef = useRef<HTMLButtonElement>(null);
  const reduced = state.reduce || reducedPref;

  useEffect(() => {
    setReducedPref(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  }, []);

  useEffect(() => {
    if (state.introShown) return;
    skipRef.current?.focus();
    const t = setTimeout(() => setLeaving(true), reduced ? 1800 : 7000);
    return () => clearTimeout(t);
  }, [state.introShown, reduced]);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => actions.finishIntro(), 1100);
    return () => clearTimeout(t);
  }, [leaving, actions]);

  if (state.introShown) return null;
  return (
    <div className={`intro-overlay ${reduced ? "reduced" : ""} ${leaving ? "is-leaving" : ""}`} role="dialog" aria-modal="true" aria-label="Abertura NexusPontes">
      <div className="intro-sky" />
      <div className="intro-grid" />
      <svg className="intro-network" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
        {[[55, 160], [160, 580], [945, 170], [850, 570], [250, 80], [750, 80]].map(([x, y]) => (
          <line key={`l${x}`} x1={x} y1={y} x2={500} y2={350} />
        ))}
        {[[55, 160], [160, 580], [945, 170], [850, 570], [250, 80], [750, 80]].map(([x, y]) => (
          <circle key={`c${x}`} cx={x} cy={y} r={4} />
        ))}
      </svg>
      <div className="intro-core" />
      <div className="intro-content">
        <p className="intro-tagline">Inteligência Preditiva e Empregabilidade do Recife</p>
        <div className="intro-logo"><Logo onDark /></div>
      </div>
      <button ref={skipRef} className="intro-skip" type="button" onClick={() => setLeaving(true)}>Pular abertura</button>
    </div>
  );
}
