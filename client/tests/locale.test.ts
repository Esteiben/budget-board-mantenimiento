import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import {
  obtenerSeparadoresNumericos,
  resolverCodigoIdioma,
  resolverIdiomaSoportado,
  SUPPORTED_LANGUAGES,
} from "../src/helpers/locale.ts";

describe("resolverIdiomaSoportado", () => {
  it("encuentra los códigos exactos sin importar mayúsculas ni separador", () => {
    assert.equal(resolverIdiomaSoportado("en-US").code, "en-us");
    assert.equal(resolverIdiomaSoportado("pt_BR").code, "pt-br");
    assert.equal(resolverIdiomaSoportado("ZH-HANS").code, "zh-hans");
  });

  it("usa la variante soportada del mismo idioma base", () => {
    assert.equal(resolverIdiomaSoportado("de-DE").code, "de");
    assert.equal(resolverIdiomaSoportado("fr-CA").code, "fr");
    assert.equal(resolverIdiomaSoportado("pt-PT").code, "pt-br");
    assert.equal(resolverIdiomaSoportado("zh-CN").code, "zh-hans");
    assert.equal(resolverIdiomaSoportado("en-GB").code, "en-us");
  });

  it("usa inglés para idiomas no soportados o vacíos", () => {
    assert.equal(resolverIdiomaSoportado("es-EC").code, "en-us");
    assert.equal(resolverIdiomaSoportado("").code, "en-us");
    assert.equal(resolverIdiomaSoportado(undefined).code, "en-us");
  });
});

describe("resolverCodigoIdioma", () => {
  it("usa el idioma del navegador cuando la preferencia es default", () => {
    assert.equal(resolverCodigoIdioma("default", "it-IT"), "it");
    assert.equal(resolverCodigoIdioma(undefined, "ru-RU"), "ru");
  });

  it("prefiere el idioma elegido por el usuario antes que el del navegador", () => {
    assert.equal(resolverCodigoIdioma("de", "fr-FR"), "de");
  });
});

describe("SUPPORTED_LANGUAGES", () => {
  it("tiene un locale Intl válido para cada idioma", () => {
    for (const language of SUPPORTED_LANGUAGES) {
      assert.equal(
        Intl.getCanonicalLocales(language.intlLocale).length,
        1,
        language.code,
      );
    }
  });

  it("tiene un archivo de traducción para cada idioma", () => {
    for (const language of SUPPORTED_LANGUAGES) {
      const path = new URL(
        `../public/locales/${language.code}/translation.json`,
        import.meta.url,
      );
      assert.ok(existsSync(path), `faltan las traducciones de ${language.code}`);
    }
  });

  it("tiene importados en dayjs.ts los datos de fecha de cada idioma", () => {
    const dayjsSetup = readFileSync(
      new URL("../src/shared/dayjs.ts", import.meta.url),
      "utf8",
    );
    for (const language of SUPPORTED_LANGUAGES) {
      assert.ok(
        dayjsSetup.includes(`"dayjs/locale/${language.dayjsLocale}"`),
        `el locale de dayjs ${language.dayjsLocale} no está importado`,
      );
    }
  });
});

describe("obtenerSeparadoresNumericos", () => {
  it("devuelve los separadores de cada idioma", () => {
    assert.deepEqual(obtenerSeparadoresNumericos("en-US"), {
      decimalSeparator: ".",
      thousandsSeparator: ",",
    });
    assert.deepEqual(obtenerSeparadoresNumericos("de"), {
      decimalSeparator: ",",
      thousandsSeparator: ".",
    });
  });
});
