import type { ReactNode } from "react";

interface ErrorMsgProps {
	id?: string;
	children?: ReactNode;
}

export default function ErrorMessage({ id, children }: ErrorMsgProps) {
	if (!children) return null;

	return (
		<p role="alert" id={id} className="flex items-center text-error text-sm gap-1.5 font-ui">
			<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" shapeRendering="crispEdges">
				<path d="M6 1 L11 11 H1 Z" fill="currentColor" />
				<rect x="5.5" y="4" width="1" height="4" fill="var(--color-surface)" />
				<rect x="5.5" y="9" width="1" height="1" fill="var(--color-surface)" />
			</svg>
			<span>{children}</span>
		</p>
	);
}
