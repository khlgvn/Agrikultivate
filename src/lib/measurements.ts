export type UnitType = 'count' | 'weight' | 'volume';

export interface UnitDef {
  name: string;
  symbol: string;
  type: UnitType;
  // conversion factor to base unit of the type (base: pieces for count, kg for weight, L for volume)
  toBase: number;
}

// Base units: count -> pieces, weight -> kg, volume -> L
export const UNITS: Record<string, UnitDef> = {
  // count
  pieces: { name: 'Pieces',  symbol: 'pcs',    type: 'count',  toBase: 1 },
  pcs:    { name: 'Pieces',  symbol: 'pcs',    type: 'count',  toBase: 1 }, // alias for pieces
  box:    { name: 'Box',     symbol: 'box',    type: 'count',  toBase: 10 }, // 1 box = 10 pieces
  dozen:  { name: 'Dozen',   symbol: 'doz',    type: 'count',  toBase: 12 },
  doz:    { name: 'Dozen',   symbol: 'doz',    type: 'count',  toBase: 12 }, // alias for dozen
  bundle: { name: 'Bundle',  symbol: 'bundle', type: 'count',  toBase: 5 },

  // weight
  kg:     { name: 'Kilogram',   symbol: 'kg',   type: 'weight', toBase: 1 },
  g:      { name: 'Gram',       symbol: 'g',    type: 'weight', toBase: 0.001 },
  mg:     { name: 'Milligram',  symbol: 'mg',   type: 'weight', toBase: 0.000001 },
  sack:   { name: 'Sack',       symbol: 'sack', type: 'weight', toBase: 50 }, // 1 sack = 50 kg

  // volume
  L:      { name: 'Liter',      symbol: 'L',    type: 'volume', toBase: 1 },
  ml:     { name: 'Milliliter', symbol: 'ml',   type: 'volume', toBase: 0.001 },
};

export const UNIT_OPTIONS = Object.keys(UNITS);

// Seller flow: common units shown as pills (primary group)
export const COMMON_UNITS = ['kg', 'pcs', 'L', 'sack', 'doz'];

// Seller flow: secondary units (shown in "More options" expandable group)
export const MORE_UNITS = ['box', 'bundle', 'g', 'ml'];

// Convert value from one unit to another. Returns NaN if units are incompatible.
export function convert(value: number, fromUnit: string, toUnit: string): number {
  if (!fromUnit || !toUnit) return NaN;
  const from = UNITS[fromUnit];
  const to = UNITS[toUnit];
  if (!from || !to) return NaN;
  if (from.type !== to.type) return NaN; // incompatible types
  if (fromUnit === toUnit) return value;  // fast path — same unit
  const valueInBase = value * from.toBase; // e.g., grams -> kg base
  return valueInBase / to.toBase;
}

// Format a converted number cleanly: no decimals if whole, max 2 decimal places
export function formatQty(value: number): string {
  if (Number.isNaN(value)) return '?';
  const n = parseFloat(value.toFixed(2));
  return Number.isInteger(n) ? String(n) : String(n);
}

// Normalize to base unit symbol for display
export function baseUnitFor(type: UnitType) {
  if (type === 'count') return 'pieces';
  if (type === 'weight') return 'kg';
  return 'L';
}

export function unitType(unit: string): UnitType | null {
  const u = UNITS[unit];
  return u ? u.type : null;
}

// Get display name for a unit (e.g., 'kg' -> 'Kilogram (kg)')
export function getUnitDisplay(unitId: string): string {
  const unit = UNITS[unitId];
  if (!unit) return unitId;
  return `${unit.name} (${unit.symbol})`;
}

// Get all units compatible with a given unit (same type)
export function getCompatibleUnits(unitId: string): string[] {
  const unit = UNITS[unitId];
  if (!unit) return [];
  // Deduplicate — pcs/pieces and doz/dozen share types; exclude known aliases from the list
  const seen = new Set<string>();
  return Object.keys(UNITS).filter(id => {
    if (UNITS[id].type !== unit.type) return false;
    const sym = UNITS[id].symbol + UNITS[id].toBase; // unique key by symbol+factor
    if (seen.has(sym)) return false;
    seen.add(sym);
    return true;
  });
}

// Check if two units are compatible (same type, so conversion is possible)
export function areUnitsCompatible(unitA: string, unitB: string): boolean {
  const a = UNITS[unitA];
  const b = UNITS[unitB];
  if (!a || !b) return false;
  return a.type === b.type;
}

// Get all units of a specific type
export function getUnitsByType(type: UnitType): string[] {
  const seen = new Set<string>();
  return Object.keys(UNITS).filter(id => {
    if (UNITS[id].type !== type) return false;
    const sym = UNITS[id].symbol + UNITS[id].toBase;
    if (seen.has(sym)) return false;
    seen.add(sym);
    return true;
  });
}
