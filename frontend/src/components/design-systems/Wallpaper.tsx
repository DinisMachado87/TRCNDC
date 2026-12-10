import type { ReactNode } from "react"

export default function Wallpaper({ children }: { children: ReactNode }) {
	return (
		<div className="desktop fixed inset-0">
			<div className="relative z-10">{children}</div>
		</div>
	)
}
