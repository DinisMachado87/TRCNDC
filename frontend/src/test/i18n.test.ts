import { afterEach, describe, expect, it } from "vitest";

import i18n from "../i18n";
import en from "../i18n/locales/en.json";
import fr from "../i18n/locales/fr.json";
import pt from "../i18n/locales/pt.json";

describe("i18n configuration", () => {

	afterEach(async () => {
		await i18n.changeLanguage("en");
	});

	it("falls back to English for an unsupported language", async () => {
		await i18n.changeLanguage("xx");
		expect(i18n.t("home.greeting")).toBe("Hello");
	});

	it.each([["en", en], ["fr", fr], ["pt", pt]])("loads %s", async (lang, file) => {
		await i18n.changeLanguage(lang);
		expect(i18n.t("home.greeting")).toBe(file.home.greeting);
	});

});
