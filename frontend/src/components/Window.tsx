import type { ComponentProps, ReactNode } from "react"
import TitleBar from "./TitleBar"

interface WindowProps {
	variant?: ComponentProps<typeof TitleBar>["variant"]
	title: string
	children: ReactNode
}

export default function Window({ variant, title, children }: WindowProps) {
	return (
		<div className="bg-surface p-0.75 text-text shadow-[var(--bevel-window),var(--anaglyph-frame),var(--shadow-window)]">
			<TitleBar variant={variant}>
				<span>{title}</span>

			</TitleBar>
			<div className="flex flex-col">{children}</div>
		</div>
	)
}
