import { createContext, useContext } from "react";

// The apps that can be opened as a window
export type AppName = "profile" | "contacts" | "chat" | "arcade" | "terms";

// What the provider stores: one open window
export type OpenWindow = {
	id: string; // built by the manager, e.g. "chat:42"
	app: AppName;
	userId?: number; // whose profile or chat; not every app needs it
	// position
	x: number;
	y: number;
	z: number;
	minimized: boolean;
	maximized: boolean;
}

// What open() receives: the same, without the id
export type OpenInput = Omit<OpenWindow, "id" | "x" | "y" | "z" | "minimized" | "maximized">

// What useWindows() gives you
interface WindowContextValue {
	windows: OpenWindow[];
	open: (input: OpenInput) => void;
	close: (id: string) => void;
	focus: (id: string) => void;
	activeId: string | undefined;
	minimize: (id: string) => void;
	move: (id: string, x: number, y: number) => void;
	toggleMaximize: (id: string) => void;
}

export const WindowContext = createContext<WindowContextValue | null>(null)

export function useWindows() {
	const value = useContext(WindowContext);
	if (value == null) throw new Error("useWindows must be used inside <WindowManagerProvider>");
	return value;
}
