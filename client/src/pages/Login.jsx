
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Cloud, Mail, Lock, ArrowRight, ShieldCheck, Activity, Server } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Login() {
    const { login, loading } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const result = await login(email, password);

        if (result.success) {
            navigate("/dashboard");
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="login-page">
            <div className="login-container">

                <div className="login-left">
                    <div className="brand">
                        <Cloud size={35} />
                        <h2>CloudOps Lite</h2>
                    </div>

                    <div>
                        <h1>Manage Your Cloud Operations Smarter.</h1>
                        <p className="intro">
                            Monitor deployments, manage incidents and
                            keep your cloud infrastructure running smoothly
                            from one powerful platform.
                        </p>
                    </div>

                    <div className="features">
                        <div><Activity /> Deployment Monitoring</div>
                        <div><ShieldCheck /> Incident Management</div>
                        <div><Server /> Project Management</div>
                    </div>

                    <p className="left-footer">
                        Smart operations. Better performance.
                    </p>
                </div>

                <div className="login-right">
                    <div className="mobile-logo">
                        <Cloud size={35} />
                    </div>

                    <p className="welcome">WELCOME BACK</p>
                    <h2>Sign in to your account</h2>
                    <p className="subtitle">
                        Enter your details to access CloudOps Lite.
                    </p>

                    {error && <div className="login-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <label>Email Address</label>
                        <div className="input-box">
                            <Mail size={20} />
                            <input
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <label>Password</label>
                        <div className="input-box">
                            <Lock size={20} />
                            <input
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? "Signing in..." : "Sign In"}
                            {!loading && <ArrowRight size={20} />}
                        </button>
                    </form>

                    <p className="register-link">
                        Don't have an account?
                        <Link to="/register"> Create Account</Link>
                    </p>

                    <p className="copyright">
                        © 2026 CloudOps Lite. All rights reserved.
                    </p>
                </div>

            </div>
        </div>
    );
}

export default Login;
