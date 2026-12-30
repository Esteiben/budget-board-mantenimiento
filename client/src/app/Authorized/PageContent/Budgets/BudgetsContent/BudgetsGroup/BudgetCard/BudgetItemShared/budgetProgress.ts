import { roundAwayFromZero } from "~/helpers/utils";

/**
 * Computes the incremental percentage width for projected recurring transactions
 * on a budget progress bar without exceeding 100%.
 */
export const getProjectedProgressValue = (
  amount: number,
  projectedAmount: number,
  availableLimit: number,
  isIncome: boolean,
): number => {
  if (availableLimit <= 0) {
    return 0;
  }

  const signMultiplier = isIncome ? 1 : -1;
  const actualPercent = roundAwayFromZero(
    ((amount * signMultiplier) / availableLimit) * 100,
  );
  const actualProgressValue = Math.min(100, Math.max(0, actualPercent));

  const projectedPercent = roundAwayFromZero(
    ((projectedAmount * signMultiplier) / availableLimit) * 100,
  );
  const projectedProgressValue = Math.min(100, Math.max(0, projectedPercent));

  return Math.max(0, projectedProgressValue - actualProgressValue);
};
