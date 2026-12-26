
import type { Ref } from "react";
import Button from "./Button";
import StartIcon from "./icons/start.svg?react";
import { useTranslation } from 'react-i18next';

type StartButtonProps = {
	open: boolean;
	onToggle: () => void;
	menuId: string;
	ref: Ref<HTMLButtonElement>;
}

export default function StartButton({ open, onToggle, menuId, ref }: StartButtonProps) {
	const { t } = useTranslation();

	return (
		<Button
			ref={ref}
			aria-pressed={open}
			onClick={onToggle}
			aria-haspopup="menu"
			aria-expanded={open}
			aria-controls={menuId}
			className="h-13 md:h-7 gap-1 font-bold md:justify-between! text-xl md:text-sm min-w-40 md:min-w-20 text-shadow-(--anaglyph-sm)"
		>
			<StartIcon aria-hidden="true" />
			{t("home.start")}
		</Button>
	)
}
