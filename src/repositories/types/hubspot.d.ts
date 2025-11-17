export interface HubspotMarketingEvent {
  eventName: string;
  eventType: string;
  startDateTime: string;
  endDateTime: string;
  eventOrganizer: string;
  eventDescription: string;
  eventUrl: string;
  eventCancelled: boolean;
  eventCompleted: boolean;
  customProperties: Array<{ name: string; value: string }>;
  objectId: string;
  externalEventId: string | null;
  eventStatus: string;
  appInfo: { id: string; name: string };
  registrants: number;
  attendees: number;
  cancellations: number;
  noShows: number;
  createdAt: string;
  updatedAt: string;
}

export interface HubspotProspectProperties {
  //personal info
  firstname: string;
  lastname: string;
  email: string;
  mobilephone: string;
  zip: number;
  pays: string;

  niveau_etude: string;

  //formation
  campus: string; 
  formation_souhaitee: string;
  niveau_formation_souhaitee: string;
  filiere_souhaitee: string; //<= there be dragonz
  alternance_souhaitee: string;
  international_souhaite: string;
  
  //workflow
  type_origine: string;

  [key: string]: any;
}

export interface UpsertProspectInput {
  properties: HubspotProspectProperties;
  id: string;
  idProperty: string;
}

export interface AttendanceInput {
  properties?: {
    joinedAt?: string;
    leftAt?: string;
    [key: string]: any;
  };
  email: string;
  interactionDateTime?: number;
}
