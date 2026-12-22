import { useTranslation } from 'react-i18next';
import Close from "./icons/close.svg?react";
import Minimize from "./icons/minimize.svg?react";
import Maximize from "./icons/maximize.svg?react";
import Help from "./icons/help.svg?react";

const glyphs = { close: Close, minimize: Minimize, maximize: Maximize, help: Help };

const base = "flex items-center justify-center shrink-0 w-8 h-7 md:w-4 md:h-3.5 p-0 rounded-none " +
	"bg-surface text-text " +
	"[box-shadow:var(--bevel-raised)] " +
	"active:[box-shadow:var(--bevel-sunken)] " +
	"active:[&>svg]:translate-x-px active:[&>svg]:translate-y-px " +
	"focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-text focus-visible:-outline-offset-2";

type WindowButtonProps = {
	icon: keyof typeof glyphs;
	onClick: () => void;
};

export default function WindowButton({ icon, onClick }: WindowButtonProps) {

	const { t } = useTranslation();
	const Glyph = glyphs[icon];
	return (
		<button type="button" aria-label={t(`window.${icon}`)} className={`bg-surface ${base}`} onClick={onClick}>
			<Glyph className="size-4 md:size-2" aria-hidden="true" />
		</button>
	);
}
