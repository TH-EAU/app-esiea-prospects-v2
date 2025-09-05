import { Alert, Center, Spinner } from "@chakra-ui/react";
import React from "react";



export function Gate({
  error,
  isLoading,
  children,
}: {
  error: Error | null,
  isLoading: boolean
  children: React.ReactNode,
}) {
  if (isLoading) {
    return (
      <Center>
        <Spinner />
      </Center>
    )
  }

  if (error) {
    return (
      <Alert.Root status="error" title="Erreur lors du chargement des salons">
        <Alert.Indicator />
        <Alert.Title>Erreur lors du chargement des salons</Alert.Title>
      </Alert.Root>
    )
  }

  else return (<>{children}</>)

}