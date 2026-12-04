// Fixed catalog of NexusPontes: public services, regions and option lists.
// Opportunities, courses, requests and profiles live in Lovable Cloud (see src/lib/data.ts).

export type CitizenProfile = {
  name: string;
  email: string;
  phone: string;
  bairro: string;
  age: string;
  education: string;
  area: string;
  skills: string;
  experience: string;
  interests: string;
  availability: string;
  salaryExpectation: string;
  languages: string;
};

export const emptyProfile = (): CitizenProfile => ({
  name: "", email: "", phone: "", bairro: "", age: "", education: "", area: "", skills: "",
  experience: "", interests: "", availability: "", salaryExpectation: "", languages: "",
});

export type Opportunity = {
  id: string;
  role: string;
  org: string;
  region: string;
  area: string;
  modality: string;
  salary: string;
  education: string;
  experience: string;
  requirements: string;
  date: string;
  createdAt: string;
};

export type Course = {
  id: string;
  name: string;
  institution: string;
  modality: string;
  duration: string;
  level: string;
  location: string;
  period: string;
  /** Seats still available. */
  spots: number;
  totalSpots: number;
  enrolledCount: number;
  area: string;
  enrolled: boolean;
  createdAt: string;
};

export type Service = {
  id: string;
  category: string;
  name: string;
  agency: string;
  description: string;
  documents: string;
  deadline: string;
};

export type RequestStatus =
  | "Recebida"
  | "Em análise"
  | "Em andamento"
  | "Aguardando cidadão"
  | "Concluída"
  | "Cancelada";

export const REQUEST_STATUSES: RequestStatus[] = [
  "Recebida",
  "Em análise",
  "Em andamento",
  "Aguardando cidadão",
  "Concluída",
  "Cancelada",
];

export type ServiceRequest = {
  id: string;
  protocol: string;
  userId: string;
  citizenName: string;
  bairro: string;
  serviceId: string;
  service: string;
  category: string;
  agency: string;
  status: RequestStatus;
  date: string;
  updated: string;
  deadline: string;
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type AppNotification = {
  id: string;
  title: string;
  text: string;
  date: string;
  read: boolean;
};

export type HistoryEntry = { id: string; date: string; action: string };

export type ManagerApplication = {
  id: string;
  userId: string;
  name: string;
  email: string;
  agency: string;
  jobTitle: string;
  status: "pendente" | "aprovado" | "recusado";
  date: string;
};

export const SERVICES: Service[] = [
  { id: "s1", category: "Emprego e renda", name: "Encaminhamento para oportunidades", agency: "Central de Empregabilidade", description: "Organiza o encaminhamento para oportunidades compatíveis com o seu perfil.", documents: "Documento de identificação e comprovante de residência.", deadline: "Até 5 dias úteis" },
  { id: "s2", category: "Qualificação", name: "Inscrição em trilha de qualificação", agency: "Centro Formar Recife", description: "Registra o seu interesse em uma trilha de desenvolvimento profissional.", documents: "Documento de identificação e comprovante de escolaridade.", deadline: "Até 3 dias úteis" },
  { id: "s3", category: "Cadastro", name: "Atualização cadastral orientada", agency: "Núcleo de Atendimento Cidadão", description: "Apoio para revisar suas informações cadastrais.", documents: "Documento de identificação.", deadline: "Atendimento imediato" },
  { id: "s4", category: "Orientação profissional", name: "Orientação para carreira", agency: "Núcleo Conecta", description: "Solicite orientação para organizar seus próximos passos profissionais.", documents: "Não são necessários documentos.", deadline: "Até 7 dias úteis" },
];

/** Territorial regions shown on the map (order matches the map's CSS slots r1..r5). */
export const MAP_REGIONS = ["Santo Amaro", "Várzea", "Boa Viagem", "Ibura", "Afogados"];
export const FILTER_REGIONS = [...MAP_REGIONS, "Todo o Recife"];
export const FILTER_AREAS = ["Administração", "Atendimento", "Logística", "Comércio", "Tecnologia", "Saúde"];
export const FILTER_MODALITIES = ["Presencial", "Híbrida", "Online"];
export const MANAGER_CATEGORIES = ["Emprego e renda", "Qualificação", "Cadastro", "Atendimento", "Orientação profissional"];
export const PERIODS = ["Últimos 30 dias", "Últimos 90 dias", "Este ano"];
export const MAP_LAYERS = ["Oportunidades", "Qualificação", "Solicitações", "Atendimento"] as const;
export type MapLayer = (typeof MAP_LAYERS)[number];

export const REPORTS = [
  "Relatório de atendimento",
  "Relatório territorial",
  "Relatório de oportunidades",
  "Relatório de qualificação",
  "Relatório de solicitações",
];
