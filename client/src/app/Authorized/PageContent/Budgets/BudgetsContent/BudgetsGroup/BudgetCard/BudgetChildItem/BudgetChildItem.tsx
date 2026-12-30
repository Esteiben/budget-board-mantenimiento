import classes from "./BudgetChildItem.module.css";

import { Group, Stack } from "@mantine/core";
import { ActionIcon, BodyText } from "@teelur/budget-board-ui";
import { PencilIcon, TrashIcon } from "lucide-react";
import React from "react";
import CategoryIconPicker from "~/components/CategoryIconPicker/CategoryIconPicker";
import { useUserSettings } from "~/providers/UserSettingsProvider/UserSettingsProvider";
import BudgetAmountSummary from "../BudgetItemShared/BudgetAmountSummary";
import BudgetItemProgress from "../BudgetItemShared/BudgetItemProgress";
import { useBudgetItemEditor } from "../BudgetItemShared/useBudgetItemEditor";
import RolloverButton from "../RolloverButton/RolloverButton";

interface BudgetChildItemProps {
  id: string;
  categoryValue: string;
  amount: number;
  projectedAmount?: number;
  limit: number;
  rollover: number;
  rolloverStartMonth: string | null;
  rolloverDisabledReason?: string;
  isIncome: boolean;
  icon: string;
  selectedDate: Date;
}

const BudgetChildItem = (props: BudgetChildItemProps): React.ReactNode => {
  const { budgetWarningThreshold } = useUserSettings();

  const projectedAmount = props.projectedAmount ?? props.amount;
  const availableLimit = props.limit + props.rollover;

  const {
    isEditing,
    toggleEditing,
    newLimitField,
    handleEdit,
    handleDelete,
    isDeleting,
  } = useBudgetItemEditor({
    budgetId: props.id.length > 0 ? props.id : null,
    limit: props.limit,
    rolloverStartMonth: props.rolloverStartMonth,
  });

  return (
    <Group pl="1rem" gap="0.75rem" align="flex-start" wrap="nowrap">
      <Stack gap={0} w="100%">
        <Group
          justify="space-between"
          align="center"
          style={{ containerType: "inline-size" }}
        >
          <Group gap="0.25rem" align="center">
            {isEditing && (
              <CategoryIconPicker
                category={props.categoryValue}
                icon={props.icon}
                size="compact-xs"
              />
            )}
            <BodyText tone="primary" fw={500} className={classes.title}>
              {!isEditing && props.icon.length > 0 ? `${props.icon} ` : ""}
              {props.categoryValue}
            </BodyText>
            {props.id.length > 0 && (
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
            amount={props.amount}
            availableLimit={availableLimit}
            isIncome={props.isIncome}
            isEditing={isEditing}
            limitField={newLimitField}
            minLimit={0}
            onSaveLimit={(newLimit) => handleEdit(newLimit)}
            textClassName={classes.text}
            ofClassName={classes.text}
            limitWarningThreshold={budgetWarningThreshold}
          />
        </Group>
        <BudgetItemProgress
          categoryLabel={props.categoryValue}
          amount={props.amount}
          projectedAmount={projectedAmount}
          availableLimit={availableLimit}
          rollover={
            props.rolloverStartMonth !== null ? props.rollover : undefined
          }
          isIncome={props.isIncome}
          progressSize="xs"
        />
      </Stack>
      {isEditing && (
        <Group style={{ alignSelf: "stretch" }} gap="0.25rem" wrap="nowrap">
          <RolloverButton
            category={props.categoryValue}
            rolloverStartMonth={props.rolloverStartMonth}
            budgetMonth={props.selectedDate}
            onChange={(newStartMonth) =>
              handleEdit(newLimitField.getValue(), newStartMonth)
            }
            disabledReason={props.rolloverDisabledReason}
          />
          <ActionIcon
            variant="filled"
            color="error"
            size="compact-sm"
            h="100%"
            disabled={isDeleting}
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(false);
            }}
          >
            <TrashIcon size="1rem" />
          </ActionIcon>
        </Group>
      )}
    </Group>
  );
};

export default BudgetChildItem;
