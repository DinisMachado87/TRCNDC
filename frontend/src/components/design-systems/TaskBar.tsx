import { useId, useState, useRef } from "react"
import StartButton from "./StartButton";
import Menu from "./Menu";
import Button from "./Button";
import { useTranslation } from 'react-i18next';
import { useAuth } from "../../context/AuthContext";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import Tray from "./Tray";
import Clock from "./Clock";
import { useWindows } from "../../context/WindowContext";
import TaskBarButton from "./TaskBarButton";
import { apps } from "../desktop/apps";


export default function TaskBar({ handleLogout, timeZone }: { handleLogout: () => void, timeZone?: string }) {
	const menuId = useId()
	const [startOpen, setStartOpen] = useState(false);
	const startRef = useRef<HTMLButtonElement>(null);
	const { t } = useTranslation();
	const { windows, minimize, focus, activeId } = useWindows();
	const { user } = useAuth();

	return (
		<div
			className={`fixed inset-x-0 bottom-3 md:bottom-0 z-50 flex items-center gap-1
						h-14 md:h-9 px-3 md:px-2 pt-0.5 md:bg-surface text-text
						md:shadow-[inset_0_1px_var(--bevel-mid-light),inset_0_2px_var(--bevel-light)]
						${activeId ? "max-md:hidden" : ""} max-md:justify-center`}
		>
			<StartButton
				ref={startRef}
				menuId={menuId}
				open={startOpen}
				onToggle={() => setStartOpen((o) => !o)}
			/>
			<Menu
				id={menuId}
				open={startOpen}
				onClose={() => setStartOpen(false)}
				triggerRef={startRef}
				className="absolute bottom-full left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0 z-50"
			>
				<Button variant="default" onClick={() => console.log("test button clicked")}>{t("taskbar.settings")}</Button>
				<Button variant="primary" onClick={handleLogout}>{t('auth.logout')}</Button>
			</Menu>
			<div className="hidden md:flex min-w-0 gap-1">
				{windows.map((w) => <TaskBarButton key={w.id} label={t(apps[w.app].title, { username: user?.username })} active={w.id === activeId} onClick={() => w.id === activeId ? minimize(w.id) : focus(w.id)} />)}
			</div>
			<Tray>
				<div className="hidden md:flex gap-2">
					<LanguageSwitcher />
					<ThemeToggle />
				</div>
				<Clock timeZone={timeZone} />
			</Tray>
		</div>
	);
}
