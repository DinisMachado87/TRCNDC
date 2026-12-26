import { type AppName } from "../../context/WindowContext";
import { useAuth } from "../../context/AuthContext";
import ProfileWindow from "../profile/ProfileWindow";

export default function AppContent({ app, userId }: { app: AppName, userId?: number }) {
	const { user } = useAuth();
	if (!user) return null;

	switch (app) {
		case "profile":
			return <ProfileWindow user={user} />;
		default:
			return <p className="p-3">{app} {userId}</p>;
	}
}
