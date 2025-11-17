
// Key factory pour react-query (tanstack)
// Permet d'assurer la cohérence des clés de cache pour les queries et mutations

export const exhibitionKeys = {
	all: ["exhibitions"] as const,
	lists: () => [...exhibitionKeys.all, "list"] as const,
	list: (filters?: string) => [...exhibitionKeys.lists(), { filters }] as const,
	details: () => [...exhibitionKeys.all, "detail"] as const,
	detail: (id: string) => [...exhibitionKeys.details(), id] as const,
};

export const leadKeys = {
	all: ["leads"] as const,
	lists: () => [...leadKeys.all, "list"] as const,
	list: (filters?: string) => [...leadKeys.lists(), { filters }] as const,
	details: () => [...leadKeys.all, "detail"] as const,
	detail: (id: string) => [...leadKeys.details(), id] as const,
	byExhibition: (exhibitionId: string) => [...leadKeys.lists(), { exhibitionId }] as const,
	countByExhibition: (exhibitionId: string) => [...leadKeys.lists(), "count", exhibitionId] as const,
	countSyncedByExhibition: (exhibitionId: string) => [...leadKeys.lists(), "count", "synced", exhibitionId] as const,
};
