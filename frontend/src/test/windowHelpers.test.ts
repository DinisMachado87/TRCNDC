import { describe, expect, it } from "vitest";
import { bringToFront, buildId, clamp, topZ } from "../context/windowHelpers";
import type { OpenWindow } from "../context/WindowContext";

// a window with default values, so each test only writes what matters to it
function makeWindow(changes: Partial<OpenWindow>): OpenWindow {
	return { id: "arcade", app: "arcade", x: 0, y: 0, z: 1, minimized: false, maximized: false, ...changes };
}

describe("bringToFront", () => {
	it("puts the window above all the others", () => {
		const windows = [makeWindow({ id: "a", z: 1 }), makeWindow({ id: "b", z: 2 })];
		const result = bringToFront(windows, "a");
		expect(result[0].z).toBe(3);
	});
	it("a minimized window is no longer minimized", () => {
		const windows = [makeWindow({ id: "a", z: 1, minimized: true })];
		const result = bringToFront(windows, "a");
		expect(result[0].minimized).toBe(false);
	});
	it("leaves the other windows as they were", () => {
		const windows = [makeWindow({ id: "a", z: 1 }), makeWindow({ id: "b", z: 2 })];
		const result = bringToFront(windows, "a");
		expect(result[1]).toEqual(windows[1]);
	})
});

describe("buildID", () => {
	it("adds the user id when there is one", () => {
		expect(buildId({ app: "chat", userId: 42 })).toBe("chat:42");
	});
	it("uses only the app name when there is no user", () => {
		expect(buildId({ app: "contacts" })).toBe("contacts");
	})
});

describe("topZ", () => {
	it("gives 0 when no window is open", () => {
		expect(topZ([])).toBe(0);
	})
});

describe("clamp", () => {
	it("gives the minimum when the value is too low", () => {
		expect(clamp(-30, 0, 500)).toBe(0);
	});
	it("gives the maximum when the value is too high", () => {
		expect(clamp(700, 0, 500)).toBe(500);
	});
	it("changes nothing when the value is inside the range", () => {
		expect(clamp(200, 0, 500)).toBe(200);
	});
})
