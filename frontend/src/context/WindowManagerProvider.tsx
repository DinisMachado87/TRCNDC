import { useState, useCallback, type ReactNode, useMemo } from "react";
import { WindowContext, type OpenInput, type OpenWindow } from "./WindowContext";

function buildId(input: OpenInput): string {
	if (input.userId === undefined) return input.app;
	return `${input.app}:${input.userId}`;
}

function topZ(windows: OpenWindow[]): number {
	return Math.max(0, ...windows.map(w => w.z));
}

function bringToFront(windows: OpenWindow[], id: string): OpenWindow[] {
	return windows.map(w => w.id === id ? { ...w, z: topZ(windows) + 1, minimized: false } : w);
}

export default function WindowManagerProvider({ children }: { children: ReactNode }) {
	const [windows, setWindows] = useState<OpenWindow[]>([]);

	const close = useCallback((id: string) => {
		setWindows(prev => prev.filter(openWindow => openWindow.id !== id))
	}, [])

	const focus = useCallback((id: string) => {
		setWindows(prev => bringToFront(prev, id))
	}, [])

	const minimize = useCallback((id: string) => {
		setWindows(prev => prev.map(w => w.id === id ? { ...w, minimized: true } : w))
	}, [])

	const move = useCallback((id: string, x: number, y: number) => {
		setWindows(prev => prev.map(w => w.id === id ? { ...w, x, y } : w))
	}, [])

	const toggleMaximize = useCallback((id: string) => {
		setWindows(prev => prev.map(w => w.id === id ? { ...w, maximized: !w.maximized } : w))
	}, [])

	const open = useCallback((input: OpenInput) => {
		const id = buildId(input);
		setWindows(prev => {
			const alreadyOpen = prev.some(openWindow => openWindow.id === id);
			if (alreadyOpen) return bringToFront(prev, id);
			const offset = (prev.length % 8) * 30;
			return [...prev, { ...input, id, x: 150 + offset, y: 40 + offset, z: topZ(prev) + 1, minimized: false, maximized: false },];
		})
	}, [])

	const visible = windows.filter(w => !w.minimized);
	const activeId = visible.find(w => w.z === topZ(visible))?.id;
	const value = useMemo(() => (
		{ windows, open, close, focus, activeId, minimize, move, toggleMaximize }
	),
		[windows, open, close, focus, activeId, minimize, move, toggleMaximize])

	return (
		<WindowContext.Provider value={value}>
			{children}
		</WindowContext.Provider>
	);
}
