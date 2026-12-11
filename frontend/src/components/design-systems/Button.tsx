
import type { ButtonHTMLAttributes } from "react"

const base =
	"inline-flex items-center justify-center gap-1 " +
	"min-w-[75px] min-h-11 md:min-h-[22px] px-3 py-1 rounded-none font-ui " +
	"[box-shadow:var(--bevel-raised)] " +
	"enabled:active:[box-shadow:var(--bevel-sunken)] enabled:active:translate-x-px enabled:active:translate-y-px " +
	"aria-pressed:[box-shadow:var(--bevel-sunken)] aria-pressed:translate-x-px aria-pressed:translate-y-px " +
	"focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-text focus-visible:-outline-offset-4 " +
	"disabled:text-text-muted disabled:cursor-not-allowed disabled:[text-shadow:1px_1px_var(--bevel-light)]";

const variants = {
	default: "bg-surface text-text",
	primary: "bg-pink-soft text-night font-bold disabled:bg-surface",
} as const;


interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: keyof typeof variants;
}

export default function Button({ variant = "default", className, children, ...rest }: ButtonProps) {

	return (
		<button
			className={`${base} ${variants[variant]} ${className}`} {...rest}>
			{children}
		</button>
	)
}
