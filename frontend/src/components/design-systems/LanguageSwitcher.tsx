import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '../../i18n';
import { createElement } from "react";

const supportsBaseSelect = true;
// const supportsBaseSelect =
// 	typeof CSS !== "undefined" && CSS.supports("appearance", "base-select");

export default function LanguageSwitcher() {
	const { i18n, t } = useTranslation();

	return (
		<select
			aria-label={t("taskbar.languageLabel")}
			value={i18n.resolvedLanguage}
			onChange={(e) => i18n.changeLanguage(e.target.value)}
			className="
				[appearance:base-select] picker:[appearance:base-select]
				w-12 px-1 bg-surface text-text rounded-none [box-shadow:var(--bevel-sunken)]
				picker:bg-surface picker:text-text picker:border-none picker:rounded-none picker:p-0.5
				picker:[box-shadow:var(--bevel-raised),var(--shadow-window)]
				focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-text focus-visible:-outline-offset-4
			"
		>
			{supportsBaseSelect && (
				<button>{createElement("selectedcontent")}</button>
			)}
			{LANGUAGES.map((code) => {
				const name = t("taskbar.language", { lng: code });
				return (
					<option key={code}
						value={code}
						className="px-3 py-1 rounded-none bg-transparent hover:bg-menu-hover hover:text-text focus:bg-menu-hover focus:text-text checked:bg-yellow checked:text-night focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-text focus-visible:-outline-offset-4"
					>
						{supportsBaseSelect ? (
							<>
								<span className="selected:hidden">{name}</span>
								<span className="hidden selected:inline">{code.toUpperCase()}</span>
							</>
						) : name}
					</option>
				);
			})}
		</select>
	);
}
