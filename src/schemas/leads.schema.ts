import { StudyLevel } from '@/models/Lead';
import { z } from 'zod';

// Validation légère sans lib externe (pattern + required)
export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const phonePattern = /^[0-9+().\-\s]{6,}$/;

export const LeadSchema = z.object({
  // Identité / contact
  firstName: z.string().min(1, 'Prénom obligatoire'),
  lastName: z.string().min(1, 'Nom obligatoire'),
  email: z.email('Email invalide').optional().or(z.literal('')),
  phone: z.string().optional(),

  // Adresse
  postalCode: z
    .string()
    .regex(/^\d{5}$/i, 'Code postal invalide')
    .optional(),
  city: z.string().optional(),
  department: z.string().optional(),
  country: z.enum(['FR', 'BE', 'CH', 'LU']),

  // Études
  studyLevel: z.array(z.enum(StudyLevel)).optional(),
  specialties: z.array(z.string()).optional(),
  diplomaName: z.string().optional(),

  // Formation ESIEA
  program: z.enum(['ingenieur', 'bachelor', 'expert', 'badge', 'ms-sis']).optional(),
  campus: z.enum(['paris', 'laval', 'agen']).optional(),
  year: z.enum(['1A', '2A', '3A', '4A', '5A']).optional(),
  expertTrack: z.enum(['LIA', 'CSI']).optional(),
  isInternational: z.boolean().optional(),
  isCfa: z.boolean().optional(),
  // Divers
  notes: z.string().optional(),
});

