import type { PointerEvent, ReactNode } from "react"

const variants = {
	default: "bg-[image:var(--title-default)] text-on-color",
	friends: "bg-[image:var(--title-friends)] text-on-color",
	notepad: "bg-[image:var(--title-notepad)] text-on-color",
	games: "bg-[image:var(--title-games)] text-night",
}

const sizes = {
	app: "max-md:h-13 max-md:text-lg max-md:px-3",
	compact: "max-md:h-8 max-md:text-md max-md:px-2"
}

interface TitleBarProps {
	variant?: keyof typeof variants
	children: ReactNode
	size?: keyof typeof sizes
	active?: boolean
	onPointerDown?: (e: PointerEvent<HTMLDivElement>) => void
}

const inactive = "bg-[image:var(--title-inactive)] text-on-color";

export default function TitleBar({ variant = "default", children, size = "app", active = true, onPointerDown }: TitleBarProps) {
	return (
		<div
			className={`flex h-5 items-center justify-between px-1 font-ui text-sm font-bold select-none touch-none
						${active ? `${variants[variant]} text-shadow-(--anaglyph-md)` : inactive} ${sizes[size]}`}
			onPointerDown={onPointerDown}
		>
			{children}
		</div>
	)
}
