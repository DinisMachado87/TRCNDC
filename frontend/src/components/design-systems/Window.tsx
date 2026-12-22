import WindowFrame, { type WindowFrameProps } from "./WindowFrame"

type WindowProps = Omit<WindowFrameProps, "size" | "className" | "titleId">

export default function Window({ children, ...rest }: WindowProps) {
	return (
		<WindowFrame
			{...rest}
			size="app"
			className="max-md:fixed max-md:inset-0 max-md:p-0 max-md:shadow-none"
		>
			{children}
		</WindowFrame>
	)
}
