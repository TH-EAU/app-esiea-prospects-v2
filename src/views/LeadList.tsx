import { ActionBar, Box, Breadcrumb, Button, Checkbox, CheckboxCard, Dialog, Heading, HStack, IconButton, Portal, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import { Link, useParams } from "react-router";
import { Gate } from "@/components/gate";
import { useLeadsByExhibition } from "@/hooks/lead.queries";
import type { Lead } from "@/models/Lead";
import { IoIosAdd, IoMdCloud, IoMdCloudUpload, IoMdMore, IoMdRocket, IoMdTrash } from "react-icons/io";
import { useState } from "react";
import { SyncStatus } from "@/models/SyncStatus";
import DeleteDialog from "@/components/DeleteDialog";
import { useDeleteLeads } from "@/hooks/lead.mutations";
import { useToastContext } from "@/contexts/ToastContext";
import { useQueryClient } from "@tanstack/react-query";
import { leadKeys } from "@/hooks/keyFactory";

const LeadList = () => {
    const { exhibitionId } = useParams()
    const { data, error, isLoading } = useLeadsByExhibition(exhibitionId!)
    const [checked, setChecked] = useState<string[]>([])

    const queryClient = useQueryClient()
    const { createToast } = useToastContext()
    const mutation = useDeleteLeads()

    const onDeleteLeads = () => {
        mutation.mutate(checked, {
            onSuccess: () => {
                createToast("success", "Suppresion réussie !", "Succès")
                exhibitionId && queryClient.invalidateQueries({ queryKey: leadKeys.byExhibition(exhibitionId) })
                setChecked([])
            },
            onError: () => {
                createToast("error", "Impossible de supprimer les prospects, contatez votre administrateur", "Erreur")
            }
        })
    }

    return (
        <>
            <Breadcrumb.Root>
                <Breadcrumb.List>
                    <Breadcrumb.Item>
                        <Link to="/">
                            Salons
                        </Link>
                    </Breadcrumb.Item>
                    <Breadcrumb.Separator />
                    <Breadcrumb.Item>
                        <Link to="/">
                            {exhibitionId}
                        </Link>
                    </Breadcrumb.Item>
                </Breadcrumb.List>
            </Breadcrumb.Root >
            <ActionBar.Root open={checked.length > 0} >
                <Portal>
                    <ActionBar.Positioner>
                        <ActionBar.Content>
                            <Dialog.Root>
                                <Dialog.Trigger asChild>
                                    <Button color="red.400" variant="outline" size="sm">
                                        <IoMdTrash />
                                        Supprimer
                                    </Button>
                                </Dialog.Trigger>
                                <DeleteDialog numItemsToDelete={checked.length} callback={onDeleteLeads} />
                            </Dialog.Root>
                            <ActionBar.Separator />
                            <ActionBar.SelectionTrigger>
                                {checked.length} Sélectionné(s)
                            </ActionBar.SelectionTrigger>
                            <ActionBar.Separator />
                            <Button variant="outline" size="sm">
                                <IoMdCloudUpload />
                                Synchroniser
                            </Button>
                        </ActionBar.Content>
                    </ActionBar.Positioner>
                </Portal>
            </ActionBar.Root >

            <HStack justify="space-between" alignItems="center">
                <Heading size="md" mb={4}>
                    Prospects
                </Heading>

            </HStack>
            <HStack>
                <Checkbox.Root size="sm" >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                    <Checkbox.Label>Tout sélectionner</Checkbox.Label>
                </Checkbox.Root>

                <HStack justify="right" w="full">
                    <Link to={`/prospects/new/${exhibitionId}`} >
                        <Button variant="ghost" >
                            <IoIosAdd />
                            Nouveau prospect
                        </Button>
                    </Link >
                </HStack>
            </HStack>

            <Gate isLoading={isLoading} error={error} >
                <Box>

                    <SimpleGrid gap={2}>
                        {data?.map((lead: Lead) => (
                            <LeadCard
                                key={lead.id}
                                lead={lead}
                                checked={checked}
                                setChecked={setChecked}
                            />
                        ))}
                    </SimpleGrid>

                </Box>
            </Gate>
        </>
    );
}

export default LeadList


const LeadCard = ({
    lead,
    checked,
    setChecked,
}: {
    lead: Lead;
    checked: string[];
    setChecked: React.Dispatch<React.SetStateAction<string[]>>;
}) => {
    const isChecked = checked.includes(lead.id);

    const handleCheckChange = (e: any) => {
        if (e.checked) {
            setChecked((prev) => [...prev, lead.id]);
        } else {
            setChecked((prev) => prev.filter((id) => id !== lead.id));
        }
    };

    return (
        <CheckboxCard.Root checked={isChecked} onCheckedChange={handleCheckChange} variant="subtle" background="transparent" border="1px solid #ddd" colorPalette="blue" >
            <CheckboxCard.HiddenInput />
            <CheckboxCard.Control>
                <Stack w="full" direction="row" justify="space-between" align="center">
                    <HStack>

                        <CheckboxCard.Indicator />
                        <Box>
                            <Text fontWeight="semibold">
                                {lead.firstName} {lead.lastName}
                            </Text>
                        </Box>
                    </HStack>
                    <HStack>
                        <Box as="span" color={lead.status === SyncStatus.SYNCED ? "orange.400" : "grey.500"}>
                            <IoMdCloud />
                        </Box>
                        <IconButton variant="ghost">
                            <IoMdMore />
                        </IconButton>
                    </HStack>
                </Stack>
            </CheckboxCard.Control>
        </CheckboxCard.Root>
    );
};
