
import Button from "./Button";
import StartIcon from "./icons/start.svg?react";
import { useTranslation } from 'react-i18next';

type StartButtonProps = {
	open: boolean
	onToggle: () => void
	menuId: string
}

export default function StartButton({ open, onToggle, menuId }: StartButtonProps) {
	const { t } = useTranslation();

	return (
		<Button
			aria-pressed={open}
			onClick={onToggle}
			aria-haspopup="menu"
			aria-expanded={open}
			aria-controls={menuId}
			className="h-12 md:h-7 px-1 gap-1 font-bold text-sm md:text-sm min-w-0 text-shadow-(--anaglyph-sm)"
		>
			<StartIcon aria-hidden="true" />
			{t("home.start")}
		</Button>
		// here will come the menu component on conditional render
	)
}
