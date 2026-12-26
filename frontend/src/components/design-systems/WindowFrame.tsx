import type { ComponentProps, ReactNode, PointerEvent } from "react"
import TitleBar from "./TitleBar"
import WindowButton from "./WindowButton"

export interface WindowFrameProps {
	variant?: ComponentProps<typeof TitleBar>["variant"]
	title: string
	children: ReactNode
	onHelp?: () => void
	onMinimize?: () => void
	onMaximize?: () => void
	onClose?: () => void
	size: ComponentProps<typeof TitleBar>["size"]
	titleId?: string
	className?: string
	active?: boolean
	onTitlePointerDown?: (e: PointerEvent<HTMLDivElement>) => void
}

export default function WindowFrame({ variant, title, children, onHelp, onMinimize, onMaximize, onClose, size, titleId, active, className = "", onTitlePointerDown }: WindowFrameProps) {
	const hasButtons = onHelp || onMinimize || onMaximize || onClose

	return (
		<div className={`bg-surface p-0.75 text-text shadow-[var(--bevel-window),var(--anaglyph-frame),var(--shadow-window)] ${className}`}>
			<TitleBar variant={variant} size={size} active={active} onPointerDown={onTitlePointerDown}>
				<span id={titleId}>{title}</span>
				{hasButtons && <span className="flex gap-0.5">
					{onHelp && <WindowButton icon="help" onClick={onHelp} />}
					{onMinimize && <WindowButton icon="minimize" onClick={onMinimize} />}
					{onMaximize && <span className="hidden md:flex"><WindowButton icon="maximize" onClick={onMaximize} /></span>}
					{onClose && <WindowButton icon="close" onClick={onClose} />}
				</span>}
			</TitleBar>
			<div className="flex flex-col">{children}</div>
		</div>
	)
}
