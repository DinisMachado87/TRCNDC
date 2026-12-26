import { type OpenInput, type OpenWindow } from "./WindowContext";

export function buildId(input: OpenInput): string {
	if (input.userId === undefined) return input.app;
	return `${input.app}:${input.userId}`;
}

export function topZ(windows: OpenWindow[]): number {
	return Math.max(0, ...windows.map(w => w.z));
}

export function bringToFront(windows: OpenWindow[], id: string): OpenWindow[] {
	return windows.map(w => w.id === id ? { ...w, z: topZ(windows) + 1, minimized: false } : w);
}

// keeps a number inside a range: too low gives min, too high gives max
export function clamp(value: number, min: number, max: number): number {
	return Math.min(Math.max(value, min), max);
}
