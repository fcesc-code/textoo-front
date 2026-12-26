function findMax<Key extends string, Element extends Record<Key, unknown>>(
  array: Element[],
  sortProperty: Key
): Element[Key] {
  return array.reduce((a, b) =>
    a[sortProperty] >= b[sortProperty] ? a : b
  )[sortProperty];
}

function arraySort<Key extends string, Element extends Record<Key, number>>(
  array: Element[],
  sortProperty: Key
): Element[] {
  return [...array].sort((a, b) => a[sortProperty] - b[sortProperty]);
}

export const CustomArrayMethods = {
  findMax,
  arraySort,
};
