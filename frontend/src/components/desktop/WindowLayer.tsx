import { useWindows } from "../../context/WindowContext";
import Window from "../design-systems/Window";

export default function WindowLayer() {
	const { windows, close } = useWindows();

	return (
		<>
			{windows.map(w => (
				<div key={w.id} className="absolute md:w-80" style={{ left: w.x, top: w.y }}>
					<Window title={w.id} onClose={() => close(w.id)}>
						Test {w.id}
					</Window>

				</div>
			))}
		</>
	);
}
