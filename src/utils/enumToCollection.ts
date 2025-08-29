import { createListCollection, type ListCollection } from "@chakra-ui/react";

export default function enumToCollection<E extends Record<string, string>>(enumObj: E): ListCollection {
  return createListCollection({
    items: Object.values(enumObj).map((v) => ({
      value: v,
      label: v,
    })),
  });
}

export function arrayToCollection(values: string[]): ListCollection {
  return createListCollection({
    items: values.map((v) => ({
      value: v,
      label: v,
    })),
  });
}
