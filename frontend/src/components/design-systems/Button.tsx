
import type { ComponentProps } from "react"

const base =
	"inline-flex items-center justify-center gap-1 " +
	"rounded-none font-ui " +
	"[box-shadow:var(--bevel-raised)] " +
	"enabled:active:[box-shadow:var(--bevel-sunken)] enabled:active:translate-x-px enabled:active:translate-y-px " +
	"aria-pressed:[box-shadow:var(--bevel-sunken)] aria-pressed:translate-x-px aria-pressed:translate-y-px " +
	"focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-text focus-visible:-outline-offset-4 " +
	"disabled:text-text-muted disabled:cursor-not-allowed disabled:[text-shadow:1px_1px_var(--bevel-light)]";

const variants = {
	default: "bg-surface text-text",
	primary: "bg-pink-soft text-night font-bold disabled:bg-surface",
} as const;

const sizes = {
	default: "min-h-11 md:min-h-5 px-2 py-1",
	icon: "size-11 md:size-6 p-0",
} as const;


interface ButtonProps extends ComponentProps<"button"> {
	variant?: keyof typeof variants;
	size?: keyof typeof sizes;
}

export default function Button({ variant = "default", size = "default", className = "", children, ...rest }: ButtonProps) {

	return (
		<button
			className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
			{children}
		</button>
	)
}
