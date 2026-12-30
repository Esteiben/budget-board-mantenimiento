import { Progress } from "@teelur/budget-board-ui";
import React from "react";
import { useTranslation } from "react-i18next";
import { useUserSettings } from "~/providers/UserSettingsProvider/UserSettingsProvider";
import BudgetMetrics from "../BudgetMetrics/BudgetMetrics";
import { getProjectedProgressValue } from "./budgetProgress";

interface BudgetItemProgressProps {
  categoryLabel: string;
  amount: number;
  projectedAmount: number;
  availableLimit: number;
  rollover?: number;
  isIncome: boolean;
  progressSize: "xs" | "sm";
}

/**
 * Renders the budget progress bar (including projected recurring amounts)
 * together with the summary metrics row.
 */
const BudgetItemProgress = (
  props: BudgetItemProgressProps,
): React.ReactNode => {
  const { t } = useTranslation();
  const { budgetWarningThreshold } = useUserSettings();

  const projectedProgressValue = React.useMemo(
    () =>
      getProjectedProgressValue(
        props.amount,
        props.projectedAmount,
        props.availableLimit,
        props.isIncome,
      ),
    [props.amount, props.projectedAmount, props.availableLimit, props.isIncome],
  );

  return (
    <>
      <Progress
        amount={props.amount}
        limit={props.availableLimit}
        label
        sections={
          projectedProgressValue > 0
            ? [
                {
                  ariaLabel: t("recurring_transactions"),
                  color: "muted",
                  striped: true,
                  value: projectedProgressValue,
                },
              ]
            : []
        }
        size={props.progressSize}
        type={props.isIncome ? "income" : "expense"}
        warningThreshold={budgetWarningThreshold}
        ariaLabel={props.categoryLabel}
      />
      <BudgetMetrics
        amount={props.amount}
        projectedAmount={props.projectedAmount}
        limit={props.availableLimit}
        rollover={props.rollover}
        isIncome={props.isIncome}
      />
    </>
  );
};

export default BudgetItemProgress;
