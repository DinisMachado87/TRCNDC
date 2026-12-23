import { useState, useCallback, type ReactNode, useMemo } from "react";
import { WindowContext, type OpenInput, type OpenWindow } from "./WindowContext";

function buildId(input: OpenInput): string {
	if (input.userId === undefined) return input.app;
	return `${input.app}:${input.userId}`;
}

export default function WindowManagerProvider({ children }: { children: ReactNode }) {
	const [windows, setWindows] = useState<OpenWindow[]>([]);

	const close = useCallback((id: string) => {
		setWindows(prev => prev.filter(openWindow => openWindow.id !== id))
	}, [])

	const open = useCallback((input: OpenInput) => {
		const id = buildId(input);
		setWindows(prev => {
			const alreadyOpen = prev.some(openWindow => openWindow.id === id);
			if (alreadyOpen) return prev;
			const offset = prev.length * 30;
			return [...prev, { ...input, id, x: 150 + offset, y: 40 + offset }];
		})
	}, [])

	const value = useMemo(() => ({ windows, open, close }), [windows, open, close])

	return (
		<WindowContext.Provider value={value}>
			{children}
		</WindowContext.Provider>
	);
}
