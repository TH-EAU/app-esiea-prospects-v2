import { Box, Heading, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import { IoIosArrowForward } from "react-icons/io";
import { Link } from "react-router";

import { Gate } from "@/components/gate";
import Statistic from "@/components/statistics";
import { useExhibitions } from "@/hooks/exhibition.queries";
import { useProspectCount, useProspectSyncedCount } from "@/hooks/lead.queries";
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
          {data?.sort((a,b)=>{
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()                        
          }).map((ex: Exhibition) => (
            <ExhibitionCard exhibition={ex} key={ex.id} />
          ))}
        </SimpleGrid>
      </Box>
    </Gate>
  );
}

export default ExhibitionsList

const ExhibitionCard = ({ exhibition }: { exhibition: Exhibition }) => {
  const { data: count = 0, isLoading: isLoadingCount } = useProspectCount(exhibition.id);
  const { data: syncedCount = 0, isLoading: isLoadingSynced } = useProspectSyncedCount(exhibition.id);
  const countsLoaded = !isLoadingCount && !isLoadingSynced;
  const isMatched = countsLoaded && count === syncedCount;
  const isWarning = countsLoaded && count !== syncedCount;

  return (
    <Link to={`/prospects/${exhibition.id}`}>
      <Box key={exhibition.id} p={3} borderWidth="1px" borderRadius="md" data-testid="exhibition-item">
        <Stack direction="row"  justify="space-between" align="center" flexBasis="2">
          <Box>
            <Text fontWeight="semibold">{exhibition.name}</Text>
            <Text fontSize="sm" color="gray.600">
              {new Date(exhibition.createdAt).toLocaleDateString()}
            </Text>
          </Box>
          <Stack direction="row" justify="flex-end" align="center" gap={4}>
          {(isLoadingCount || count > 0) && (
            <Stack direction="row" gap={6} align="right" alignSelf="flex-end">
              <Statistic value={isLoadingCount ? 0 : count} isMatched={isMatched} />
              <Statistic value={isLoadingSynced ? 0 : syncedCount} label="Synchronisés" isMatched={isMatched} isWarning={isWarning} />
            </Stack>
          )}
          <IoIosArrowForward />
          </Stack>
        </Stack>
      </Box>
    </Link>)
}
