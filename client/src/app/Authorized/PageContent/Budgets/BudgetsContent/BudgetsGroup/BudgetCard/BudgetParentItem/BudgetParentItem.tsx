import classes from "./BudgetParentItem.module.css";

import { Flex, Group, Stack } from "@mantine/core";
import {
  ActionIcon,
  BodyText,
  Button,
  HeadingText,
  Popover,
} from "@teelur/budget-board-ui";
import { ChevronDown, PencilIcon, TrashIcon } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import CategoryIconPicker from "~/components/CategoryIconPicker/CategoryIconPicker";
import { getCategoryIcon } from "~/helpers/category";
import { IBudget } from "~/models/budget";
import { type ICategoryNode } from "~/models/category";
import { useLocale } from "~/providers/LocaleProvider/LocaleProvider";
import { useTransactionCategories } from "~/providers/TransactionCategoryProvider/TransactionCategoryProvider";
import BudgetAmountSummary from "../BudgetItemShared/BudgetAmountSummary";
import BudgetItemProgress from "../BudgetItemShared/BudgetItemProgress";
import { useBudgetItemEditor } from "../BudgetItemShared/useBudgetItemEditor";
import RolloverButton from "../RolloverButton/RolloverButton";

interface BudgetParentItemProps {
  categoryNode: ICategoryNode;
  categoryToTransactionsTotalMap: Map<string, number>;
  categoryToRecurringForecastTotalMap: Map<string, number>;
  categoryToLimitsMap: Map<string, number>;
  categoryToBudgetsMap: Map<string, IBudget[]>;
  categoryToRolloverMap: Map<string, number>;
  selectedDate: Date | null;
  isCollapsed: boolean;
  isIncome: boolean;
  toggleCollapsed: () => void;
  hasChildren: boolean;
}

const BudgetParentItem = (props: BudgetParentItemProps): React.ReactNode => {
  const { t } = useTranslation();
  const { dayjs } = useLocale();
  const { allTransactionCategories } = useTransactionCategories();

  const categoryKey = props.categoryNode.value.toLowerCase();
  const categoryIcon = getCategoryIcon(
    props.categoryNode.value,
    allTransactionCategories,
  );

  // This is technically just a single budget, but there may be multiple instances
  // if multiple months are selected.
  const budgets = props.categoryToBudgetsMap.get(categoryKey) ?? [];
  const budget = props.selectedDate && budgets.length === 1 ? budgets[0] : null;

  const amount = props.categoryToTransactionsTotalMap.get(categoryKey) ?? 0;
  const projectedAmount =
    amount + (props.categoryToRecurringForecastTotalMap.get(categoryKey) ?? 0);

  const rollover = props.categoryToRolloverMap.get(categoryKey) ?? 0;
  const rolloverStartMonth = budgets[0]?.rolloverStartMonth ?? null;
  const parentRollsOver = budgets.some(
    (item) => item.rolloverStartMonth !== null,
  );
  const hasRolloverChildren = props.categoryNode.subCategories.some(
    (subCategory) =>
      (
        props.categoryToBudgetsMap.get(subCategory.value.toLowerCase()) ?? []
      ).some((item) => item.rolloverStartMonth !== null),
  );

  const limit = props.categoryToLimitsMap.get(categoryKey) ?? 0;
  const availableLimit = limit + rollover;
  const childLimitsTotal = props.categoryNode.subCategories.reduce(
    (acc, subCategory) => {
      const childLimit =
        props.categoryToLimitsMap.get(subCategory.value.toLowerCase()) ?? 0;
      return acc + childLimit;
    },
    0,
  );

  const {
    isEditing,
    toggleEditing,
    newLimitField,
    handleEdit,
    handleDelete,
  } = useBudgetItemEditor({
    budgetId: budget?.id ?? null,
    limit,
    rolloverStartMonth,
  });

  return (
    <Group gap="0.75rem" align="flex-start" wrap="nowrap">
      <Stack gap={0} w="100%">
        <Group
          justify="space-between"
          align="center"
          style={{ containerType: "inline-size" }}
          gap={0}
        >
          <Group gap="0.25rem" align="center">
            {props.hasChildren && (
              <ActionIcon
                variant="ghost"
                color="primary"
                size="compact-xs"
                aria-label={t("toggle_budget_category", {
                  category: props.categoryNode.value,
                })}
                aria-expanded={!props.isCollapsed}
                onClick={(e) => {
                  e.stopPropagation();
                  props.toggleCollapsed();
                }}
              >
                <ChevronDown
                  className={
                    props.isCollapsed ? classes.collapseIcon : undefined
                  }
                  size={18}
                />
              </ActionIcon>
            )}
            {isEditing && (
              <CategoryIconPicker
                category={props.categoryNode.value}
                icon={categoryIcon}
              />
            )}
            <HeadingText tone="primary" className={classes.title}>
              {!isEditing && categoryIcon.length > 0 ? `${categoryIcon} ` : ""}
              {props.categoryNode.value}
            </HeadingText>
            {budget && (
              <ActionIcon
                variant="ghost"
                color="primary"
                size="compact-xs"
                selected={isEditing}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleEditing();
                }}
              >
                <PencilIcon size={16} />
              </ActionIcon>
            )}
          </Group>
          <BudgetAmountSummary
            amount={amount}
            availableLimit={availableLimit}
            isIncome={props.isIncome}
            isEditing={isEditing}
            limitField={newLimitField}
            minLimit={childLimitsTotal}
            onSaveLimit={(newLimit) => handleEdit(newLimit)}
            textClassName={classes.text}
            ofSize="sm"
          />
        </Group>
        <BudgetItemProgress
          categoryLabel={props.categoryNode.value}
          amount={amount}
          projectedAmount={projectedAmount}
          availableLimit={availableLimit}
          rollover={
            parentRollsOver || hasRolloverChildren ? rollover : undefined
          }
          isIncome={props.isIncome}
          progressSize="sm"
        />
      </Stack>
      {isEditing && (
        <Flex
          style={{ alignSelf: "stretch" }}
          gap="0.25rem"
          onClick={(e) => e.stopPropagation()}
        >
          <RolloverButton
            category={props.categoryNode.value}
            rolloverStartMonth={rolloverStartMonth}
            budgetMonth={props.selectedDate ?? dayjs().toDate()}
            onChange={(newStartMonth) =>
              handleEdit(newLimitField.getValue(), newStartMonth)
            }
            disabledReason={
              hasRolloverChildren
                ? t("rollover_on_for_subcategories")
                : undefined
            }
          />
          <Popover>
            <Popover.Target>
              <ActionIcon
                variant="filled"
                color="error"
                size="compact-sm"
                h="100%"
              >
                <TrashIcon size="1rem" />
              </ActionIcon>
            </Popover.Target>
            <Popover.Dropdown maw={200}>
              <Stack gap={5}>
                <BodyText tone="primary" size="sm">
                  {t("confirm_delete_budget_message")}
                </BodyText>
                <BodyText tone="secondary" size="xs">
                  {t("all_children_will_also_be_deleted")}
                </BodyText>
                <Button
                  variant="filled"
                  color="error"
                  size="compact-xs"
                  onClick={() => handleDelete(true)}
                >
                  {t("delete")}
                </Button>
              </Stack>
            </Popover.Dropdown>
          </Popover>
        </Flex>
      )}
    </Group>
  );
};

export default BudgetParentItem;
