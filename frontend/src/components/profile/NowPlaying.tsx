import { useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "../design-systems/Button";
import Previous from "../design-systems/icons/previous.svg?react";
import Next from "../design-systems/icons/next.svg?react";
import Play from "../design-systems/icons/play.svg?react";
import Pause from "../design-systems/icons/pause.svg?react";

const SCALE = 2;
const controlClass = "min-w-0! min-h-0! w-10 h-[22px] shrink-0 px-2";

export default function NowPlaying() {
	const { t } = useTranslation();
	const [playing, setPlaying] = useState(true);
	const track = "2000s mix - track 04";
	const progress = 40; // percent

	return (
		<div className="flex flex-col bg-surface p-0.75 [box-shadow:var(--bevel-window)]">
			<div className="m-1 flex flex-col gap-2 p-1">
				<span className="text-lg font-bold">Now Playing</span>
				<div className="bg-night px-2 py-1">
					<p className="truncate font-mono text-lg text-teal">{track}</p>
				</div>
				<div
					className="h-3 bg-white [box-shadow:var(--bevel-sunken)]"
					role="progressbar" aria-label={t("player.progress")}
					aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}
				>
					<div className="h-full bg-pink" style={{ width: `${progress}%` }} />
				</div>
				<div className="flex justify-start gap-1">
					<Button className={controlClass} aria-label={t("player.previous")}>
						<Previous width={10 * SCALE} height={7 * SCALE} aria-hidden="true" />
					</Button>
					<Button
						className={controlClass}
						aria-label={t(playing ? "player.pause" : "player.play")}
						onClick={() => setPlaying((p) => !p)}
					>
						{playing
							? <Pause width={5 * SCALE} height={7 * SCALE} aria-hidden="true" />
							: <Play width={4 * SCALE} height={7 * SCALE} aria-hidden="true" />}
					</Button>
					<Button className={controlClass} aria-label={t("player.next")}>
						<Next width={10 * SCALE} height={7 * SCALE} aria-hidden="true" />
					</Button>
				</div>
			</div>
		</div>
	);
}