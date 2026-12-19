import { useId, useState, useRef } from "react"
import StartButton from "./StartButton";
import Menu from "./Menu";
import Button from "./Button";
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";


export default function TaskBar({ handleLogout }: { handleLogout: () => void }) {
	const menuId = useId()
	const [startOpen, setStartOpen] = useState(false);
	const startRef = useRef<HTMLButtonElement>(null);
	const { t } = useTranslation();
	return (
		<div className="fixed inset-x-0 bottom-0 z-50 flex items-center gap-1 h-14 md:h-9 px-0.5 pt-0.5 bg-surface text-text shadow-[inset_0_1px_var(--bevel-mid-light),inset_0_2px_var(--bevel-light)]">
			<StartButton
				ref={startRef}
				menuId={menuId}
				open={startOpen}
				onToggle={() => setStartOpen((o) => !o)}
			/>
			<Menu id={menuId} open={startOpen} onClose={() => setStartOpen(false)} triggerRef={startRef} className="absolute bottom-full left-0 z-50">
				<Button variant="default" onClick={() => console.log("test button clicked")}>test</Button>
				<Button variant="primary" onClick={handleLogout}>{t('auth.logout')}</Button>
			</Menu>
			<LanguageSwitcher />
			<ThemeToggle />

		</div>
	);
}
