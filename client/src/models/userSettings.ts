import { SUPPORTED_LANGUAGES } from "~/helpers/locale";

export interface IUserSettingsResponse {
  currency: string;
  decimalPlaces: number;
  language: string;
  dateFormat: string;
  budgetWarningThreshold: number;
  largeTransactionThreshold: number | null;
  recurringReminderLeadTimeDays: number;
  forceSyncLookbackMonths: number;
  disableBuiltInTransactionCategories: boolean;
  disableBuiltInAccountTypes: boolean;
  disableBuiltInAssetTypes: boolean;
  enableAutoCategorizer: boolean;
  autoCategorizerModelOID?: number;
  autoCategorizerLastTrained?: Date;
  autoCategorizerModelStartDate?: Date;
  autoCategorizerModelEndDate?: Date;
  autoCategorizerMinimumProbabilityPercentage: number;
}

export interface IUserSettingsUpdateRequest {
  currency?: string;
  decimalPlaces?: number;
  language?: string;
  dateFormat?: string;
  budgetWarningThreshold?: number;
  largeTransactionThreshold?: number | null;
  recurringReminderLeadTimeDays?: number;
  forceSyncLookbackMonths?: number;
  disableBuiltInTransactionCategories?: boolean;
  disableBuiltInAccountTypes?: boolean;
  disableBuiltInAssetTypes?: boolean;
  enableAutoCategorizer?: boolean;
  autoCategorizerModelOID?: number;
  autoCategorizerLastTrained?: Date;
  autoCategorizerModelStartDate?: Date;
  autoCategorizerModelEndDate?: Date;
  autoCategorizerMinimumProbabilityPercentage?: number;
}

export class LanguageItem {
  value: string = "";
  label: string = "";
}

export const Languages: LanguageItem[] = [
  { value: "default", label: "system_default" },
  ...SUPPORTED_LANGUAGES.map((language) => ({
    value: language.code,
    label: language.label,
  })),
];

export class DateFormatItem {
  value: string = "";
  label: string = "";
}

export const DATE_SEPARATOR_PLACEHOLDER = "{sep}";

export const DateFormats: DateFormatItem[] = [
  { value: "default", label: "system_default" },
  {
    value: `MM${DATE_SEPARATOR_PLACEHOLDER}DD${DATE_SEPARATOR_PLACEHOLDER}YYYY`,
    label: "mm_dd_yyyy",
  },
  {
    value: `DD${DATE_SEPARATOR_PLACEHOLDER}MM${DATE_SEPARATOR_PLACEHOLDER}YYYY`,
    label: "dd_mm_yyyy",
  },
  {
    value: `YYYY${DATE_SEPARATOR_PLACEHOLDER}MM${DATE_SEPARATOR_PLACEHOLDER}DD`,
    label: "yyyy_mm_dd",
  },
];
