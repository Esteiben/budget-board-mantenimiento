import { Group } from "@mantine/core";
import { UseFieldReturnType } from "@mantine/form";
import { AmountText, BodyText } from "@teelur/budget-board-ui";
import React from "react";
import { Trans } from "react-i18next";
import { SignDisplay } from "~/helpers/currency";
import { useLocale } from "~/providers/LocaleProvider/LocaleProvider";
import { usePrivacyMode } from "~/providers/PrivacyModeProvider/PrivacyModeProvider";
import { useUserSettings } from "~/providers/UserSettingsProvider/UserSettingsProvider";
import BudgetLimitInput from "../BudgetLimitInput/BudgetLimitInput";

interface BudgetAmountSummaryProps {
  amount: number;
  availableLimit: number;
  isIncome: boolean;
  isEditing: boolean;
  limitField: UseFieldReturnType<number | string>;
  minLimit: number;
  onSaveLimit: (limit: number | string) => void;
  textClassName?: string;
  ofSize?: "sm";
  ofClassName?: string;
  limitWarningThreshold?: number;
}

/**
 * Renders the "spent of limit" header summary and switches the limit token
 * to an inline numeric editor when editing mode is active.
 */
const BudgetAmountSummary = (
  props: BudgetAmountSummaryProps,
): React.ReactNode => {
  const { intlLocale } = useLocale();
  const { preferredCurrency } = useUserSettings();
  const { isPrivacyModeEnabled } = usePrivacyMode();

  return (
    <Group gap="0.25rem" justify="flex-end" align="center">
      <Trans
        i18nKey="x_of_y"
        components={[
          <AmountText
            amount={props.amount}
            disableStatusColor
            size="md"
            isSensitive={isPrivacyModeEnabled}
            locale={intlLocale}
            currency={preferredCurrency}
            decimalPlaces={0}
            signDisplay={SignDisplay.Auto}
            invertSign={!props.isIncome}
            className={props.textClassName}
            key="amount"
          />,
          <BodyText
            tone="secondary"
            size={props.ofSize}
            className={props.ofClassName}
            key="of"
          />,
          props.isEditing ? (
            <BudgetLimitInput
              field={props.limitField}
              onSave={props.onSaveLimit}
              min={props.minLimit}
              key="total-edit"
            />
          ) : (
            <AmountText
              amount={props.availableLimit}
              disableStatusColor
              size="md"
              isSensitive={isPrivacyModeEnabled}
              warningThreshold={props.limitWarningThreshold}
              locale={intlLocale}
              currency={preferredCurrency}
              decimalPlaces={0}
              signDisplay={SignDisplay.Auto}
              className={props.textClassName}
              key="total"
            />
          ),
        ]}
      />
    </Group>
  );
};

export default BudgetAmountSummary;
