
// Key factory pour react-query (tanstack)
// Permet d'assurer la cohérence des clés de cache pour les queries et mutations

export const exhibitionKeys = {
	all: ["exhibitions"] as const,
	lists: () => [...exhibitionKeys.all, "list"] as const,
	list: (filters?: string) => [...exhibitionKeys.lists(), { filters }] as const,
	details: () => [...exhibitionKeys.all, "detail"] as const,
	detail: (id: string) => [...exhibitionKeys.details(), id] as const,
};

export const prospectKeys = {
	all: ["prospects"] as const,
	lists: () => [...prospectKeys.all, "list"] as const,
	list: (filters?: string) => [...prospectKeys.lists(), { filters }] as const,
	details: () => [...prospectKeys.all, "detail"] as const,
	detail: (id: string) => [...prospectKeys.details(), id] as const,
	byExhibition: (exhibitionId: string) => [...prospectKeys.lists(), { exhibitionId }] as const,
};
