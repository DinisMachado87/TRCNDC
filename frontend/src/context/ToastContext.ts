import { createContext, useContext } from "react";
import { type ToastProps } from "../components/design-systems/Toast";

// What the provider stores: one toast, always with an id
export type ToastEntry = Omit<ToastProps, "onClose"> & { id: string }

// What showToast accepts: the same, but id is optional
export type ToastInput = Omit<ToastEntry, "id"> & { id?: string }

// What useToast() gives you
interface ToastContextValue {
	showToast: (toast: ToastInput) => void
	dismissToast: (id: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast() {
	const value = useContext(ToastContext);
	if (value == null) throw new Error("useToast must be used inside <ToastProvider>");
	return value;
}
