import { useWindows } from "../../context/WindowContext";
import Window from "../design-systems/Window";

export default function WindowLayer() {
	const { windows, close, focus } = useWindows();

	return (
		<div className="absolute top-0 left-0 z-0">
			{windows.map(w => (
				<div key={w.id} className="absolute md:w-80" style={{ left: w.x, top: w.y, zIndex: w.z }} onPointerDown={() => focus(w.id)}>
					<Window title={w.id} onClose={() => close(w.id)}>
						Test {w.id}
					</Window>

				</div>
			))}
		</div>
	);
}
