import type { SyncStatus } from "./SyncStatus";

export type Exhibition ={
  id: string;
  status: SyncStatus;
  createdAt: number; // epoch ms
  updatedAt: number; // epoch ms

  name: string;
  date: string;

  active:boolean;
  remoteId?: string;
}