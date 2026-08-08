export type Bytes32Hex = `0x${string}`;

export function normalizeBytes32(value: string): Bytes32Hex {
  const normalized = value.startsWith("0x") ? value : `0x${value}`;
  if (!/^0x[0-9a-fA-F]{64}$/.test(normalized)) {
    throw new Error("The membership order ID format is invalid. Please refresh the page and try again.");
  }
  return normalized as Bytes32Hex;
}
