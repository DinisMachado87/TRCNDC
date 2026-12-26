import { type AppName } from "../../context/WindowContext";
import { type WindowFrameProps } from "../design-systems/WindowFrame";

export const apps: Record<AppName, { title: string; width: string; variant: WindowFrameProps["variant"] }> = {
	profile: { title: "profile.title", width: "md:w-4xl", variant: "default" },
	contacts: { title: "home.chat", width: "md:w-72", variant: "friends" },
	chat: { title: "home.chat", width: "md:w-96", variant: "default" },
	arcade: { title: "home.arcade", width: "md:w-96", variant: "games" },
	terms: { title: "home.terms", width: "md:w-xl", variant: "notepad" },
};
