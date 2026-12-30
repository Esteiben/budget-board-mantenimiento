import { Group, Stack } from "@mantine/core";
import {
  AmountText,
  BodyText,
  CollapsibleCard,
  Drawer,
  HeadingText,
  Skeleton,
} from "@teelur/budget-board-ui";
import React from "react";
import { useTranslation } from "react-i18next";
import MonthlySpendingChart from "~/components/Charts/MonthlySpendingChart/MonthlySpendingChart";
import RecurringAmountRange from "~/components/RecurringAmountRange/RecurringAmountRange";
import RecurringPaymentStatusBadge from "~/components/RecurringPaymentStatusBadge/RecurringPaymentStatusBadge";
import { getCategoryIcon } from "~/helpers/category";
import { areStringsEqual } from "~/helpers/utils";
import { useRecurringForecastQueries } from "~/hooks/queries/useRecurringForecastQueries";
import { useTransactionsQuery } from "~/hooks/queries/useTransactionsQuery";
import { CategoryTypes } from "~/models/category";
import { RecurringPaymentStatuses } from "~/models/recurringRule";
import { useLocale } from "~/providers/LocaleProvider/LocaleProvider";
import { usePrivacyMode } from "~/providers/PrivacyModeProvider/PrivacyModeProvider";
import { useTransactionCategories } from "~/providers/TransactionCategoryProvider/TransactionCategoryProvider";
import { useUserSettings } from "~/providers/UserSettingsProvider/UserSettingsProvider";
import TransactionCards from "./TransactionCards/TransactionCards";
import {
  buildChartMonths,
  buildMonthHeader,
  matchesBudgetCategory,
} from "./budgetDetailsUtils";

interface BudgetDetailsProps {
  isOpen: boolean;
  close: () => void;
  category: string | null;
  months: Date[];
  directParentOnly: boolean;
}

const CHART_LOOKBACK_MONTHS = 6;

const BudgetDetails = (props: BudgetDetailsProps): React.ReactNode => {
  const { t } = useTranslation();
  const { dayjs, intlLocale } = useLocale();
  const { preferredCurrency, decimalPlaces } = useUserSettings();
  const { allTransactionCategories, getCategoryType } =
    useTransactionCategories();
  const { isPrivacyModeEnabled } = usePrivacyMode();
  const transactionsQuery = useTransactionsQuery();
  const forecastQueries = useRecurringForecastQueries({
    months: props.months,
    enabled: props.isOpen && props.months.length > 0,
  });

  const categoryIcon = getCategoryIcon(
    props.category ?? "",
    allTransactionCategories,
  );

  const selectedMonths = [...props.months].sort(
    (a, b) => a.getTime() - b.getTime(),
  );
  const monthHeader = buildMonthHeader(selectedMonths, dayjs);
  const selectedMonthKeys = new Set(
    selectedMonths.map((month) => dayjs(month).format("YYYY-MM")),
  );
  const chartMonths = buildChartMonths(selectedMonths, CHART_LOOKBACK_MONTHS);
  const chartMonthKeys = new Set(
    chartMonths.map((month) => dayjs(month).format("YYYY-MM")),
  );

  const matchesSelectedCategory = (item: {
    category: string | null;
    subcategory: string | null;
  }): boolean =>
    matchesBudgetCategory(
      item,
      props.category,
      props.directParentOnly,
      allTransactionCategories,
    );

  const transactionsForSelectedCategory = (
    transactionsQuery.data ?? []
  ).filter(matchesSelectedCategory);

  const transactionsForCategory = transactionsForSelectedCategory.filter(
    (transaction) =>
      chartMonthKeys.has(dayjs(transaction.date).format("YYYY-MM")),
  );

  const transactionsForCategoryForSelectedMonths =
    transactionsForSelectedCategory.filter((transaction) =>
      selectedMonthKeys.has(dayjs(transaction.date).format("YYYY-MM")),
    );

  const forecastForCategory = (forecastQueries.data ?? [])
    .filter(matchesSelectedCategory)
    .sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf());

  const isExpenseCategory = areStringsEqual(
    getCategoryType(props.category ?? ""),
    CategoryTypes.Expense,
  );

  const getContent = (): React.ReactNode => {
    if (transactionsQuery.isPending) {
      return <Skeleton height={425} />;
    }

    if (selectedMonths.length === 0 || !props.category) {
      return null;
    }

    return (
      <Stack gap="1rem">
        <Group justify="space-between" align="center">
          <Stack gap={0}>
            <BodyText tone="secondary" size="xs">
              {t("category")}
            </BodyText>
            <BodyText tone="primary" size="lg" fw={500}>
              {categoryIcon.length > 0 ? `${categoryIcon} ` : ""}
              {props.category ?? t("no_category")}
            </BodyText>
            {props.directParentOnly && (
              <BodyText tone="secondary" size="sm">
                {t("no_subcategory")}
              </BodyText>
            )}
          </Stack>
          <Stack gap={0}>
            <BodyText tone="secondary" size="xs">
              {t("month")}
            </BodyText>
            <BodyText tone="primary" size="lg" fw={500}>
              {monthHeader}
            </BodyText>
          </Stack>
        </Group>
        <Stack gap="0.5rem">
          <CollapsibleCard
            title={
              <HeadingText tone="heading" level={5}>
                {isExpenseCategory ? t("expense_trends") : t("income_trends")}
              </HeadingText>
            }
          >
            <MonthlySpendingChart
              transactions={transactionsForCategory}
              months={chartMonths}
              includeYAxis={false}
              invertData={isExpenseCategory}
            />
          </CollapsibleCard>
          <CollapsibleCard
            title={
              <HeadingText tone="heading" level={5}>
                {t("recent_transactions")}
              </HeadingText>
            }
          >
            <TransactionCards
              transactions={transactionsForCategoryForSelectedMonths}
              categories={allTransactionCategories}
            />
          </CollapsibleCard>
          <CollapsibleCard
            title={
              <HeadingText tone="heading" level={5}>
                {t("projected")}
              </HeadingText>
            }
          >
            {forecastQueries.isPending ? (
              <Skeleton height={35} />
            ) : forecastForCategory.length > 0 ? (
              <Stack gap="0.25rem">
                {forecastForCategory.map((occurrence) => (
                  <Group
                    key={`${occurrence.ruleID}-${occurrence.date}`}
                    justify="space-between"
                  >
                    <Group gap="0.5rem">
                      <BodyText tone="primary" size="sm" fw={500}>
                        {dayjs(occurrence.date).format("LL")}
                      </BodyText>
                      {occurrence.status !==
                        RecurringPaymentStatuses.Upcoming && (
                        <RecurringPaymentStatusBadge
                          status={occurrence.status}
                        />
                      )}
                    </Group>
                    <Group gap="0.5rem">
                      <RecurringAmountRange range={occurrence} />
                      <AmountText
                        size="sm"
                        amount={occurrence.amount}
                        isSensitive={isPrivacyModeEnabled}
                        locale={intlLocale}
                        currency={preferredCurrency}
                        decimalPlaces={decimalPlaces}
                      />
                    </Group>
                  </Group>
                ))}
              </Stack>
            ) : (
              <BodyText tone="muted" size="sm">
                {t("no_projected_transactions")}
              </BodyText>
            )}
          </CollapsibleCard>
        </Stack>
      </Stack>
    );
  };

  return (
    <Drawer
      opened={props.isOpen}
      onClose={props.close}
      position="right"
      size="md"
      title={t("budget_details")}
    >
      {getContent()}
    </Drawer>
  );
};

export default BudgetDetails;
