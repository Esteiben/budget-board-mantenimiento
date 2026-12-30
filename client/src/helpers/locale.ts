/**
 * Fuente única de los idiomas que soporta la aplicación y de la
 * equivalencia de cada uno con los locales de dayjs e Intl que se usan
 * para dar formato a fechas, números y monedas.
 */

export interface SupportedLanguage {
  code: string;
  /** Clave de traducción del nombre del idioma. */
  label: string;
  dayjsLocale: string;
  intlLocale: string;
}

/** Idioma que se usa cuando no se encuentra el idioma del usuario. */
export const DEFAULT_LANGUAGE_CODE = "en-us";

/** Tabla única de idiomas soportados. Reemplaza a `localeMap` y a la lista de `Languages`. */
export const SUPPORTED_LANGUAGES: readonly SupportedLanguage[] = [
  {
    code: "en-us",
    label: "english_us",
    dayjsLocale: "en",
    intlLocale: "en-US",
  },
  { code: "de", label: "german", dayjsLocale: "de", intlLocale: "de" },
  { code: "fr", label: "french", dayjsLocale: "fr", intlLocale: "fr" },
  {
    code: "pt-br",
    label: "portuguese_brazilian",
    dayjsLocale: "pt-br",
    intlLocale: "pt-BR",
  },
  {
    code: "zh-hans",
    label: "chinese_simplified",
    dayjsLocale: "zh-cn",
    intlLocale: "zh-Hans",
  },
  { code: "id", label: "indonesian", dayjsLocale: "id", intlLocale: "id" },
  { code: "it", label: "italian", dayjsLocale: "it", intlLocale: "it" },
  { code: "ru", label: "russian", dayjsLocale: "ru", intlLocale: "ru" },
];

const DEFAULT_LANGUAGE = SUPPORTED_LANGUAGES.find(
  (language) => language.code === DEFAULT_LANGUAGE_CODE,
)!;

/**
 * Convierte cualquier código de idioma (del navegador o de la configuración
 * del usuario) en uno de los idiomas soportados.
 */
export const resolverIdiomaSoportado = (
  language?: string | null,
): SupportedLanguage => {
  // Limpia el código: sin espacios, en minúsculas y con "-" como separador.
  const normalized = (language ?? "").trim().toLowerCase().replaceAll("_", "-");
  if (normalized === "") {
    return DEFAULT_LANGUAGE;
  }
  // 1. Coincidencia exacta, por ejemplo "pt-br".
  const exactMatch = SUPPORTED_LANGUAGES.find(
    (supported) => supported.code === normalized,
  );
  if (exactMatch) {
    return exactMatch;
  }
  // 2. Mismo idioma base, por ejemplo "de-de" → "de".
  const baseLanguage = normalized.split("-")[0];
  const baseMatch = SUPPORTED_LANGUAGES.find(
    (supported) => supported.code.split("-")[0] === baseLanguage,
  );

  // 3. Si no hay ninguno, el idioma por defecto.
  return baseMatch ?? DEFAULT_LANGUAGE;
};

export const resolverCodigoIdioma = (
  preference: string | null | undefined,
  browserLanguage: string | null | undefined,
): string => {
  const language =
    preference && preference !== "default" ? preference : browserLanguage;
  return resolverIdiomaSoportado(language).code;
};

export interface NumberSeparators {
  decimalSeparator: string;
  thousandsSeparator: string;
}
/** Devuelve el separador decimal y el de miles que usa un idioma. */
export const obtenerSeparadoresNumericos = (
  intlLocale: string,
): NumberSeparators => {
  // Se usa un número con millones para que siempre aparezca el separador de miles.
  const parts = new Intl.NumberFormat(intlLocale).formatToParts(1234567.89);

  return {
    decimalSeparator:
      parts.find((part) => part.type === "decimal")?.value ?? ".",
    thousandsSeparator:
      parts.find((part) => part.type === "group")?.value ?? ",",
  };
};
