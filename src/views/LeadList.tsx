import { Box, Button, Heading, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import { Link, useParams } from "react-router";

import { Gate } from "@/components/gate";
import { Toaster } from "@/components/ui/toaster";
import { useLeadsByExhibition } from "@/hooks/lead.queries";
import type { Lead } from "@/models/Lead";

const LeadList = () => {

    const { id } = useParams()
    const { data, error, isLoading } = useLeadsByExhibition(id!)

    return (
        <>
            <Toaster />
            <Heading size="md" mb={4}>
                Prospects
            </Heading>
            <Link to={`/prospects/new/${id}`}>
                <Button>Nouveau prospect</Button>
            </Link >
            <Button>Synchroniser</Button>
            <Gate isLoading={isLoading} error={error} >
                <Box>
                    <SimpleGrid gap={2}>
                        {data?.map((lead: Lead) => (

                            <Box key={lead.id} p={3} borderWidth="1px" borderRadius="md">
                                <Stack direction="row" justify="space-between" align="center">
                                    <Box>
                                        <Text fontWeight="semibold">{lead.firstName} {lead.lastName}</Text>

                                    </Box>

                                </Stack>
                            </Box>

                        ))}
                    </SimpleGrid>
                </Box>
            </Gate>
        </>
    );
}

export default LeadList