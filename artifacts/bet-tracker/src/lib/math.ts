/**
 * Calculate combinations (n choose k)
 */
export function combinations(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  if (k > n / 2) k = n - k;
  let c = 1;
  for (let i = 1; i <= k; i++) {
    c = (c * (n - i + 1)) / i;
  }
  return c;
}

export function parseSystemText(systemText: string, selectionsCount: number): { valid: boolean; systems: { k: number; n: number; combos: number }[] } {
  if (!systemText) return { valid: false, systems: [] };
  
  const parts = systemText.split(",").map(p => p.trim());
  const systems: { k: number; n: number; combos: number }[] = [];
  
  for (const part of parts) {
    const match = part.match(/^(\d+)\/(\d+)$/);
    if (!match) return { valid: false, systems: [] };
    
    const k = parseInt(match[1], 10);
    const n = parseInt(match[2], 10);
    
    if (n !== selectionsCount) return { valid: false, systems: [] };
    if (k <= 0 || k > n) return { valid: false, systems: [] };
    
    systems.push({
      k,
      n,
      combos: combinations(n, k)
    });
  }
  
  return { valid: systems.length > 0, systems };
}
