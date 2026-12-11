
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Deployments from "./pages/Deployments";
import Incidents from "./pages/Incidents";
import DeploymentLogs from "./pages/DeploymentLogs";

import ProtectedRoute from "./components/ProtectedRoute";

// Application routes
function AppRoutes() {

    return (
        <Routes>

            {/* Login */}
            <Route
                path="/"
                element={<Login />}
            />

            {/* Registration */}
            <Route
                path="/register"
                element={<Register />}
            />

            {/* Dashboard */}
            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />
            <Route
    path="/deployment-logs"
    element={
        <ProtectedRoute>
            <DeploymentLogs />
        </ProtectedRoute>
    }
/>

            {/* Projects */}
            <Route
                path="/projects"
                element={
                    <ProtectedRoute>
                        <Projects />
                    </ProtectedRoute>
                }
            />

            {/* Deployment - Coming next */}
            {/* Incident - Coming next */}

            {/* Unknown routes */}
            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
            <Route
    path="/incidents"
    element={
        <ProtectedRoute>
            <Incidents />
        </ProtectedRoute>
    }
/>

            <Route
    path="/deployments"
    element={
        <ProtectedRoute>
            <Deployments />
        </ProtectedRoute>
    }
/>

        </Routes>
    );
}

function App() {

    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
