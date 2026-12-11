
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Cloud, User, Mail, Lock, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Register() {
    const { register, loading } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (password.length < 6) {
            setError("Password must contain at least 6 characters");
            return;
        }

        const result = await register(name, email, password);

        if (result.success) {
            setSuccess("Account created successfully!");
            setTimeout(() => navigate("/"), 1200);
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="register-page">
            <div className="register-container">

                <div className="register-left">
                    <div className="brand">
                        <Cloud size={35} />
                        <h2>CloudOps Lite</h2>
                    </div>

                    <div>
                        <h1>Start Managing Your Cloud Operations.</h1>
                        <p className="intro">
                            Create your account and manage projects,
                            deployments and incidents from one platform.
                        </p>
                    </div>

                    <div className="features">
                        <div><UserPlus /> Easy Account Setup</div>
                        <div><Lock /> Secure Authentication</div>
                        <div><Cloud /> Cloud Operations Management</div>
                    </div>

                    <p className="left-footer">
                        One platform. Complete control.
                    </p>
                </div>

                <div className="register-right">
                    <div className="mobile-logo">
                        <Cloud size={35} />
                    </div>

                    <p className="welcome">GET STARTED</p>
                    <h2>Create your account</h2>
                    <p className="subtitle">
                        Fill in your details to join CloudOps Lite.
                    </p>

                    {error && <div className="login-error">{error}</div>}
                    {success && <div className="register-success">{success}</div>}

                    <form onSubmit={handleSubmit}>
                        <label>Full Name</label>
                        <div className="input-box">
                            <User size={20} />
                            <input
                                type="text"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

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
                                placeholder="Minimum 6 characters"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                minLength={6}
                                required
                            />
                        </div>

                        <label>Confirm Password</label>
                        <div className="input-box">
                            <Lock size={20} />
                            <input
                                type="password"
                                placeholder="Re-enter your password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? "Creating Account..." : "Create Account"}
                            {!loading && <UserPlus size={20} />}
                        </button>
                    </form>

                    <p className="register-link">
                        Already have an account?
                        <Link to="/"> Sign In</Link>
                    </p>

                    <p className="copyright">
                        © 2026 CloudOps Lite. All rights reserved.
                    </p>
                </div>

            </div>
        </div>
    );
}

export default Register;
