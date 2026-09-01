interface FieldProps {
	value: string;
	onChange: (value: string) => void;
	placeholder: string;
	type?: "text" | "password" | "email";
}

export function Field({ value, onChange, placeholder, type = "text" }: FieldProps) {
	return (
		<input
			value={value}
			onChange={(e) => onChange(e.target.value)}
			placeholder={placeholder}
			type={type}
			className="rounded border p-2" />
	);
}

