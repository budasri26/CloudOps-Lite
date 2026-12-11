
import { useEffect, useState } from "react";
import {
    Rocket, RefreshCw, GitBranch, Server,
    Clock, CheckCircle, XCircle, Activity
} from "lucide-react";
import api from "../services/api";

function Deployments() {
    const [deployments, setDeployments] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        project: "",
        version: "",
        environment: "development",
        commitId: "",
        logs: ""
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [deploymentRes, projectRes] = await Promise.all([
                api.get("/deployments"),
                api.get("/projects")
            ]);

            setDeployments(
                Array.isArray(deploymentRes.data)
                    ? deploymentRes.data
                    : deploymentRes.data.deployments || []
            );

            setProjects(
                Array.isArray(projectRes.data)
                    ? projectRes.data
                    : projectRes.data.projects || []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load deployment data."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const createDeployment = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        try {
            await api.post("/deployments", form);

            setMessage("Deployment created successfully!");

            setForm({
                project: "",
                version: "",
                environment: "development",
                commitId: "",
                logs: ""
            });

            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to create deployment."
            );
        }
    };

    const updateStatus = async (id, status) => {
        try {
            setError("");
            setMessage("");

            await api.put(`/deployments/${id}/status`, {
                status,
                logs: `Deployment status updated to ${status}`
            });

            setMessage("Deployment status updated successfully!");
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update deployment."
            );
        }
    };

    const successful = deployments.filter(
        d => d.status === "success"
    ).length;

    const failed = deployments.filter(
        d => d.status === "failed"
    ).length;

    const pending = deployments.filter(
        d => d.status === "pending"
    ).length;

    return (
        <div className="deployment-page">

            <div className="deployment-header">
                <div>
                    <span className="deployment-eyebrow">
                        CLOUD OPERATIONS
                    </span>
                    <h1>Deployment Management</h1>
                    <p>Deploy, monitor and manage your application releases.</p>
                </div>

                <button className="deployment-refresh" onClick={fetchData}>
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            <div className="deployment-banner">
                <div className="banner-icon">
                    <Rocket size={32} />
                </div>
                <div>
                    <h2>Deployment Control Center</h2>
                    <p>
                        Track releases, monitor environments and
                        manage deployment status in one place.
                    </p>
                </div>
            </div>

            {message && (
                <div className="deployment-alert success-alert">
                    <CheckCircle size={18} />
                    {message}
                </div>
            )}

            {error && (
                <div className="deployment-alert error-alert">
                    <XCircle size={18} />
                    {error}
                </div>
            )}

            <div className="deployment-stats">

                <div className="deployment-stat-card purple-stat">
                    <div className="deployment-stat-icon">
                        <Rocket />
                    </div>
                    <div>
                        <p>Total Deployments</p>
                        <h2>{deployments.length}</h2>
                    </div>
                </div>

                <div className="deployment-stat-card green-stat">
                    <div className="deployment-stat-icon">
                        <CheckCircle />
                    </div>
                    <div>
                        <p>Successful</p>
                        <h2>{successful}</h2>
                    </div>
                </div>

                <div className="deployment-stat-card red-stat">
                    <div className="deployment-stat-icon">
                        <XCircle />
                    </div>
                    <div>
                        <p>Failed</p>
                        <h2>{failed}</h2>
                    </div>
                </div>

                <div className="deployment-stat-card orange-stat">
                    <div className="deployment-stat-icon">
                        <Clock />
                    </div>
                    <div>
                        <p>Pending</p>
                        <h2>{pending}</h2>
                    </div>
                </div>

            </div>

            <div className="deployment-form-card">

                <div className="deployment-section-heading">
                    <div className="section-icon">
                        <Rocket size={22} />
                    </div>
                    <div>
                        <h2>Create New Deployment</h2>
                        <p>Configure a new application release.</p>
                    </div>
                </div>

                {projects.length === 0 && (
                    <div className="deployment-alert warning-alert">
                        No projects available. Create a project first
                        before creating a deployment.
                    </div>
                )}

                <form onSubmit={createDeployment}>
                    <div className="deployment-form-grid">

                        <div className="deployment-field">
                            <label>Project</label>
                            <select
                                name="project"
                                value={form.project}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select project</option>
                                {projects.map(project => (
                                    <option
                                        key={project._id}
                                        value={project._id}
                                    >
                                        {project.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="deployment-field">
                            <label>Version</label>
                            <input
                                name="version"
                                value={form.version}
                                onChange={handleChange}
                                placeholder="Example: v1.0.0"
                                required
                            />
                        </div>

                        <div className="deployment-field">
                            <label>Environment</label>
                            <select
                                name="environment"
                                value={form.environment}
                                onChange={handleChange}
                            >
                                <option value="development">Development</option>
                                <option value="testing">Testing</option>
                                <option value="production">Production</option>
                            </select>
                        </div>

                        <div className="deployment-field">
                            <label>Commit ID</label>
                            <input
                                name="commitId"
                                value={form.commitId}
                                onChange={handleChange}
                                placeholder="Enter Git commit ID"
                            />
                        </div>

                        <div className="deployment-field full-field">
                            <label>Deployment Logs</label>
                            <textarea
                                name="logs"
                                value={form.logs}
                                onChange={handleChange}
                                placeholder="Enter deployment details..."
                            />
                        </div>

                    </div>

                    <button
                        className="create-deployment-button"
                        type="submit"
                        disabled={projects.length === 0}
                    >
                        <Rocket size={19} />
                        Create Deployment
                    </button>
                </form>
            </div>

            <div className="deployment-history-card">

                <div className="history-heading">
                    <div>
                        <h2>Deployment History</h2>
                        <p>Monitor your previous deployment activities.</p>
                    </div>
                    <Activity size={26} />
                </div>

                {loading ? (
                    <p className="deployment-empty">Loading deployments...</p>
                ) : deployments.length === 0 ? (
                    <div className="deployment-empty">
                        <Server size={42} />
                        <h3>No deployments yet</h3>
                        <p>Create your first deployment to see its history.</p>
                    </div>
                ) : (
                    <div className="deployment-history-list">
                        {deployments.map(deployment => (
                            <div
                                className="deployment-history-item"
                                key={deployment._id}
                            >
                                <div className="history-project-icon">
                                    <Rocket size={23} />
                                </div>

                                <div className="history-details">
                                    <h3>
                                        {deployment.project?.name || "Project"}
                                    </h3>
                                    <p>
                                        Version: {deployment.version}
                                    </p>
                                    <p>
                                        Environment: {deployment.environment}
                                    </p>
                                    <p>
                                        {new Date(
                                            deployment.deploymentDate
                                        ).toLocaleString()}
                                    </p>
                                    <span className={`deployment-status ${deployment.status}`}>
                                        {deployment.status}
                                    </span>
                                </div>

                                <div className="history-actions">
                                    <button
                                        className="success-action"
                                        onClick={() => updateStatus(
                                            deployment._id, "success"
                                        )}
                                    >
                                        Success
                                    </button>

                                    <button
                                        className="failed-action"
                                        onClick={() => updateStatus(
                                            deployment._id, "failed"
                                        )}
                                    >
                                        Failed
                                    </button>

                                    <button
                                        className="pending-action"
                                        onClick={() => updateStatus(
                                            deployment._id, "pending"
                                        )}
                                    >
                                        Pending
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
}

export default Deployments;
