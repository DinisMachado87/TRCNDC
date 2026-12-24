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
	return windows.map(w => w.id === id ? { ...w, z: topZ(windows) + 1 } : w);
}

export default function WindowManagerProvider({ children }: { children: ReactNode }) {
	const [windows, setWindows] = useState<OpenWindow[]>([]);

	const close = useCallback((id: string) => {
		setWindows(prev => prev.filter(openWindow => openWindow.id !== id))
	}, [])

	const focus = useCallback((id: string) => {
		setWindows(prev => bringToFront(prev, id))
	}, [])

	const open = useCallback((input: OpenInput) => {
		const id = buildId(input);
		setWindows(prev => {
			const alreadyOpen = prev.some(openWindow => openWindow.id === id);
			if (alreadyOpen) return bringToFront(prev, id);
			const offset = prev.length * 30;
			return [...prev, { ...input, id, x: 150 + offset, y: 40 + offset, z: topZ(prev) + 1 }];
		})
	}, [])

	const activeId = windows.find(w => w.z === topZ(windows))?.id;

	const value = useMemo(() => ({ windows, open, close, focus, activeId }), [windows, open, close, focus, activeId])

	return (
		<WindowContext.Provider value={value}>
			{children}
		</WindowContext.Provider>
	);
}
