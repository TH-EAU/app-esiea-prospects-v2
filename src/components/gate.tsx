import { Spinner, Stack, Text } from "@chakra-ui/react";
import React, { Suspense } from "react";



export function Gate({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <Suspense
        fallback={ 
            <Stack gap={3} align="center" py={6}>
              <Spinner />
              <Text color="gray.600" fontSize="sm">
                Chargement…
              </Text>
            </Stack>
          }
      >
        {children}
      </Suspense>
  );
}