import { Box, Heading, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import { IoIosArrowForward } from "react-icons/io";
import { Link } from "react-router";

import { Gate } from "@/components/gate";
import { useExhibitions } from "@/hooks/exhibition.queries";
import type { Exhibition } from "@/models/Exhibition";

const ExhibitionsList = () => {
  const { data, isLoading, error } = useExhibitions();

  return (
    <Gate error={error} isLoading={isLoading} >
      <Box>
        <Heading size="md" mb={4}>
          Salons
        </Heading>
        <SimpleGrid gap={2}>
          {data?.map((ex: Exhibition) => (
            <ExhibitionCard exhibition={ex} key={ex.id} />
          ))}
        </SimpleGrid>
      </Box>
    </Gate>
  );
}

export default ExhibitionsList


const ExhibitionCard = ({ exhibition }: { exhibition: Exhibition }) => {
  return (
    <Link to={`/prospects/${exhibition.id}`}>
      <Box key={exhibition.id} p={3} borderWidth="1px" borderRadius="md">
        <Stack direction="row" justify="space-between" align="center">
          <Box>
            <Text fontWeight="semibold">{exhibition.name}</Text>
            <Text fontSize="sm" color="gray.600">
              {new Date(exhibition.createdAt).toLocaleDateString()}
            </Text>
          </Box>
          {/* <Stack direction="row" align="center">
            {exhibition.active && <Badge colorScheme="green">Active</Badge>}
            {exhibition.remoteId && <Badge>Remote</Badge>}
          </Stack> */}
          <IoIosArrowForward />
        </Stack>
      </Box>
    </Link>)
}