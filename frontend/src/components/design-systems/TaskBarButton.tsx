import Button from "./Button"

interface TaskBarButtonProps {
	label: string
	active: boolean
	onClick: () => void
}

export default function TaskBarButton({ label, active, onClick }: TaskBarButtonProps) {

	return (
		<Button aria-pressed={active} onClick={onClick} className="w-40 min-w-0 aria-pressed:bg-surface-active aria-pressed:font-bold">
			<span className="truncate">
				{label}
			</span >

		</Button >
	)
}
