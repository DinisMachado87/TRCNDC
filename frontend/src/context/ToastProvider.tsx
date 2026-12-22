import { type ReactNode, useState, useCallback, useMemo } from "react";
import { ToastContext, type ToastEntry, type ToastInput } from "./ToastContext";
import Toast from "../components/design-systems/Toast";

export default function ToastProvider({ children }: { children: ReactNode }) {
	const [toasts, setToasts] = useState<ToastEntry[]>([])

	const dismissToast = useCallback((id: string) => {
		setToasts(prev => prev.filter(toast => toast.id !== id))
	}, [])

	const showToast = useCallback((input: ToastInput) => {
		const id = input.id ?? crypto.randomUUID();
		setToasts(prev => prev.some(toast => toast.id === id) ? prev : [...prev, { ...input, id }])
	}, [])

	const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast])

	return (
		<ToastContext.Provider value={value}>
			{children}
			<div role="status" aria-live="polite" className="fixed inset-x-2 bottom-16 md:left-auto md:right-2 md:bottom-11 flex flex-col items-end gap-2 z-50">
				{/* show only 3 at a time */}
				{toasts.slice(0, 3).map(({ id, ...toast }) => (
					<Toast key={id} {...toast} onClose={() => dismissToast(id)} />
				))}
			</div>
		</ToastContext.Provider>
	);
}
