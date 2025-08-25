
// Service générique pour la gestion des exhibitions

// import type { Exhibition } from "@/models/Exhibition";



export const getAllExhibitions = async () => {
	const response = await fetch(`http://localhost:4000/exhibitions`);
	return response.json();
};

export const getOneExhibition = async (id: string) => {
	const response = await fetch(`http://localhost:4000/exhibitions/${id}`);
	return response.json();
};
