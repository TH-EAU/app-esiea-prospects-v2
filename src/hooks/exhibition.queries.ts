
import { useQuery} from "@tanstack/react-query";
import { exhibitionKeys } from "./keyFactory";
import { getAllExhibitions, getOneExhibition } from "@/services/exhibition.service";

// Hook pour lister les exhibitions
export function useExhibitions(filters?: string) {
	return useQuery({
		queryKey: exhibitionKeys.list(filters),
		queryFn: () => getAllExhibitions(),
	});
}

// Hook pour obtenir le détail d'une exhibition
export function useExhibition(id: string) {
	return useQuery({
		queryKey: exhibitionKeys.detail(id),
		queryFn: () => getOneExhibition(id),
		enabled: !!id,
	});
}
