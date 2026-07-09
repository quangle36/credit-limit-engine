export const PARAMETER_GROUP_ORDER = [
  "System",
  "Demographic",
  "Loan",
  "Card",
  "Collection",
  "Underwriting",
  "Document",
  "Final",
  "R18"
] as const;

const parameterGroupRank = new Map<string, number>(
  PARAMETER_GROUP_ORDER.map((group, index) => [group, index])
);

export function compareParameterGroups(left: string, right: string) {
  const leftRank = parameterGroupRank.get(left) ?? PARAMETER_GROUP_ORDER.length;
  const rightRank = parameterGroupRank.get(right) ?? PARAMETER_GROUP_ORDER.length;

  return leftRank - rightRank || left.localeCompare(right);
}

export function sortParameterGroups(groups: string[]) {
  return [...groups].sort(compareParameterGroups);
}
