import React from "react";
import { useTranslation } from "react-i18next";
import { useUserSettingsQuery } from "~/hooks/queries/useUserSettingsQuery";
import { resolverCodigoIdioma } from "~/helpers/locale";

export interface UserSettingsContextValue {
  preferredCurrency: string;
  decimalPlaces: number;
  preferredLanguage: string;
  preferredDateFormat: string;
  budgetWarningThreshold: number;
  largeTransactionThreshold: number | null;
  recurringReminderLeadTimeDays: number;
  forceSyncLookbackMonths: number;
  disableBuiltInAccountTypes: boolean;
  disableBuiltInAssetTypes: boolean;
  disableBuiltInTransactionCategories: boolean;
  enableAutoCategorizer: boolean;
  autoCategorizerModelOID: number | null;
  autoCategorizerLastTrained: Date | null;
  autoCategorizerModelStartDate: Date | null;
  autoCategorizerModelEndDate: Date | null;
  autoCategorizerMinimumProbabilityPercentage: number;
}

export const UserSettingsContext =
  React.createContext<UserSettingsContextValue>({
    preferredCurrency: "USD",
    decimalPlaces: 2,
    preferredLanguage: "default",
    preferredDateFormat: "default",
    budgetWarningThreshold: 80,
    largeTransactionThreshold: null,
    recurringReminderLeadTimeDays: 3,
    forceSyncLookbackMonths: 0,
    disableBuiltInAccountTypes: false,
    disableBuiltInAssetTypes: false,
    disableBuiltInTransactionCategories: false,
    enableAutoCategorizer: false,
    autoCategorizerModelOID: null,
    autoCategorizerLastTrained: null,
    autoCategorizerModelStartDate: null,
    autoCategorizerModelEndDate: null,
    autoCategorizerMinimumProbabilityPercentage: 70,
  });

export const UserSettingsProvider = ({
  children,
}: {
  children: React.ReactNode;
}): React.ReactNode => {
  const { i18n } = useTranslation();
  const userSettingsQuery = useUserSettingsQuery();

   React.useEffect(() => {
    if (userSettingsQuery.data?.language) {
      // "default" usa el idioma del navegador; en ambos casos el valor se
      // convierte a un idioma soportado antes de llegar a i18next.
      i18n.changeLanguage(
        resolverCodigoIdioma(
          userSettingsQuery.data.language,
          navigator.language,
        ),
      );
    }
  }, [userSettingsQuery.data?.language, i18n]);
  
  const userSettingsValue: UserSettingsContextValue = {
    preferredCurrency: userSettingsQuery.data?.currency ?? "USD",
    decimalPlaces: userSettingsQuery.data?.decimalPlaces ?? 2,
    preferredLanguage: userSettingsQuery.data?.language ?? "default",
    preferredDateFormat: userSettingsQuery.data?.dateFormat ?? "default",
    budgetWarningThreshold:
      userSettingsQuery.data?.budgetWarningThreshold ?? 80,
    largeTransactionThreshold:
      userSettingsQuery.data?.largeTransactionThreshold ?? null,
    recurringReminderLeadTimeDays:
      userSettingsQuery.data?.recurringReminderLeadTimeDays ?? 3,
    disableBuiltInAccountTypes:
      userSettingsQuery.data?.disableBuiltInAccountTypes ?? false,
    disableBuiltInAssetTypes:
      userSettingsQuery.data?.disableBuiltInAssetTypes ?? false,
    forceSyncLookbackMonths:
      userSettingsQuery.data?.forceSyncLookbackMonths ?? 0,
    disableBuiltInTransactionCategories:
      userSettingsQuery.data?.disableBuiltInTransactionCategories ?? false,
    enableAutoCategorizer:
      userSettingsQuery.data?.enableAutoCategorizer ?? false,
    autoCategorizerModelOID:
      userSettingsQuery.data?.autoCategorizerModelOID ?? null,
    autoCategorizerLastTrained:
      userSettingsQuery.data?.autoCategorizerLastTrained ?? null,
    autoCategorizerModelStartDate:
      userSettingsQuery.data?.autoCategorizerModelStartDate ?? null,
    autoCategorizerModelEndDate:
      userSettingsQuery.data?.autoCategorizerModelEndDate ?? null,
    autoCategorizerMinimumProbabilityPercentage:
      userSettingsQuery.data?.autoCategorizerMinimumProbabilityPercentage ?? 70,
  };

  return (
    <UserSettingsContext.Provider value={userSettingsValue}>
      {children}
    </UserSettingsContext.Provider>
  );
};

export const useUserSettings = () => React.useContext(UserSettingsContext);
