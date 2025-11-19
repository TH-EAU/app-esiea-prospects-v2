import {
    ActionBar,
    Box,
    Breadcrumb,
    Button,
    Checkbox,
    CheckboxCard,
    Dialog,
    Heading,
    HStack,
    IconButton,
    Portal,
    SimpleGrid,
    Stack,
    Text,
} from "@chakra-ui/react";
import { useQueryClient } from "@tanstack/react-query";
import { type Dispatch, type SetStateAction, useState } from "react";
import { FaFileCsv } from "react-icons/fa6";
import {
    IoIosAdd,
    IoMdCloudDone, 
    IoMdCloudOutline,
    IoMdCloudUpload,
    IoMdMore,
    IoMdTrash,
} from "react-icons/io";
import { Link, useParams } from "react-router";

import DeleteDialog from "@/components/deleteDialog";
import { Gate } from "@/components/gate";
import LeadDetails from "@/components/leadDetails";
import { useToastContext } from "@/contexts/ToastContext";
import { leadKeys } from "@/hooks/keyFactory";
import { useDeleteLeads, useSyncLeads } from "@/hooks/lead.mutations";
import { useLeadsByExhibition } from "@/hooks/lead.queries";
import type { Lead } from "@/models/Lead";
import { SyncStatus } from "@/models/SyncStatus";
import { exportLeadsToCSV } from "@/services/lead.service";

const LeadList = () => {
    const { exhibitionId } = useParams();
    const { data, error, isLoading } = useLeadsByExhibition(exhibitionId!);
    const [checked, setChecked] = useState<string[]>([]);
    const [allChecked, setAllChecked] = useState<boolean>(false);

    const queryClient = useQueryClient();
    const { createToast } = useToastContext();
    const mutationDelete = useDeleteLeads();
    const mutationSync = useSyncLeads();

    const onCheckAll = () => {
        if (!data) return;

        if (allChecked) {
            setChecked([]);
            setAllChecked(false);
        } else {
            const allIds = data.map((lead) => lead.id);
            setChecked(allIds);
            setAllChecked(true);
        }
    };

    const onDeleteLeads = () => {
        mutationDelete.mutate(checked, {
            onSuccess: () => {
                createToast("success", "Suppresion réussie !", "Succès");
                exhibitionId &&
                    queryClient.invalidateQueries({
                        queryKey: leadKeys.byExhibition(exhibitionId),
                    });
                setChecked([]);
            },
            onError: () => {
                createToast(
                    "error",
                    "Impossible de supprimer les prospects, contactez votre administrateur",
                    "Erreur",
                );
            },
        });
    };

    const onSynchLeads = async () => {
        if (!data || !exhibitionId) return;
        mutationSync.mutate(
            { leadsIds: checked, exhibitionId },
            {
                onSuccess: () => {
                    createToast("success", "Synchronisation réussie !", "Succès");
                    setChecked([]);
                },
                onError: (e) => {
                    console.error(e); //FIXME : should log to a file or remote logging service
                    createToast(
                        "error",
                        "Impossible de synchroniser les prospects, contactez votre administrateur",
                        "Erreur",
                        //TODO : add error log or error data to ease debugging (app journal ?)
                    );
                },
            },
        );
    };
    
    const onExportLeads = async () => {
        if (!data) return;
        const csv = await exportLeadsToCSV(checked);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const filename = `leads_${exhibitionId}_${Date.now()}.csv`;

        // Use Chrome extension downloads API if available, otherwise fallback to a standard anchor download.
        // The browser war is real :D
        const w = window as any;
        if (w.chrome && w.chrome.downloads && typeof w.chrome.downloads.download === "function") {
            w.chrome.downloads.download({
                url,
                filename,
                saveAs: true,
            });
        } else {
            const a = document.createElement("a");
            a.href = url;
            a.download = filename;
            // Required for Firefox: add the element to the DOM
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    };

    return (
        <>
            <Breadcrumb.Root>
                <Breadcrumb.List>
                    <Breadcrumb.Item>
                        <Link to="/">Salons</Link>
                    </Breadcrumb.Item>
                    <Breadcrumb.Separator />
                    <Breadcrumb.Item>
                        <Link to="/">{exhibitionId}</Link>
                        {/* FIXME : fetch exhibition name */}
                    </Breadcrumb.Item>
                </Breadcrumb.List>
            </Breadcrumb.Root>
            <ActionBar.Root open={checked.length > 0}>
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
                                <DeleteDialog
                                    numItemsToDelete={checked.length}
                                    callback={onDeleteLeads}
                                />
                            </Dialog.Root>
                            <ActionBar.Separator />
                            <ActionBar.SelectionTrigger>
                                {checked.length} Sélectionné(s)
                            </ActionBar.SelectionTrigger>
                            <ActionBar.Separator />
                            <Button variant="outline" size="sm" onClick={onSynchLeads}>
                                <IoMdCloudUpload />
                                Synchroniser
                            </Button>
                            <ActionBar.Separator />
                            <Button variant="outline" size="sm" onClick={onExportLeads}>
                                <FaFileCsv  />
                                Exporter
                            </Button>
                        </ActionBar.Content>
                    </ActionBar.Positioner>
                </Portal>
            </ActionBar.Root>

            <Heading size="md" mb={4}>
                Prospects
            </Heading>

            <HStack alignItems="center" justify="space-between">
                <Checkbox.Root size="sm" checked={allChecked} onCheckedChange={onCheckAll}>
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                    <Checkbox.Label>Tout sélectionner</Checkbox.Label>
                </Checkbox.Root>

                <Link to={`/prospects/new/${exhibitionId}`}>
                    <Button variant="ghost">
                        <IoIosAdd />
                        Nouveau prospect
                    </Button>
                </Link>
            </HStack>

            <Gate isLoading={isLoading} error={error}>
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
};

export default LeadList;

const LeadCard = ({
    lead,
    checked,
    setChecked,
}: {
    lead: Lead;
    checked: string[];
    setChecked: Dispatch<SetStateAction<string[]>>;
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
        <CheckboxCard.Root
            checked={isChecked}
            onCheckedChange={handleCheckChange}
            variant="subtle"
            background="transparent"
            border="1px solid #ddd"
            colorPalette="blue"
        >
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
                        <Box
                            as="span"
                            color={lead.status === SyncStatus.SYNCED ? "green.400" : "grey.500"}
                        >
                            {lead.status === SyncStatus.SYNCED ? (
                                <IoMdCloudDone />
                            ) : (
                                <IoMdCloudOutline />
                            )}
                        </Box>
                        <Dialog.Root>
                            <Dialog.Trigger asChild>
                                <IconButton variant="ghost" size="sm">
                                    <IoMdMore />
                                </IconButton>
                            </Dialog.Trigger>
                            <LeadDetails lead={lead} />
                        </Dialog.Root>
                    </HStack>
                </Stack>
            </CheckboxCard.Control>
        </CheckboxCard.Root>
    );
};
