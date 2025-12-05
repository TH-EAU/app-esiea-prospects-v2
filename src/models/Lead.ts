import type { SyncStatus } from "./SyncStatus";

export type Lead = {
  // Identité / suivi
  id: string;
  status: SyncStatus;
  createdAt: number; // epoch ms
  updatedAt: number; // epoch ms

  // Coordonnées
  firstName: string;
  lastName: string;
  email: string;
  phone: string;

  // Adresse (offline-friendly)
  postalCode: string; // ex: "75014"
  city: string; // saisi manuel
  department: string; // auto depuis CP (ex: "75", "2A")
  country: string; // 'FR' par défaut côté useForm

  // Études antérieures
  studyLevel: StudyLevel;
  //specialties?: string[]; // si lycée
  //diplomaName?: string; // si BUT/Licence/Autre

  // Candidature ESIEA
  program: Program;
  campus?: Campus; // filtré par program
  year: Year; // filtré par program

  //Options Expert
  expertTrack?: ExpertTrack; // pour Expert à partir de 2A

  // Options Ingénieur
  isInternational?: boolean; // 1A / 2A Ingé
  isCfa?: boolean; // 3A / 4A Ingé

  // Divers
  notes?: string;

  // (optionnel pour sync serveur)
  remoteId?: string;

  // obligatoire
  exhibitionId: string;
};

export enum StudyLevel {
  troisieme = "Troisième",
  seconde = "Seconde",
  premiere = "Première",
  terminale = "Terminale",
  bac1 = "Bac+1",
  bac2 = "Bac+2",
  bac3 = "Bac+3",
  bac4 = "Bac+4 et plus",
  autre = "Autre",
}

export enum Program {
  ingenieur = "Ingenieur",
  bachelor = "Bachelor CTI",
  expert = "Expert",
  badge = "Badge",
  "ms-sis" = "MS-SIS",
}

export enum Campus {
  paris = "Paris",
  laval = "Laval",
  agen = "Agen",
}

export enum ExpertTrack {
  LIA = "Logiciel et Intelligence Artificielle",
  CSI = "Cyber-Sécurité et Infrastructure",
}

export enum Year {
  "1A" = "1A",
  "2A" = "2A",
  "3A" = "3A",
  "4A" = "4A",
  "5A" = "5A",
}

export enum Specialties {
  HISTOIRE_GEO_GEOPO_POLITIQUE = "Histoire-géographie, géopolitique et sciences politiques",
  HUMANITES_LITTERATURE_PHILOSOPHIE = "Humanités, littérature et philosophie",
  LANGUES_LITTERATURES_CULTURES = "Langues, littératures et cultures étrangères et régionales",
  MATHEMATIQUES = "Mathématiques",
  PHYSIQUE_CHIMIE = "Physique-chimie",
  SVT = "Sciences de la vie et de la Terre",
  SES = "Sciences économiques et sociales",
}

//FIXME : Business logic is scattered (2/3)
export const ProgramCampusMap: Record<Program, Campus[]> = {
  [Program.ingenieur]: [Campus.paris, Campus.laval],
  [Program.bachelor]: [Campus.paris],
  [Program.expert]: [Campus.paris, Campus.agen],
  [Program.badge]: [Campus.paris],
  [Program["ms-sis"]]: [Campus.paris],
};

export const ProgramYearMap: Record<Program, Year[]> = {
  [Program.ingenieur]: [Year["1A"], Year["2A"], Year["3A"], Year["4A"]],
  [Program.bachelor]: [Year["1A"]],
  [Program.expert]: [Year["1A"], Year["2A"], Year["3A"], Year["4A"]],
  [Program.badge]: [Year["1A"]],
  [Program["ms-sis"]]: [Year["1A"]]
}