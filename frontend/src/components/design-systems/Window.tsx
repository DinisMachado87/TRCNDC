import type { ComponentProps, ReactNode } from "react"
import TitleBar from "./TitleBar"
import WindowButton from "./WindowButton"

interface WindowProps {
	variant?: ComponentProps<typeof TitleBar>["variant"]
	title: string
	children: ReactNode
	onHelp?: () => void
	onMinimize?: () => void
	onMaximize?: () => void
	onClose?: () => void
}

export default function Window({ variant, title, children, onHelp, onMinimize, onMaximize, onClose }: WindowProps) {
	const hasButtons = onHelp || onMinimize || onMaximize || onClose

	return (
		<div className="bg-surface p-0.75 text-text shadow-[var(--bevel-window),var(--anaglyph-frame),var(--shadow-window)] max-md:fixed max-md:inset-0 max-md:p-0 max-md:shadow-none">
			<TitleBar variant={variant}>
				<span>{title}</span>
				{hasButtons && <span className="flex gap-0.5">
					{onHelp && <WindowButton icon="help" onClick={onHelp} />}
					{onMinimize && < WindowButton icon="minimize" onClick={onMinimize} />}
					{onMaximize && <WindowButton icon="maximize" onClick={onMaximize} />}
					{onClose && <WindowButton icon="close" onClick={onClose} />}
				</span>}
			</TitleBar>
			<div className="flex flex-col">{children}</div>
		</div>
	)
}
