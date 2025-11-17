"use client"

import { Stat } from "@chakra-ui/react"

type StatisticProps = {
  value: number
  label?: string
  //TODO : improve typing here
  isMatched?: boolean
  isWarning?: boolean
}

const Statistic = ({ value, label = "Enregistrés", isMatched = false, isWarning = false }: StatisticProps) => {
  const color = isMatched ? "green.400" : isWarning ? "orange.400" : undefined;
  return (
    <Stat.Root display="flex" flexDirection="column" alignItems="flex-end" minW="72px">
      <Stat.Label fontSize="sm" color="gray.600">{label}</Stat.Label>
      <Stat.ValueText fontSize="lg" fontWeight="semibold" color={color}>{value}</Stat.ValueText>
    </Stat.Root>
  )
}

export default Statistic