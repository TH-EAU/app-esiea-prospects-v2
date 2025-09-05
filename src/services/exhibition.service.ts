import type { Exhibition } from "@/models/Exhibition";
import { getAllExhibitionsFromHubspot } from "@/repositories/hubSpotApi";
import { create, ExhibitionBDType, read, readOne } from "@/repositories/indexDb";


export const getAllExhibitions = async (): Promise<Exhibition[]> => {
  try {
    const response = await getAllExhibitionsFromHubspot();
    if (response) {
      for (const exhibition of response.data) {
        const existing = await readOne(ExhibitionBDType, exhibition.id);
        if (!existing) {
          await create(ExhibitionBDType, exhibition);
        }
      }
    }
    return response.data;
  } catch {
    return await read(ExhibitionBDType);
  }
};


export const getOneExhibition = async (id: string) => {
	const response = await readOne(ExhibitionBDType, id);
	return response;
};
