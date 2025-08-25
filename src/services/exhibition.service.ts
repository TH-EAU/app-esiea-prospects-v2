
// Service générique pour la gestion des exhibitions

import {  ExhibitionBDType, read, readOne } from "@/repositories/indexDb";

// import type { Exhibition } from "@/models/Exhibition";



export const getAllExhibitions = async () => {
	const response = await read(ExhibitionBDType);
	return response;
};

export const getOneExhibition = async (id: string) => {
	const response = await readOne(ExhibitionBDType, id);
	return response;
};
