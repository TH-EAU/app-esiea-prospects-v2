import type { Lead } from "./Lead";
import type { SyncStatus } from "./SyncStatus";

export type Exhibition ={
  id: string;
  status: SyncStatus;
  createdAt: number; // epoch ms
  updatedAt: number; // epoch ms
  
  name: string;
  date: string;
  
  Leads: Lead[]
  
  active:boolean;
  remoteId?: string;
}