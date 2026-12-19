import { Children, useEffect, useRef, type KeyboardEvent, type ReactNode, type RefObject } from "react";

interface MenuProps {
	id?: string;
	open: boolean;
	onClose: () => void;
	triggerRef?: RefObject<HTMLElement | null>;
	className?: string;
	children: ReactNode;
}

export default function Menu({ id, open, onClose, triggerRef, className = "", children }: MenuProps) {
	const menuRef = useRef<HTMLUListElement>(null);

	useEffect(() => {
		if (!open) return;

		// close when button click (only if it's open)
		function handlePointerDown(e: PointerEvent) {
			const target = e.target as Node;
			if (menuRef.current?.contains(target) || triggerRef?.current?.contains(target))
				return;
			onClose();
		}
		// close on Esc
		function handleEscape(e: globalThis.KeyboardEvent) {
			if (e.key !== "Escape") return;
			onClose();
			triggerRef?.current?.focus();
		}
		// add the respective event listeners and clean up on return
		document.addEventListener("pointerdown", handlePointerDown);
		document.addEventListener("keydown", handleEscape);
		return () => {
			document.removeEventListener("pointerdown", handlePointerDown);
			document.removeEventListener("keydown", handleEscape);
		};
	}, [open, onClose, triggerRef]);

	useEffect(() => {
		if (!open) return;
		// Create an array with all the buttons that are not disabled; fallback to empty array
		const focusables = () =>
			Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);

		// focus on the last
		focusables().at(-1)?.focus();
	}, [open]);

	// arrow navigation
	function handleKeyDown(e: KeyboardEvent) {
		if (e.key !== "ArrowDown" && e.key != "ArrowUp") return;
		e.preventDefault(); // prevent scrolling on arrow keys
		// create array with all the items; return if empty
		const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);
		if (items.length === 0) return;
		const i = items.indexOf(document.activeElement as HTMLButtonElement);
		// find next, back to beggining when last
		const next = e.key === "ArrowDown" ? (i + 1) % items.length : i <= 0 ? items.length - 1 : i - 1;
		items[next].focus();
	}

	// render nothing when not open
	if (!open) return null;

	return (
		<ul
			id={id}
			ref={menuRef}
			role="menu"
			onKeyDown={handleKeyDown}
			onClick={(e) => { if ((e.target as HTMLElement).closest("button")) onClose(); }}
			className={`flex flex-col bg-surface w-40 max-w-50 text-ui text-md ${className}`}
		>
			{Children.toArray(children).map((child, i) => (
				<li key={i} className="w-full grid hover:*:bg-menu-hover hover:*:text-text has-focus-visible:*:bg-menu-hover has-focus-visible:*:text-text">{child}</li>))}
		</ul>
	);
}
