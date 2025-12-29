import { Button, Checkbox, Field, Group, Input, Portal, Select, Stack } from "@chakra-ui/react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router";

import { useToastContext } from "@/contexts/ToastContext";
import { useCreateLead } from "@/hooks/lead.mutations";
import {
  ExpertTrack,
  type Lead,
  Program,
  ProgramCampusMap,
  ProgramYearMap,
  StudyLevel,
  Year,
} from "@/models/Lead";
import enumToCollection, { arrayToCollection } from "@/utils/enumToCollection";

const programOptions = enumToCollection(Program);
const studyLevelOptions = enumToCollection(StudyLevel);
const expertTrackOptions = enumToCollection(ExpertTrack);
//const specialtiesOptions = enumToCollection(Specialties);

export const LeadForm = () => {
  const {
    register,
    watch,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<Lead>({
    defaultValues: {
      country: "FRANCE",
    },
    mode: "onBlur", // validation quand on quitte le champ
  });

  const { createToast } = useToastContext();

  const { exhibitionId } = useParams();
  let navigate = useNavigate();

  /*
  TODO : disabled 
  const studyLevel = watch("studyLevel")
  const isHighSchool = !!studyLevel && [
    StudyLevel.seconde,
    StudyLevel.premiere,
    StudyLevel.terminale,
  ].includes(studyLevel)
  */
  //FIXME : Business logic is scattered (3/3)
  const program = watch("program");
  const campusOptions = arrayToCollection(ProgramCampusMap[program as Program] || []);
  const yearOptions = arrayToCollection(ProgramYearMap[program as Program] || []);

  const year = watch("year");
  const hasToChooseExpertTrack =
    !!program && !!year && year !== Year["1A"] && program === Program.expert;

  const hasToChooseInternational =
    !!program && !!year && program === Program.ingenieur && [Year["1A"], Year["2A"]].includes(year);

  const hasToChooseCfa =
    !!program && !!year && program === Program.ingenieur && [Year["3A"], Year["4A"]].includes(year);

  const mutation = useCreateLead();

  const onSubmit = (data: Lead) => {
    data.exhibitionId = exhibitionId || "";
    mutation.mutate(data, {
      onSuccess: () => {
        createToast("success", "success", "Le prospect à été créé avec succès !");
        reset();
        navigate(`/thanks/${exhibitionId}`);
      },
      onError: (e: Error) => {
        createToast("error", "error", e.message);
      },
    });
  };

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
        autoComplete="off"
        method="post"
        noValidate
        id="lead-form"
      >
        {/* Champs cachés pour désactiver l'autocomplétion du navigateur */}
        <input type="password" style={{ display: "none" }} tabIndex={-1} aria-hidden="true" />
        <Stack gap={6} align="stretch">
          {/* Nom, Prénom */}
          <Group>
            <Field.Root invalid={!!errors.lastName}>
              <Field.Label>
                Nom <Field.RequiredIndicator />
              </Field.Label>
              <Input
                {...register("lastName", { required: "Nom obligatoire" })}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
              />
              <Field.ErrorText>{errors.lastName?.message}</Field.ErrorText>
            </Field.Root>
            <Field.Root invalid={!!errors.firstName}>
              <Field.Label>
                Prénom <Field.RequiredIndicator />
              </Field.Label>
              <Input
                {...register("firstName", { required: "Prénom obligatoire" })}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
              />
              <Field.ErrorText>{errors.firstName?.message}</Field.ErrorText>
            </Field.Root>
          </Group>

          {/* Email, Téléphone */}
          <Group alignItems="flex-start">
            <Field.Root invalid={!!errors.email}>
              <Field.Label>Email</Field.Label>
              <Input
                type="email"
                {...register("email", {
                  required: "Email obligatoire",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Email invalide",
                  },
                })}
                autoComplete="off"
                spellCheck="false"
              />
              <Field.ErrorText>{errors.email?.message}</Field.ErrorText>
            </Field.Root>
            <Field.Root invalid={!!errors.phone}>
              <Field.Label>
                Téléphone <Field.RequiredIndicator />
              </Field.Label>
              <Input
                type="tel"
                placeholder="Ex: +33 6 12 34 56 78"
                {...register("phone", {
                  required: "Téléphone obligatoire",
                  setValueAs: (v: string) => v.trim(),
                  pattern: {
                    value: /^(0[1-9](?:[\s.-]?\d{2}){4}|\+\d{1,3}[\d\s.-]{4,14})$/, // accepte + et 6 à 15 chiffres
                    message: "Numéro de téléphone invalide",
                  },
                })}
                autoComplete="off"
              />
              <Field.HelperText>Format recommandé : +33612345678</Field.HelperText>
              <Field.ErrorText>{errors.phone?.message}</Field.ErrorText>
            </Field.Root>
          </Group>

          {/* Ville, CP et Pays */}
          <Group>
            <Field.Root invalid={!!errors.city}>
              <Field.Label>
                Ville <Field.RequiredIndicator />
              </Field.Label>
              <Input
                type="text"
                placeholder="Ex: Paris"
                {...register("city", {
                  required: "Ville obligatoire",
                  maxLength: { value: 100, message: "Nom de ville trop long" },
                })}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck="false"
              />
              <Field.ErrorText>{errors.city?.message}</Field.ErrorText>
            </Field.Root>
            <Field.Root invalid={!!errors.postalCode}>
              <Field.Label>
                Code postal <Field.RequiredIndicator />
              </Field.Label>
              <Input
                type="text"
                placeholder="Ex: 75001"
                {...register("postalCode", {
                  required: "Code postal obligatoire",
                  pattern: {
                    value: /^(\d{5}(?:\s?[A-Za-z0-9-]*)?|[A-Za-z0-9-]{3,10})$/,
                    message: "Code postal invalide",
                  },
                })}
                autoComplete="off"
              />
              <Field.ErrorText>{errors.postalCode?.message}</Field.ErrorText>
            </Field.Root>

            <Field.Root invalid={!!errors.department}>
              <Field.Label>
                Pays <Field.RequiredIndicator />
              </Field.Label>
              <Input
                type="text"
                placeholder="Ex: France"
                {...register("country", {
                  required: "Pays obligatoire",
                })}
                autoComplete="off"
                autoCapitalize="none"
              />
              <Field.ErrorText>{errors.country?.message}</Field.ErrorText>
            </Field.Root>
          </Group>

          {/* Niveau d'étude et spécialités */}
          <Group>
            <Controller
              name="studyLevel"
              control={control}
              rules={{ required: "Niveau d'étude obligatoire" }}
              render={({ field, fieldState }) => (
                // data-testid attributes are intentionally exposed for a11y (pa11y)
                // and e2e (playwright) tests – do not remove
                <Field.Root invalid={!!fieldState.error}>
                  <Select.Root
                    data-testid="study-level"
                    collection={studyLevelOptions}
                    value={field.value ? [field.value] : []}
                    onValueChange={(details) => field.onChange(details.value[0])}
                    onBlur={field.onBlur}
                  >
                    <Select.HiddenSelect name={field.name} value={field.value ?? ""} />
                    <Select.Label>Niveau d&apos;étude</Select.Label>
                    <Select.Control>
                      <Select.Trigger data-testid="study-level-trigger">
                        <Select.ValueText placeholder="Sélectionnez un niveau d'étude" />
                      </Select.Trigger>
                      <Select.IndicatorGroup>
                        <Select.Indicator />
                      </Select.IndicatorGroup>
                    </Select.Control>
                    <Portal>
                      <Select.Positioner>
                        <Select.Content>
                          {studyLevelOptions.items.map((opt) => (
                            <Select.Item item={opt} key={opt.value}>
                              {opt.label}
                              <Select.ItemIndicator />
                            </Select.Item>
                          ))}
                        </Select.Content>
                      </Select.Positioner>
                    </Portal>
                  </Select.Root>
                  <Field.ErrorText>{fieldState.error?.message}</Field.ErrorText>
                </Field.Root>
              )}
            />

            {/* 
//TODO : muted but used in futur evolutions
            {(isHighSchool) && (
              <Controller
                name="specialties"
                control={control}
                rules={{ required: "Choisis au moins une spécialité" }}
                render={({ field, fieldState }) => (
                  <Field.Root invalid={!!fieldState.error}>
                    <Select.Root
                      multiple
                      collection={specialtiesOptions}
                      value={field.value ?? []}                 // RHF stocke un string[]
                      onValueChange={(details) => field.onChange(details.value)}
                      onBlur={field.onBlur}
                    >
                      <Select.HiddenSelect
                        name={field.name}
                        value={field.value ?? []}
                        multiple
                      />
                      <Select.Label>Spécialités</Select.Label>
                      <Select.Control>
                        <Select.Trigger>
                          <Select.ValueText placeholder="Choisis tes spécialités" />
                        </Select.Trigger>
                        <Select.IndicatorGroup>
                          <Select.Indicator />
                        </Select.IndicatorGroup>
                      </Select.Control>
                      <Portal>
                        <Select.Positioner>
                          <Select.Content>
                            {specialtiesOptions.items.map((s) => (
                              <Select.Item item={s} key={s.value}>
                                {s.label}
                                <Select.ItemIndicator />
                              </Select.Item>
                            ))}
                          </Select.Content>
                        </Select.Positioner>
                      </Portal>
                    </Select.Root>
                    <Field.ErrorText>{fieldState.error?.message}</Field.ErrorText>
                  </Field.Root>
                )}
              />
            )}

            {(!isHighSchool) && (
              <Field.Root invalid={!!errors.diplomaName}>
                <Field.Label>
                  Diplome obtenu <Field.RequiredIndicator />
                </Field.Label>
                <Input {...register("diplomaName", { required: "Dilplôme obligatoire" })} />
                <Field.ErrorText>{errors.diplomaName?.message}</Field.ErrorText>
              </Field.Root>
            )} 
*/}
          </Group>

          {/* Section et année souhaitée */}
          <Group>
            <Controller
              name="program"
              control={control}
              rules={{ required: "Programme obligatoire" }}
              render={({ field, fieldState }) => (
                <Field.Root invalid={!!fieldState.error}>
                  <Select.Root
                    data-testid="program"
                    collection={programOptions}
                    value={field.value ? [field.value] : []}
                    onValueChange={(details) => field.onChange(details.value[0])}
                    onBlur={field.onBlur}
                  >
                    <Select.HiddenSelect name={field.name} value={field.value ?? ""} />
                    <Select.Label>Programme souhaité</Select.Label>
                    <Select.Control>
                      <Select.Trigger data-testid="program-trigger">
                        <Select.ValueText placeholder="Sélectionnez un Programme" />
                      </Select.Trigger>
                      <Select.IndicatorGroup>
                        <Select.Indicator />
                      </Select.IndicatorGroup>
                    </Select.Control>
                    <Portal>
                      <Select.Positioner>
                        <Select.Content>
                          {programOptions.items.map((opt) => (
                            <Select.Item item={opt} key={opt.value}>
                              {opt.label}
                              <Select.ItemIndicator />
                            </Select.Item>
                          ))}
                        </Select.Content>
                      </Select.Positioner>
                    </Portal>
                  </Select.Root>
                  <Field.ErrorText>{fieldState.error?.message}</Field.ErrorText>
                </Field.Root>
              )}
            />

            <Controller
              name="campus"
              control={control}
              rules={{ required: "Campus obligatoire" }}
              render={({ field, fieldState }) => (
                <Field.Root invalid={!!fieldState.error}>
                  <Select.Root
                    data-testid="campus"
                    collection={campusOptions}
                    value={field.value ? [field.value] : []}
                    onValueChange={(details) => field.onChange(details.value[0])}
                    onBlur={field.onBlur}
                  >
                    <Select.HiddenSelect name={field.name} value={field.value ?? ""} />
                    <Select.Label>Campus</Select.Label>
                    <Select.Control>
                      <Select.Trigger data-testid="campus-trigger">
                        <Select.ValueText placeholder="Sélectionnez un campus" />
                      </Select.Trigger>
                      <Select.IndicatorGroup>
                        <Select.Indicator />
                      </Select.IndicatorGroup>
                    </Select.Control>
                    <Portal>
                      <Select.Positioner>
                        <Select.Content>
                          {campusOptions.items.map((opt) => (
                            <Select.Item item={opt} key={opt.value}>
                              {opt.label}
                              <Select.ItemIndicator />
                            </Select.Item>
                          ))}
                        </Select.Content>
                      </Select.Positioner>
                    </Portal>
                  </Select.Root>
                  <Field.ErrorText>{fieldState.error?.message}</Field.ErrorText>
                </Field.Root>
              )}
            />

            <Controller
              name="year"
              control={control}
              rules={{ required: "Année obligatoire" }}
              render={({ field, fieldState }) => (
                <Field.Root invalid={!!fieldState.error}>
                  <Select.Root
                    data-testid="year"
                    collection={yearOptions}
                    value={field.value ? [field.value] : []}
                    onValueChange={(details) => field.onChange(details.value[0])}
                    onBlur={field.onBlur}
                  >
                    <Select.HiddenSelect name={field.name} value={field.value ?? ""} />
                    <Select.Label>Année</Select.Label>
                    <Select.Control>
                      <Select.Trigger data-testid="year-trigger">
                        <Select.ValueText placeholder="Sélectionnez une année" />
                      </Select.Trigger>
                      <Select.IndicatorGroup>
                        <Select.Indicator />
                      </Select.IndicatorGroup>
                    </Select.Control>
                    <Portal>
                      <Select.Positioner>
                        <Select.Content>
                          {yearOptions.items.map((opt) => (
                            <Select.Item item={opt} key={opt.value}>
                              {opt.label}
                              <Select.ItemIndicator />
                            </Select.Item>
                          ))}
                        </Select.Content>
                      </Select.Positioner>
                    </Portal>
                  </Select.Root>
                  <Field.ErrorText>{fieldState.error?.message}</Field.ErrorText>
                </Field.Root>
              )}
            />
          </Group>

          <Group>
            {hasToChooseExpertTrack && (
              <Controller
                name="expertTrack"
                control={control}
                rules={{ required: "Filière obligatoire" }}
                render={({ field, fieldState }) => (
                  <Field.Root invalid={!!fieldState.error}>
                    <Select.Root
                      data-testid="expert-track"
                      collection={expertTrackOptions}
                      value={field.value ? [field.value] : []}
                      onValueChange={(details) => field.onChange(details.value[0])}
                      onBlur={field.onBlur}
                    >
                      <Select.HiddenSelect name={field.name} value={field.value ?? ""} />
                      <Select.Label>Filière</Select.Label>
                      <Select.Control>
                        <Select.Trigger data-testid="expert-track-trigger">
                          <Select.ValueText placeholder="Sélectionnez une option" />
                        </Select.Trigger>
                        <Select.IndicatorGroup>
                          <Select.Indicator />
                        </Select.IndicatorGroup>
                      </Select.Control>
                      <Portal>
                        <Select.Positioner>
                          <Select.Content>
                            {expertTrackOptions.items.map((opt) => (
                              <Select.Item item={opt} key={opt.value}>
                                {opt.label}
                                <Select.ItemIndicator />
                              </Select.Item>
                            ))}
                          </Select.Content>
                        </Select.Positioner>
                      </Portal>
                    </Select.Root>
                    <Field.ErrorText>{fieldState.error?.message}</Field.ErrorText>
                  </Field.Root>
                )}
              />
            )}
            {hasToChooseInternational && (
              <Controller
                name="isInternational"
                control={control}
                defaultValue={false}
                render={({ field }) => (
                  <Field.Root>
                    <Checkbox.Root
                      checked={field.value}
                      onCheckedChange={(e) => field.onChange(!!e.checked)}
                      onBlur={field.onBlur}
                      name={field.name}
                    >
                      <Checkbox.HiddenInput />
                      <Checkbox.Control />
                      <Checkbox.Label>Parcours international</Checkbox.Label>
                    </Checkbox.Root>
                  </Field.Root>
                )}
              />
            )}
            {hasToChooseCfa && (
              <Controller
                name="isCfa"
                control={control}
                defaultValue={false}
                render={({ field }) => (
                  <Field.Root>
                    <Checkbox.Root
                      checked={field.value}
                      onCheckedChange={(e) => field.onChange(!!e.checked)}
                      onBlur={field.onBlur}
                      name={field.name}
                    >
                      <Checkbox.HiddenInput />
                      <Checkbox.Control />
                      <Checkbox.Label>Parcours Alternance</Checkbox.Label>
                    </Checkbox.Root>
                  </Field.Root>
                )}
              />
            )}
          </Group>

          <Button type="submit" loading={isSubmitting || mutation.isPending} colorScheme="blue">
            Enregistrer
          </Button>
        </Stack>
      </form>
    </>
  );
};
