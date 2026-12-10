import type { ComponentProps, ReactNode } from "react"
import TitleBar from "./TitleBar"
import WindowButton from "./WindowButton"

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
				{/* those buttons are here for now just for testing purposes as they don't belong in the login window */}
				<span className="flex gap-0.5">
					<WindowButton icon="help" onClick={() => console.log("help button click")} />
					<WindowButton icon="minimize" onClick={() => console.log("help button click")} />
					<WindowButton icon="maximize" onClick={() => console.log("help button click")} />
					<WindowButton icon="close" onClick={() => console.log("help button click")} />
				</span>
			</TitleBar>
			<div className="flex flex-col">{children}</div>
		</div>
	)
}
