import { type ReactNode } from "react"
import { useTranslation } from 'react-i18next';

export default function Tray({ children }: { children: ReactNode }) {
	const { t } = useTranslation();

	return (
		<div
			aria-label={t("taskbar.tray")}
			className="hidden md:inline-flex items-center p-0.5 gap-1 h-14 md:h-7 ml-auto shrink-0 [box-shadow:var(--bevel-field)]"
		>
			{children}
		</div>
	)
}
