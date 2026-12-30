import React from "react";
import { useTranslation } from "react-i18next";
import dayjs from "~/shared/dayjs";
import { getCurrencySymbol } from "~/helpers/currency";
import {
  obtenerSeparadoresNumericos,
  resolverIdiomaSoportado,
} from "~/helpers/locale";
import { useUserSettingsQuery } from "~/hooks/queries/useUserSettingsQuery";

export interface LocaleContextValue {
  dayjs: typeof dayjs;
  dayjsLocale: string;
  intlLocale: string;
  dateFormat: string;
  longDateFormat: string;
  decimalSeparator: string;
  thousandsSeparator: string;
  currencySymbol: string;
}

export const LocaleContext = React.createContext<LocaleContextValue>({
  dayjs,
  dayjsLocale: "en",
  intlLocale: "en-US",
  dateFormat: "L",
  longDateFormat: "LL",
  decimalSeparator: ".",
  thousandsSeparator: ",",
  currencySymbol: "$",
});

export const LocaleProvider = ({
  children,
}: {
  children: React.ReactNode;
}): React.ReactNode => {
  const { i18n } = useTranslation();
  const userSettingsQuery = useUserSettingsQuery();

  const getLongDateFormat = (dateFormat: string): string => {
    // Extract separator and normalize format to determine pattern
    const separatorMatch = dateFormat.match(/^[A-Z]+(.)[A-Z]+\1[A-Z]+$/);
    if (!separatorMatch || separatorMatch.length < 2) {
      return "LL";
    }

    const separator = separatorMatch[1]!;
    const normalizedFormat = dateFormat.replaceAll(separator, "/");

    switch (normalizedFormat) {
      case "MM/DD/YYYY":
        return "MMMM D, YYYY";
      case "DD/MM/YYYY":
        return "D MMMM YYYY";
      case "YYYY/MM/DD":
        return "YYYY MMMM D";
      default:
        return "LL";
    }
  };

  // Se resuelve el idioma una sola vez y se reutiliza en todo el componente.
  const language = resolverIdiomaSoportado(i18n.language);

  // Update dayjs locale whenever i18n language changes
  React.useEffect(() => {
    dayjs.locale(language.dayjsLocale);
  }, [language.dayjsLocale]);

  const localeValue: LocaleContextValue = React.useMemo(() => {
    const userDateFormat = userSettingsQuery.data?.dateFormat;

    // If user has custom format, use it; otherwise use locale's default "L"
    const dateFormat =
      userDateFormat && userDateFormat !== "default" ? userDateFormat : "L";

    return {
      dayjs,
      dayjsLocale: language.dayjsLocale,
      intlLocale: language.intlLocale,
      dateFormat,
      longDateFormat: getLongDateFormat(dateFormat),
      ...obtenerSeparadoresNumericos(language.intlLocale),
      currencySymbol: userSettingsQuery.data?.currency
        ? getCurrencySymbol(
            userSettingsQuery.data.currency,
            language.intlLocale,
          )
        : "$",
    };
  }, [
    language,
    userSettingsQuery.data?.dateFormat,
    userSettingsQuery.data?.currency,
  ]);

  return (
    <LocaleContext.Provider value={localeValue}>
      {children}
    </LocaleContext.Provider>
  );
};

export const useLocale = () => React.useContext(LocaleContext);
