import type { Exhibition } from "@/models/Exhibition";
import { create, ExhibitionBDType, read, readOne } from "@/repositories/indexDb";
import { mapHubspotEventToExhibition } from "@/repositories/modelsToHubSpot";
import { getAllExhibitionsFromHubspot } from "@/repositories/proxyApi";

export const getAllExhibitions = async (): Promise<Exhibition[]> => {
  try {
    const response = await getAllExhibitionsFromHubspot();
    if (response) {
      // Mapping HubspotMarketingEvent -> Exhibition
      const mapped = response.map(mapHubspotEventToExhibition);
      for (const exhibition of mapped) {
        const existing = await readOne(ExhibitionBDType, exhibition.id);
        if (!existing) {
          await create(ExhibitionBDType, exhibition);
        }
      }
      return mapped;
    }
    return [];
  } catch(e) {
    console.error(e)
    console.info("Backend Offline, switching to IndexDB")
    return await read(ExhibitionBDType);
  }
};

export const getOneExhibition = async (id: string) : Promise<Exhibition> => {
	const response = await readOne(ExhibitionBDType, id);
	return response;
};
