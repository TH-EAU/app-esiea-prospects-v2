// src/features/leads/LeadFormZod.tsx

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from '@hookform/resolvers/zod';
import { LeadSchema } from "@/schemas/leads.schema";
import { CreateLead } from "@/services/lead.service";
import { Toaster, toaster } from "@/components/ui/toaster";
import { Button, createListCollection, Field, Input, Select, SimpleGrid, Stack } from "@chakra-ui/react";
import { SyncStatus } from "@/models/SyncStatus";
import type z from "zod";
import type { Lead } from "@/models/Lead";


const STUDY_LEVELS = ["troisieme","seconde","premiere","terminale","but","licence","autre"] as const
// const COUNTRIES    = ["FR","BE","CH","LU"] as const
// const PROGRAMS     = ["ingenieur","bachelor","expert","badge","ms-sis"] as const
// const CAMPUSES     = ["paris","laval","agen"] as const
// const YEARS        = ["1A","2A","3A","4A","5A"] as const
// const EXPERTS      = ["LIA","CSI"] as const

function toLead(values: FormType) {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    status: SyncStatus.pending, // adapte si tu as un enum SyncStatus
    createdAt: now,
    updatedAt: now,

    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email?.trim() || undefined,
    phone: values.phone?.trim() || undefined,

    postalCode: values.postalCode?.trim() || undefined,
    city: values.city?.trim() || undefined,
    department: values.department?.trim() || undefined,
    country: values.country,

    studyLevel: values.studyLevel || undefined,
    specialties:
      values.specialties && values.specialties.length
        ? values.specialties
        : undefined,
    diplomaName: values.diplomaName?.trim() || undefined,

    program: values.program,
    campus: values.campus,
    year: values.year,
    expertTrack: values.expertTrack,
    isInternational: values.isInternational ?? undefined,
    isCfa: values.isCfa ?? undefined,

    notes: values.notes?.trim() || undefined,
  } ;
}


type FormType = z.infer<typeof LeadSchema>;

const LeadForm = () => {
    const {
        control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    // reset, // si besoin
  } = useForm<FormType>({
    resolver: zodResolver(LeadSchema),
    defaultValues: { country: "FR", isInternational: false, isCfa: false },
    mode: "onSubmit",
  })

   const onValid = async (values: FormType) => {
       try {
           const lead = toLead(values)
           console.log(lead)
      await CreateLead(lead as Lead)
      toaster.create({ title: "Prospect créé", type: "success" })
      // reset()
    } catch (e: unknown) {
      toaster.create({
        title: "Erreur lors de la création",
        description: (e as Error)?.message ?? "—",
        type: "error",
      })
    }
  }

  const onInvalid = (err: unknown) => {
    console.warn("Form invalid:", err)
    toaster.create({ title: "Formulaire incomplet", type: "error" })
  }
    
//     const onSubmit = handleSubmit(async (values) => {
//         console.log("coucou")
//         try {
//       const lead = toLead(values) as Lead;
//       await CreateLead(lead);
//       toaster.create({ title: 'Prospect créé', type: 'success' });
//     //   reset()
//     } catch (e: unknown) {
//     console.log("erreur")

//       toaster.create({ title: 'Erreur lors de la création', description: (e as Error)?.message ?? '—', type: 'error' })
//     }
//   })

const studyLevelCollection = createListCollection({
  items: [
    ...Object.values(STUDY_LEVELS).map((lvl) => ({ value: lvl, label: lvl })),
  ],
});

console.log(studyLevelCollection)

  return (
    <>
      <form noValidate onSubmit={handleSubmit(onValid, onInvalid)}>
        <Stack gap={6}>
          {/* Identité */}
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
            <Field.Root invalid={!!errors.firstName} required>
              <Field.Label>Prénom</Field.Label>
              <Input placeholder="Ada" {...register("firstName")} />
              <Field.ErrorText>{errors.firstName?.message}</Field.ErrorText>
            </Field.Root>

            <Field.Root invalid={!!errors.lastName} required>
              <Field.Label>Nom</Field.Label>
              <Input placeholder="Lovelace" {...register("lastName")} />
              <Field.ErrorText>{errors.lastName?.message}</Field.ErrorText>
            </Field.Root>
          </SimpleGrid>

           <Field.Root invalid={!!errors.studyLevel} required>
            <Field.Label>Niveau d’études</Field.Label>
            <Controller
              control={control}
              name="studyLevel"
              render={({ field }) => (
                <Select.Root
                  collection={studyLevelCollection}
                  onValueChange={(v) => field.onChange(v || undefined)}
                  size="md"
                >
                  <Select.Control>
                    <Select.Trigger>
                      <Select.ValueText placeholder="—" />
                    </Select.Trigger>
                    <Select.Indicator />
                  </Select.Control>
                  <Select.Positioner>
                    <Select.Content>
                      {studyLevelCollection.items.map((studyLevel) => (
                        <Select.Item item={studyLevel} key={studyLevel.value}>
                          {studyLevel.label}
                          <Select.ItemIndicator />
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select.Positioner>
                </Select.Root>
              )}
            />
            <Field.ErrorText>{errors.studyLevel?.message}</Field.ErrorText>
          </Field.Root>

          {/* Études
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
            <Field.Root invalid={!!errors.studyLevel} required>
              <Field.Label>Niveau d’études</Field.Label>
              <Select placeholder="—" {...register("studyLevel")}>
                {STUDY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </Select>
              <Field.ErrorText>{errors.studyLevel?.message}</Field.ErrorText>
            </Field.Root>

            {/* Pays 
            <Field.Root invalid={!!errors.country} required>
              <Field.Label>Pays</Field.Label>
              <Select {...register("country")}>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
              <Field.ErrorText>{errors.country?.message}</Field.ErrorText>
            </Field.Root>
          </SimpleGrid> */}

          {/* (Optionnel) Email + Téléphone */}
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
            <Field.Root invalid={!!errors.email}>
              <Field.Label>Email</Field.Label>
              <Input type="email" placeholder="ada@example.org" {...register("email")} />
              <Field.ErrorText>{errors.email?.message}</Field.ErrorText>
            </Field.Root>

            <Field.Root invalid={!!errors.phone}>
              <Field.Label>Téléphone</Field.Label>
              <Input placeholder="+33 6 12 34 56 78" {...register("phone")} />
              <Field.ErrorText>{errors.phone?.message}</Field.ErrorText>
            </Field.Root>
          </SimpleGrid>

          <Button type="submit" colorScheme="blue" loading={isSubmitting}>
            Enregistrer
          </Button>
        </Stack>
      </form>
      <Toaster />
    </>
  )
}


export default LeadForm;