import { Avatar, DataList, Dialog, Heading, HStack, Portal, Separator, Stack, Text } from "@chakra-ui/react"

import type { Lead } from "@/models/Lead"

const LeadDetails = ({ lead }: { lead: Lead }) => {

    return (
        <Portal>
            <Dialog.Backdrop />
            <Dialog.Positioner>
                <Dialog.Content>
                    <Dialog.Header>
                        <Dialog.Title>Détails du prospect</Dialog.Title>
                    </Dialog.Header>
                    <Dialog.Body>
                        <Stack gap={5}>

                            <HStack alignItems="center">
                                <Avatar.Root colorPalette="blue" >
                                    <Avatar.Fallback name={`${lead.firstName} ${lead.lastName}`} />
                                </Avatar.Root>
                                <Stack>
                                    <Heading m={0} p={0} lineHeight={0.5} >{lead.firstName}</Heading>
                                    <Text fontWeight="lighter">{lead.lastName}</Text>
                                </Stack>
                            </HStack>
                            <Separator />
                            <DataList.Root>
                                <DataList.Item >
                                    <DataList.ItemLabel>Email</DataList.ItemLabel>
                                    <DataList.ItemValue>{lead.email}</DataList.ItemValue>
                                </DataList.Item>
                                <DataList.Item >
                                    <DataList.ItemLabel>Telephone</DataList.ItemLabel>
                                    <DataList.ItemValue>{lead.phone}</DataList.ItemValue>
                                </DataList.Item>
                                <DataList.Item >
                                    <DataList.ItemLabel>Ville</DataList.ItemLabel>
                                    <DataList.ItemValue>{lead.city}</DataList.ItemValue>
                                </DataList.Item>
                                <DataList.Item >
                                    <DataList.ItemLabel>CP</DataList.ItemLabel>
                                    <DataList.ItemValue>{lead.postalCode}</DataList.ItemValue>
                                </DataList.Item>
                                <DataList.Item >
                                    <DataList.ItemLabel>Pays</DataList.ItemLabel>
                                    <DataList.ItemValue>{lead.country}</DataList.ItemValue>
                                </DataList.Item>
                                <DataList.Item >
                                    <DataList.ItemLabel>Niveau d&lsquo;étude</DataList.ItemLabel>
                                    <DataList.ItemValue>{lead.studyLevel}</DataList.ItemValue>
                                </DataList.Item>
                                {/* <DataList.Item >
                                    <DataList.ItemLabel>Diplôme obtenu</DataList.ItemLabel>
                                    <DataList.ItemValue>{lead.diplomaName}</DataList.ItemValue>
                                </DataList.Item> */}
                                <DataList.Item >
                                    <DataList.ItemLabel>Programme visé</DataList.ItemLabel>
                                    <DataList.ItemValue>{lead.program}</DataList.ItemValue>
                                </DataList.Item>
                                {/* <DataList.Item >
                                    <DataList.ItemLabel>Spécialité</DataList.ItemLabel>
                                    <DataList.ItemValue>{lead.specialties}</DataList.ItemValue>
                                </DataList.Item> */}
                                <DataList.Item >
                                    <DataList.ItemLabel>Campus Souhaité</DataList.ItemLabel>
                                    <DataList.ItemValue>{lead.campus}</DataList.ItemValue>
                                </DataList.Item>
                                <DataList.Item >
                                    <DataList.ItemLabel>Année souhaitée</DataList.ItemLabel>
                                    <DataList.ItemValue>{lead.year}</DataList.ItemValue>
                                </DataList.Item>
                            </DataList.Root>
                        </Stack>
                    </Dialog.Body>
                </Dialog.Content>
            </Dialog.Positioner>
        </Portal>
    )
}

export default LeadDetails