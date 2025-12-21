import { parsePhoneNumberFromString } from "libphonenumber-js";

import type { Exhibition } from "@/models/Exhibition";
import { ExpertTrack, type Lead, Program, StudyLevel, Year } from "@/models/Lead";
import { SyncStatus } from "@/models/SyncStatus";

import type { HubspotMarketingEvent, HubspotProspectProperties } from "../repositories/types/hubspot";

export function mapHubspotEventToExhibition(event: HubspotMarketingEvent): Exhibition {
    return {
        id: event.objectId,
        status: SyncStatus.SYNCED,
        createdAt: Date.parse(event.createdAt),
        updatedAt: Date.parse(event.updatedAt),
        name: event.eventName,
        date: event.startDateTime,
        Leads: [],
        active: event.eventStatus === "ACTIVE",
        remoteId: event.objectId,
    };
}

//FIXME : Business logic is scattered (1/3)
export function mapLeadToHubspotContact(lead: Lead): HubspotProspectProperties { 
    //final phone cleanup
    const phone = parsePhoneNumberFromString(lead.phone, "FR");
    lead.phone =  phone ? phone.formatInternational() : lead.phone;

    return {
        //personnal infos
        firstname: lead.firstName,
        lastname: lead.lastName,
        email: lead.email,

        phone: lead.phone,
        mobilephone: lead.phone, 
        zip: lead.postalCode ? parseInt(lead.postalCode) : 0,
        pays: lead.country.toLowerCase(),

        //formation infos
        niveau_etude: studyLevelToNiveau_etude[lead.studyLevel],
        campus: (lead.campus ?? "paris").toLowerCase(),
        formation_souhaitee: programToformation_souhaitee[lead.program],
        niveau_formation_souhaitee: lead.year?.replace("A", "e") ?? "1e", //1A => 1e
        filiere_souhaitee: computeFiliere(lead.program, lead.year, lead.expertTrack),
        
        //Precision Bac général
        alternance_souhaitee:
            lead.isCfa || computeAlternance(lead.program, lead.year) ? "oui" : "non",
        international_souhaite: lead.isInternational ? "oui" : "non",

        //workflow
        type_origine: "externes",
    };
}

const programToformation_souhaitee = {
    [Program.expert]: "experts", //yup plurals...
    [Program.ingenieur]: "ingenieur",
    [Program.bachelor]: "cybersecurite",
    [Program.badge]: "",
    [Program["ms-sis"]]: "",
};

const studyLevelToNiveau_etude = {
    [StudyLevel.troisieme]: "troisieme",
    [StudyLevel.seconde]: "seconde",
    [StudyLevel.premiere]: "premiere",
    [StudyLevel.terminale]: "terminale",
    [StudyLevel.bac1]: "bac1",
    [StudyLevel.bac2]: "bac2",
    [StudyLevel.bac3]: "bac3",
    [StudyLevel.bac4]: "bac4",
    [StudyLevel.autre]: "nc",
};

export function computeFiliere(
    program: Program,
    year: Year,
    expertTrack: ExpertTrack | undefined,
): string {
    if (program == Program.ingenieur) return "ingenieur"; //Ingénieur - BAC + 5
    if (program == Program.bachelor) return "cybersecurite"; //Bachelor Cybersécurité - BAC + 3
    if (program == Program["ms-sis"]) return "securite_information"; //Mastère Spécialisé Sécurité de l’Information et des Systèmes MS-SIS - BAC + 6
    if (program == Program.badge) return "securite_offensive"; //Formation continue – Sécurité offensive (BADGE-SO) – Reverse Engineering (BADGE-RE)
    if (program == Program.expert) {
        if(!expertTrack) expertTrack = ExpertTrack.LIA; //default value to avoid breaking changes
        if (expertTrack == ExpertTrack.LIA) {
            if (Year["1A"] == year 
             || Year["2A"] == year) return "developpeur_web"; //Expert - Titre Professionnel Développeur web et web mobile – BAC + 2
            if (Year["3A"] == year) return "concepteur"; //Expert - Bachelor Concepteur et développeur d’applications web et mobile – BAC + 3
            if (Year["4A"] == year) return "ingenierie"; //Expert - Mastère Expert ingénierie de l’intelligence artificielle et des applications – BAC + 5
        } else if (expertTrack == ExpertTrack.CSI) {
            if (Year["1A"] == year 
             || Year["2A"] == year) return "administrateur_systemes"; //Expert - Titre Professionnel Administrateur de systèmes et réseaux sécurisés – BAC + 2
            if (Year["3A"] == year) return "responsable_cybersecurite"; //Expert - Bachelor Responsable cybersécurité systèmes et réseaux – BAC + 3
            if (Year["4A"] == year) return "infrastructures"; //Expert - Mastère Expert cybersécurité et infrastructures des systèmes d’information – BAC + 5
        }
    }
    throw new Error("Invalid filiere parameters");
}

function computeAlternance(program: Program, year: Year): boolean {
    return (
        (program == Program.expert && (Year["3A"] == year || Year["4A"] == year))
    );
}
