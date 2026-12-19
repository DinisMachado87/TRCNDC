const variants = {
	online: "bg-teal",
	away: "bg-yellow",
	busy: "bg-pink",
	offline: "bg-surface"
}

export default function StatusDot({ variant }: { variant: keyof typeof variants }) {
	return (
		<div className={`w-3 h-3 border ${variants[variant]}`} />
	)
}
