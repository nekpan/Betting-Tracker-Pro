import { type Selection } from "@workspace/db";

export function computeCombinations(n: number, k: number): number[][] {
  const result: number[][] = [];
  const combo: number[] = [];

  function helper(start: number) {
    if (combo.length === k) {
      result.push([...combo]);
      return;
    }
    for (let i = start; i < n; i++) {
      combo.push(i);
      helper(i + 1);
      combo.pop();
    }
  }

  helper(0);
  return result;
}

export function computeSystemResult(
  selections: Pick<Selection, "odds" | "result">[],
  systemName: string,
  stakePerCombo: number
) {
  const [kStr, nStr] = systemName.split("/");
  const k = parseInt(kStr, 10);
  const n = parseInt(nStr, 10);

  if (n !== selections.length) {
    throw new Error(`System ${systemName} doesn't match selection count ${selections.length}`);
  }

  const combos = computeCombinations(selections.length, k);
  const combosCount = combos.length;
  const totalStake = stakePerCombo * combosCount;
  let totalReturn = 0;

  for (const combo of combos) {
    const allWin = combo.every((i) => selections[i].result === "win");
    if (allWin) {
      const comboOdds = combo.reduce((acc, i) => acc * selections[i].odds, 1);
      totalReturn += stakePerCombo * comboOdds;
    }
  }

  return {
    combosCount,
    totalStake,
    totalReturn,
    profit: totalReturn - totalStake,
  };
}

export function computeBetTotals(
  selections: Pick<Selection, "odds" | "result">[],
  systems: Array<{ systemName: string; stakePerCombo: number }>
) {
  let grandStake = 0;
  let grandReturn = 0;

  for (const sys of systems) {
    try {
      const result = computeSystemResult(selections, sys.systemName, sys.stakePerCombo);
      grandStake += result.totalStake;
      grandReturn += result.totalReturn;
    } catch {
      // skip invalid systems
    }
  }

  return { stake: grandStake, totalReturn: grandReturn, profit: grandReturn - grandStake };
}

export function getBetStatus(selections: Pick<Selection, "result">[]): "pending" | "settled" | "won" | "lost" {
  if (!selections.length) return "settled";
  const results = selections.map((s) => s.result);
  if (results.some((r) => r === "pending")) return "pending";
  if (results.every((r) => r === "win")) return "won";
  return "settled";
}
