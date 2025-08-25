
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { prospectKeys } from "./keyFactory";
import type { Prospect } from "@/models/Prospects";
import type { LeadService } from "@/services/lead.service";

// Hook pour créer un prospect
export function useCreateProspect<T extends Prospect>(service: LeadService<T>) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: Partial<T>) => service.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: prospectKeys.lists() });
		},
	});
}

// Hook pour mettre à jour un prospect
export function useUpdateProspect<T extends Prospect>(service: LeadService<T>) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: Partial<T> }) => service.update(id, data),
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({ queryKey: prospectKeys.detail(variables.id) });
			queryClient.invalidateQueries({ queryKey: prospectKeys.lists() });
		},
	});
}

// Hook pour supprimer un prospect
export function useDeleteProspect<T extends Prospect>(service: LeadService<T>) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => service.remove(id),
		onSuccess: (_data, id) => {
			queryClient.invalidateQueries({ queryKey: prospectKeys.detail(id) });
			queryClient.invalidateQueries({ queryKey: prospectKeys.lists() });
		},
	});
}
