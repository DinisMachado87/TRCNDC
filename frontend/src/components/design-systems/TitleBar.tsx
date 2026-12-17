import type { ReactNode } from "react"

const variants = {
	default: "bg-[image:var(--title-default)] text-on-color",
	friends: "bg-[image:var(--title-friends)] text-on-color",
	notepad: "bg-[image:var(--title-notepad)] text-on-color",
	games: "bg-[image:var(--title-games)] text-night",
}

interface TitleBarProps {
	variant?: keyof typeof variants
	children: ReactNode
}

export default function TitleBar({ variant = "default", children }: TitleBarProps) {
	return (
		<div className={`flex h-5 items-center justify-between px-1 font-ui text-sm font-bold text-shadow-(--anaglyph-md) max-md:h-13 max-md:text-lg max-md:px-3 ${variants[variant]}`}>
			{children}
		</div>
	)
}
