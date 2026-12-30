import { useField } from "@mantine/form";
import { useDisclosure } from "@mantine/hooks";
import { useTranslation } from "react-i18next";
import { useDeleteBudgetMutation } from "~/hooks/mutations/budgets/useDeleteBudgetMutation";
import { useUpdateBudgetMutation } from "~/hooks/mutations/budgets/useUpdateBudgetMutation";

interface UseBudgetItemEditorParams {
  budgetId: string | null;
  limit: number;
  rolloverStartMonth: string | null;
}

/**
 * Manages inline editing state, limit validation, and update/delete mutations
 * shared between parent and child budget item rows.
 */
export const useBudgetItemEditor = ({
  budgetId,
  limit,
  rolloverStartMonth,
}: UseBudgetItemEditorParams) => {
  const { t } = useTranslation();
  const updateBudgetMutation = useUpdateBudgetMutation();
  const deleteBudgetMutation = useDeleteBudgetMutation();

  const [isEditing, { toggle, close: closeEditing }] = useDisclosure(false);

  const newLimitField = useField<number | string>({
    initialValue: limit ?? 0,
    validate: (value) => (value !== "" ? null : t("invalid_limit")),
  });

  const toggleEditing = () => {
    if (!budgetId) {
      return;
    }
    newLimitField.setValue(limit);
    toggle();
  };

  const handleEdit = (
    newLimit?: number | string,
    newRolloverStartMonth?: string | null,
  ) => {
    if (newLimit === "" || !budgetId) {
      return;
    }
    updateBudgetMutation.mutate({
      id: budgetId,
      limit: Number(newLimit),
      rolloverStartMonth:
        newRolloverStartMonth === undefined
          ? rolloverStartMonth
          : newRolloverStartMonth,
    });
  };

  const handleDelete = (closeAfterDelete = false) => {
    if (!budgetId) {
      return;
    }
    deleteBudgetMutation.mutate(budgetId);
    if (closeAfterDelete) {
      closeEditing();
    }
  };

  return {
    isEditing,
    toggleEditing,
    closeEditing,
    newLimitField,
    handleEdit,
    handleDelete,
    isDeleting: deleteBudgetMutation.isPending,
  };
};
