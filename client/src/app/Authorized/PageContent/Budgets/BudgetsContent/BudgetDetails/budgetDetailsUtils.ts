import { getIsParentCategory } from "~/helpers/category";
import { getDateFromMonthsAgo } from "~/helpers/datetime";
import { isTransactionDirectlyCategorizedToCategory } from "~/helpers/transactions";
import { areStringsEqual } from "~/helpers/utils";
import { type ICategory } from "~/models/category";
import { type ITransaction } from "~/models/transaction";
import type dayjs from "~/shared/dayjs";

/**
 * Formats an ascending list of selected months into compact consecutive ranges
 * (e.g., "October 2026 - December 2026").
 */
export const buildMonthHeader = (
  sortedMonths: Date[],
  dayjsInstance: typeof dayjs,
): string => {
  const ranges: { start: Date; end: Date }[] = [];

  sortedMonths.forEach((month) => {
    const lastRange = ranges[ranges.length - 1];
    if (
      lastRange &&
      dayjsInstance(lastRange.end).add(1, "month").isSame(month, "month")
    ) {
      lastRange.end = month;
    } else {
      ranges.push({ start: month, end: month });
    }
  });

  return ranges
    .map(({ start, end }) => {
      const formattedStart = dayjsInstance(start).format("MMMM YYYY");
      return dayjsInstance(start).isSame(end, "month")
        ? formattedStart
        : `${formattedStart} - ${dayjsInstance(end).format("MMMM YYYY")}`;
    })
    .join(", ");
};

/**
 * Expands a single selected month into the chart lookback window, or preserves
 * the explicitly selected months when multiple months are active.
 */
export const buildChartMonths = (
  sortedMonths: Date[],
  lookbackMonths: number,
): Date[] => {
  const singleMonth = sortedMonths[0];
  if (sortedMonths.length === 1 && singleMonth) {
    return Array.from({ length: lookbackMonths }, (_, index) =>
      getDateFromMonthsAgo(index, singleMonth),
    );
  }
  return sortedMonths;
};

/**
 * Determines whether a transaction or recurring forecast occurrence belongs
 * to the target budget category (parent, subcategory, or direct-parent only).
 */
export const matchesBudgetCategory = (
  item: Pick<ITransaction, "category" | "subcategory">,
  category: string | null,
  directParentOnly: boolean,
  allCategories: ICategory[],
): boolean => {
  if (directParentOnly) {
    return isTransactionDirectlyCategorizedToCategory(item, category ?? "");
  }

  if (!category || getIsParentCategory(category, allCategories)) {
    return areStringsEqual(item.category ?? "", category ?? "");
  }

  return areStringsEqual(item.subcategory ?? "", category);
};
