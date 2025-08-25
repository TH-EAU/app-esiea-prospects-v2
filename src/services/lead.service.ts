
// Service générique pour la gestion des prospects
// T = type d'implémentation (API, local, mock...)
export interface LeadService<T> {
	// Liste tous les prospects, éventuellement filtrés
	list: (filters?: string) => Promise<T[]>;

	// Détail d'un prospect par id
	get: (id: string) => Promise<T | undefined>;

	// Crée un prospect
	create: (data: Partial<T>) => Promise<T>;

	// Met à jour un prospect
	update: (id: string, data: Partial<T>) => Promise<T>;

	// Supprime un prospect
	remove: (id: string) => Promise<void>;

	// Liste des prospects pour une exhibition donnée
	listByExhibition: (exhibitionId: string) => Promise<T[]>;
}
