import { useWindows, type OpenWindow } from "../../context/WindowContext";
import Window from "../design-systems/Window";
import AppContent from "./AppContent";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import { apps } from "./apps.ts"
import { type PointerEvent as ReactPointerEvent, useEffect } from "react";

// taskbar (36px) + title bar (20px): the lowest a window can go and still be grabbed
const BOTTOM_LIMIT = 56;
// how much of the title bar always stays visible at the sides
const SIDE_MARGIN = 20;
// how much of a window stays visible when the browser shrinks
const MIN_VISIBLE = 100;

// keeps a number inside a range: too low gives min, too high gives max
function clamp(value: number, min: number, max: number): number {
	return Math.min(Math.max(value, min), max);
}

export default function WindowLayer() {
	const { windows, close, focus, minimize, activeId, move, toggleMaximize } = useWindows();
	const { t } = useTranslation();
	const { user } = useAuth();

	// when the browser shrinks, pull windows back so they can still be grabbed
	useEffect(() => {
		function handleResize() {
			if (window.innerWidth < 768) return; // full screen on phones
			windows.forEach(w => {
				// compare the current position with the screen limits, pic smaller
				const x = Math.min(w.x, window.innerWidth - MIN_VISIBLE);
				const y = Math.min(w.y, window.innerHeight - BOTTOM_LIMIT);
				move(w.id, x, y);
			});
		}
		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, [windows, move]);

	function startDrag(e: ReactPointerEvent, w: OpenWindow) {
		if (w.maximized) return;
		if (window.innerWidth < 768) return; // full screen on phones
		if (e.button !== 0) return; // reject right click
		if ((e.target as HTMLElement).closest("button")) return; // so that minimize and close buttons work

		// get the distance between the window corner and the mouse
		const grabX = e.clientX - w.x;
		const grabY = e.clientY - w.y;

		function handleMove(e: PointerEvent) {
			// new position: where the mouse is minus the distance, without leaving the screen
			// sideways we limit the mouse, because every app has a different width
			const x = clamp(e.clientX, SIDE_MARGIN, window.innerWidth - SIDE_MARGIN) - grabX;
			// up and down we limit the window: not above the top, not behind the taskbar
			const y = clamp(e.clientY - grabY, 0, window.innerHeight - BOTTOM_LIMIT);
			move(w.id, x, y);
		}

		function stopDrag() {
			document.removeEventListener("pointermove", handleMove);
			document.removeEventListener("pointerup", stopDrag);
			document.removeEventListener("pointercancel", stopDrag);
		}

		document.addEventListener("pointermove", handleMove);
		document.addEventListener("pointerup", stopDrag);
		document.addEventListener("pointercancel", stopDrag);
	}

	return (
		<div className="absolute top-0 left-0 z-0">
			{windows.map(w => (
				<div
					key={w.id}
					className={w.maximized ? "absolute md:w-screen" : `absolute ${apps[w.app].width} md:max-w-[calc(100vw-170px)]`}
					hidden={w.minimized}
					style={w.maximized ? { left: 0, top: 0, zIndex: w.z } : { left: w.x, top: w.y, zIndex: w.z }}
					onPointerDown={() => focus(w.id)}
				>
					<Window
						title={t(apps[w.app].title, { username: user?.username })}
						onClose={() => close(w.id)}
						onMinimize={() => minimize(w.id)}
						active={w.id === activeId}
						variant={apps[w.app].variant}
						onTitlePointerDown={(e) => startDrag(e, w)}
						onMaximize={() => toggleMaximize(w.id)}
					>
						<div className={`overflow-auto max-h-[calc(100dvh-108px)] ${w.maximized ? "md:h-[calc(100dvh-62px)] md:max-h-none" : "md:max-h-[calc(100dvh-120px)]"}`}>
							<AppContent app={w.app} userId={w.userId} />
						</div>
					</Window>

				</div>
			))
			}
		</div >
	);
}
