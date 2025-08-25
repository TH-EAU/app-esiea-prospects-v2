import type { SyncStatus } from "./SyncStatus";

export type Prospect = {
  // Identité / suivi
  id: string;
  status: SyncStatus;
  createdAt: number; // epoch ms
  updatedAt: number; // epoch ms

  // Coordonnées
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;

  // Adresse (offline-friendly)
  postalCode?: string; // ex: "75014"
  city?: string; // saisi manuel
  department?: string; // auto depuis CP (ex: "75", "2A")
  country: string; // 'FR' par défaut côté useForm

  // Études antérieures
  studyLevel?: StudyLevel;
  specialties?: string[]; // si lycée
  diplomaName?: string; // si BUT/Licence/Autre

  // Candidature ESIEA
  program?: Program;
  campus?: Campus; // filtré par program
  year?: Year; // filtré par program

  //Options Expert
  expertTrack?: ExpertTrack; // pour Expert à partir de 2A

  // Options Ingénieur
  isInternational?: boolean; // 1A / 2A Ingé
  isCfa?: boolean; // 3A / 4A Ingé

  // Divers
  notes?: string;

  // (optionnel pour sync serveur)
  remoteId?: string;
};

export enum StudyLevel {
  "troisieme",
  "seconde",
  "premiere",
  "terminale",
  "but",
  "licence",
  "autre",
}


export enum Program {
  "ingenieur",
  "bachelor",
  "expert",
  "badge",
  "ms-sis",
}

export enum Campus {
  "paris",
  "laval",
  "agen",
}
export enum ProspectStatus {
  "pending",
  "synced",
  "failed",
}
export enum ExpertTrack {
  "LIA",
  "CSI",
}

export enum Year {
  "1A",
  "2A",
  "3A",
  "4A",
  "5A",
}
