import { describe, expect, it } from "vitest";

import en from "../i18n/locales/en.json";
import pt from "../i18n/locales/pt.json";
import fr from "../i18n/locales/fr.json";

function flattenKeys(obj: object, prefix = ""): string[] {
	return Object.entries(obj).flatMap(([key, value]) => {
		const path = prefix ? `${prefix}.${key}` : key;
		return typeof value === "object" ? flattenKeys(value, path) : [path];
	});
}

describe("locale files", () => {
	const enKeys = flattenKeys(en).sort();

	it.each([["fr", fr], ["pt", pt]])("%s has the same keys as en", (_lang, file) => {
		expect(flattenKeys(file).sort()).toEqual(enKeys);
	});
});
