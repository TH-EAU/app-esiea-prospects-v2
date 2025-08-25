// ExhibitionsListSimple.tsx
import { Box, Heading, Badge, Text, Stack, SimpleGrid } from "@chakra-ui/react";
import { useExhibitions } from "@/hooks/exhibition.queries";
import { Gate } from "@/components/gate";
import type { Exhibition } from "@/models/Exhibition";

export function ExhibitionsList() {
  const { data } = useExhibitions();

  return (
    <Gate>
      <Box>
        <Heading size="md" mb={4}>
          Exhibitions
        </Heading>
        <SimpleGrid gap={2}>
          {data?.map((ex: Exhibition) => (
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
          ))}
        </SimpleGrid>
      </Box>
    </Gate>
  );
}
