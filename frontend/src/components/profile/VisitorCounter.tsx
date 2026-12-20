interface VisitorCouterProps {
	count: number;
}

export default function VisitorCounter ({ count }:VisitorCouterProps) {
	const digits = String(count).padStart(6,"0").split("");

	return (
	<div className="flex items-center justify-between gap-2 bg-night p-2 text-md">
		<p className="text-lg text-bold text-teal">You are visitor</p>
		<div className="flex gap-0.5">
			{digits.map((digit, i) => (
				<span key={i} className="font-mono text-lg font-bold text-alert">
					{digit}
				</span>
			))}
		</div>
	</div>
	);
}