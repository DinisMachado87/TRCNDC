import { type ReactNode } from "react";
import WindowFrame from "./WindowFrame";
import ErrorIcon from "./icons/error.svg?react"
import InfoIcon from "./icons/info.svg?react"
import ChallengeIcon from "./icons/challenge.svg?react"

const icons = { error: ErrorIcon, info: InfoIcon, challenge: ChallengeIcon };

export interface ToastProps {
	onClose: () => void,
	variant: keyof typeof icons
	title: string,
	message: string,
	actions?: ReactNode
}

export default function Toast({ message, title, variant, onClose, actions }: ToastProps) {
	const Icon = icons[variant]
	return (
		<WindowFrame title={title} onClose={onClose} size="compact" className="w-full md:w-72">
			<div className="flex items-start gap-1 p-2">
				<Icon aria-hidden="true" className="shrink-0" />
				<div className="flex-1 font-ui text-md pt-1.5">
					{message}
				</div>
			</div>
			{actions && <div>{actions}</div>}
		</WindowFrame>
	);

}
