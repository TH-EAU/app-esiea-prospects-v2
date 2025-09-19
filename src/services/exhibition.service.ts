import type { Exhibition } from "@/models/Exhibition";
import { getAllExhibitionsFromHubspot } from "@/repositories/hubSpotApi";
import { create, ExhibitionBDType, read, readOne } from "@/repositories/indexDb";
import { mapHubspotEventToExhibition } from "@/repositories/modelsToHubSpot";

export const getAllExhibitions = async (): Promise<Exhibition[]> => {
  try {
    const response = await getAllExhibitionsFromHubspot();
    if (response) {
      // Mapping HubspotMarketingEvent -> Exhibition
      const mapped = response.data.map(mapHubspotEventToExhibition);
      for (const exhibition of mapped) {
        const existing = await readOne(ExhibitionBDType, exhibition.id);
        if (!existing) {
          await create(ExhibitionBDType, exhibition);
        }
      }
      return mapped;
    }
    return [];
  } catch {
    return await read(ExhibitionBDType);
  }
};

export const getOneExhibition = async (id: string) => {
	const response = await readOne(ExhibitionBDType, id);
	return response;
};
