interface FieldProps {
	value: string;
	onChange: (value: string) => void;
	label: string;
	type?: "text" | "password" | "email" | "2FA" | "chat";
}

export default function Field({ value, onChange, label, type = "text" }: FieldProps) {
	return (
		<div className="m-1 flex flex-col gap-1 md:flex-row md:items-center ">
			<label className="font-ui text-xl md:text-md md:w-32 md:shrink-0 after:content-[':'] [&:lang(fr)]:after:content-['\00a0:']">{label}</label>
			<input
				value={value}
				onChange={(e) => onChange(e.target.value)}
				type={type}
				className="min-h-11 min-w-0 flex-1 border-0 bg-surface-well px-1 font-ui text-text [box-shadow:var(--bevel-sunken)] outline-none focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-offset-4 focus-visible:outline-text md:min-h-0" />
		</div>
	);
}

