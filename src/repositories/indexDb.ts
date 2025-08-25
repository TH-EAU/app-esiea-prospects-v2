import { getAllItems } from "@/store/db";

// Repository key factory
type BDType = {
	value: string;
};

export const ExhibitionBDType: BDType = { value: 'exhibition' };
export const LeadBDType: BDType = { value: 'lead' };

// Bd mothods

export const read = async (type: BDType, filters?: [string]) => (await getAllItems()).filter(item => item.type === type.value && (!filters || filters.includes(item.id)));
export const readOne = async (type: BDType, id: string) => (await getAllItems()).find(item => item.type === type.value && item.id === id);
export const create = async <T>(type: BDType, data: T) => {
	const allItems = await getAllItems();
	const newItem = { ...data, type: type.value };
	allItems.push(newItem);
	return newItem;
};