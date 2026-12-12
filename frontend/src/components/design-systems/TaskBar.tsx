import { useId, useState } from "react"
import StartButton from "./StartButton";

export default function TaskBar() {
	const [open, setOpen] = useState(false)
	const menuId = useId()

	return (
		<div className="fixed inset-x-0 bottom-0 z-50 flex items-center gap-1 h-14 md:h-9 px-0.5 pt-0.5 bg-surface text-text shadow-[inset_0_1px_var(--bevel-mid-light),inset_0_2px_var(--bevel-light)]">
			<StartButton
				menuId={menuId}
				open={open}
				onToggle={() => setOpen((o) => !o)}
			/>
		</div>
	);
}
