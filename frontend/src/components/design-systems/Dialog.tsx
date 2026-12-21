import { type ReactNode, useEffect, useRef, useId, type SyntheticEvent } from "react";
import WindowFrame from "./WindowFrame";
import ErrorIcon from "./icons/error.svg?react"
import InfoIcon from "./icons/info.svg?react"
import ChallengeIcon from "./icons/challenge.svg?react"

const icons = { error: ErrorIcon, info: InfoIcon, challenge: ChallengeIcon };

interface DialogProps {
	open: boolean,
	onClose: () => void,
	variant: keyof typeof icons
	title: string,
	children: ReactNode,
	actions: ReactNode
}
export default function Dialog({ open, onClose, variant, title, children, actions }: DialogProps) {
	const dialogRef = useRef<HTMLDialogElement>(null)

	const titleId = useId()
	const messageId = useId()

	const onCancel = (e: SyntheticEvent<HTMLDialogElement>) => {
		e.preventDefault();
		onClose();
	}

	useEffect(() => {
		const dialog = dialogRef.current
		if (!dialog) return
		if (open && !dialog.open) dialog.showModal()
		if (!open && dialog.open) dialog.close()
	}, [open])

	const Icon = icons[variant]
	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={titleId}
			aria-describedby={messageId}
			role={variant === "info" ? undefined : "alertdialog"}
			className="p-0 border-0 bg-transparent m-auto w-[calc(100%-2rem)] md:w-80 backdrop:bg-night/40"
			onCancel={onCancel}
		>
			<WindowFrame title={title} titleId={titleId} onClose={onClose} size="compact">
				<div className="flex items-start gap-1 p-2">
					<Icon aria-hidden="true" className="shrink-0" />
					<div id={messageId} className="flex-1 font-ui text-md pt-1.5">
						{children}
					</div>
				</div>
				<div className="flex gap-1 p-2 ml-auto">
					{actions}
				</div>
			</WindowFrame>
		</dialog>
	)
}
