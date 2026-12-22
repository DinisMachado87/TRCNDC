import { BrowserRouter, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./context/AuthProvider";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import ToastProvider from "./context/ToastProvider";


export default function App() {
	return (
		<AuthProvider>
			<BrowserRouter>
				<ToastProvider>
					<Routes>
						<Route element={<PublicRoute />}>
							<Route path="/login" element={<Login />} />
							<Route path="/register" element={<Register />} />
						</Route>
						<Route element={<ProtectedRoute />}>
							<Route path="/" element={<Home />} />
							<Route path="/profile" element={<Profile />} />
							{/* every future screen goes here */}
						</Route>
					</Routes>
				</ToastProvider>
			</BrowserRouter>
		</AuthProvider>
	);
}
