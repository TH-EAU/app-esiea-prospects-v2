import { Badge, Box, Heading, SimpleGrid,Stack, Text } from "@chakra-ui/react";
import { Link } from "react-router";

import { Gate } from "@/components/gate";
import { useExhibitions } from "@/hooks/exhibition.queries";
import type { Exhibition } from "@/models/Exhibition";

const ExhibitionsList = () => {
  const { data, isLoading, error } = useExhibitions();

  console.log(data)


  return (
    <Gate error={error} isLoading={isLoading} >
      <Box>
        <Heading size="md" mb={4}>
          Exhibitions
        </Heading>
        <SimpleGrid gap={2}>
          {data?.map((ex: Exhibition) => (
            <Link key={ex.id} to={`/prospects/${ex.id}`}>
              <Box key={ex.id} p={3} borderWidth="1px" borderRadius="md">
                <Stack direction="row" justify="space-between" align="center">
                  <Box>
                    <Text fontWeight="semibold">{ex.name}</Text>
                    <Text fontSize="sm" color="gray.600">
                      {new Date(ex.createdAt).toLocaleDateString()}
                    </Text>
                  </Box>
                  <Stack direction="row" align="center">
                    {ex.active && <Badge colorScheme="green">Active</Badge>}
                    {ex.remoteId && <Badge>Remote</Badge>}
                  </Stack>
                </Stack>
              </Box>
            </Link>
          ))}
        </SimpleGrid>
      </Box>
    </Gate>
  );
}

export default ExhibitionsList