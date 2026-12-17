import AvatatarIcon from "./icons/avatar-default.svg?react";

type AvatarSize = "xs" | "sm" | "md" | "lg";

const SIZES: Record<AvatarSize, string> = {
	xs: "size-[34px]",
	sm: "size-[44px]",
	md: "size-[72px]",
	lg: "size-[150px]",
};

interface AvatarProps {
	size?: AvatarSize;
	userId?: number;
}

export default function AvatarDefault({ size = "sm", userId = 1 }: AvatarProps) {

	return (
		<div
			aria-hidden="true"
			className={`${SIZES[size]} flex shrink-0 items-end justify-center overflow-hidden`}
			style={{
				background: `var(--avatar-${(userId % 6) + 1})`,
				boxShadow: "var(--bevel-sunken)",
			}}
		>
			<AvatatarIcon className="h-4/5 w-4/5" aria-hidden="true" />
		</div>
	)
}
