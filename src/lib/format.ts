export function formatPower(kva: number): string {
  if (kva >= 1000 && kva % 1000 === 0 && kva >= 10000) return `${kva / 1000} MVA`;
  return `${kva.toLocaleString("en-US").replace(/,/g, " ")} kVA`;
}

export function formatVoltage(kv: number): string {
  return `${kv} kV`;
}
