
import { useEffect, useMemo, useState } from "react";
import {
    Activity,
    Search,
    RefreshCw,
    FileText,
    CheckCircle,
    XCircle,
    Info,
    AlertTriangle,
    Clock,
    Rocket
} from "lucide-react";

import api from "../services/api";

const DeploymentLogs = () => {
    const [deployments, setDeployments] = useState([]);
    const [selectedId, setSelectedId] = useState("");
    const [logs, setLogs] = useState([]);

    const [search, setSearch] = useState("");
    const [levelFilter, setLevelFilter] = useState("all");

    const [loadingDeployments, setLoadingDeployments] = useState(true);
    const [loadingLogs, setLoadingLogs] = useState(false);
    const [error, setError] = useState("");

    const [deploymentInfo, setDeploymentInfo] = useState(null);

    // Fetch deployments
    const fetchDeployments = async () => {
        try {
            setLoadingDeployments(true);
            setError("");

            const response = await api.get("/deployments");
            const data = response.data.deployments || [];

            setDeployments(data);

            if (data.length > 0) {
                setSelectedId((currentId) =>
                    data.some((item) => item._id === currentId)
                        ? currentId
                        : data[0]._id
                );
            } else {
                setSelectedId("");
                setLogs([]);
                setDeploymentInfo(null);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load deployments."
            );
        } finally {
            setLoadingDeployments(false);
        }
    };

    // Fetch logs for selected deployment
    const fetchLogs = async (id) => {
        if (!id) return;

        try {
            setLoadingLogs(true);
            setError("");

            const response = await api.get(
                `/deployments/${id}/logs`
            );

            setLogs(response.data.logs || []);
            setDeploymentInfo(response.data);
        } catch (err) {
            setLogs([]);
            setDeploymentInfo(null);

            setError(
                err.response?.data?.message ||
                "Unable to load deployment logs."
            );
        } finally {
            setLoadingLogs(false);
        }
    };

    useEffect(() => {
        fetchDeployments();
    }, []);

    useEffect(() => {
        if (selectedId) {
            fetchLogs(selectedId);
        }
    }, [selectedId]);

    // Search and filter logs
    const filteredLogs = useMemo(() => {
        return logs.filter((log) => {
            const matchesSearch = log.message
                ?.toLowerCase()
                .includes(search.toLowerCase());

            const matchesLevel =
                levelFilter === "all" ||
                log.level === levelFilter;

            return matchesSearch && matchesLevel;
        });
    }, [logs, search, levelFilter]);

    const getLevelIcon = (level) => {
        switch (level) {
            case "success":
                return <CheckCircle size={18} />;

            case "error":
                return <XCircle size={18} />;

            case "warning":
                return <AlertTriangle size={18} />;

            default:
                return <Info size={18} />;
        }
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleString();
    };

    const handleRefresh = async () => {
        await fetchDeployments();

        if (selectedId) {
            await fetchLogs(selectedId);
        }
    };

    return (
        <div className="deployment-logs-page">

            {/* Header */}
            <div className="logs-header">
                <div>
                    <span className="logs-eyebrow">
                        CLOUD OPERATIONS
                    </span>

                    <h1>Deployment Logs</h1>

                    <p>
                        Monitor deployment activities, events
                        and status updates.
                    </p>
                </div>

                <button
                    className="logs-refresh-button"
                    onClick={handleRefresh}
                    disabled={loadingDeployments || loadingLogs}
                >
                    <RefreshCw size={17} />
                    Refresh Logs
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="logs-error">
                    <AlertTriangle size={18} />
                    {error}
                </div>
            )}

            {/* Deployment Selection */}
            <div className="logs-filter-card">

                <div className="logs-filter-heading">
                    <Rocket size={21} />
                    <div>
                        <h3>Select Deployment</h3>
                        <p>Choose a deployment to view its logs.</p>
                    </div>
                </div>

                <select
                    value={selectedId}
                    onChange={(e) => setSelectedId(e.target.value)}
                    disabled={loadingDeployments || deployments.length === 0}
                >
                    {deployments.length === 0 && (
                        <option value="">
                            No deployments available
                        </option>
                    )}

                    {deployments.map((deployment) => (
                        <option
                            key={deployment._id}
                            value={deployment._id}
                        >
                            {deployment.version} -{" "}
                            {deployment.project?.name || "Project"} -{" "}
                            {deployment.environment}
                        </option>
                    ))}
                </select>
            </div>

            {/* Deployment Information */}
            {deploymentInfo && (
                <>
                    <div className="logs-summary-grid">

                        <div className="logs-summary-card">
                            <div className="logs-summary-icon purple">
                                <Rocket size={23} />
                            </div>

                            <div>
                                <span>Version</span>
                                <h3>{deploymentInfo.version}</h3>
                            </div>
                        </div>

                        <div className="logs-summary-card">
                            <div className="logs-summary-icon blue">
                                <Activity size={23} />
                            </div>

                            <div>
                                <span>Environment</span>
                                <h3>
                                    {deploymentInfo.environment}
                                </h3>
                            </div>
                        </div>

                        <div className="logs-summary-card">
                            <div className="logs-summary-icon green">
                                <CheckCircle size={23} />
                            </div>

                            <div>
                                <span>Status</span>
                                <h3>{deploymentInfo.status}</h3>
                            </div>
                        </div>

                        <div className="logs-summary-card">
                            <div className="logs-summary-icon orange">
                                <FileText size={23} />
                            </div>

                            <div>
                                <span>Total Logs</span>
                                <h3>{logs.length}</h3>
                            </div>
                        </div>

                    </div>

                    {/* Log Viewer */}
                    <div className="logs-viewer-card">

                        <div className="logs-viewer-header">
                            <div>
                                <span className="logs-eyebrow">
                                    ACTIVITY HISTORY
                                </span>

                                <h2>Deployment Activity</h2>

                                <p>
                                    View recorded deployment events
                                    in chronological order.
                                </p>
                            </div>

                            <span className="logs-count">
                                {filteredLogs.length} Entries
                            </span>
                        </div>

                        {/* Search and filters */}
                        <div className="logs-toolbar">

                            <div className="logs-search">
                                <Search size={18} />

                                <input
                                    type="text"
                                    placeholder="Search deployment logs..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />
                            </div>

                            <select
                                value={levelFilter}
                                onChange={(e) =>
                                    setLevelFilter(e.target.value)
                                }
                            >
                                <option value="all">All Levels</option>
                                <option value="info">Info</option>
                                <option value="success">Success</option>
                                <option value="warning">Warning</option>
                                <option value="error">Error</option>
                            </select>

                        </div>

                        {/* Logs */}
                        {loadingLogs ? (
                            <div className="logs-empty">
                                Loading deployment logs...
                            </div>
                        ) : filteredLogs.length === 0 ? (
                            <div className="logs-empty">
                                <FileText size={35} />
                                <h3>No logs found</h3>
                                <p>
                                    No deployment events match your
                                    current search or filter.
                                </p>
                            </div>
                        ) : (
                            <div className="logs-list">

                                {filteredLogs.map((log) => (
                                    <div
                                        className={`log-entry log-${log.level}`}
                                        key={log._id}
                                    >
                                        <div className="log-entry-icon">
                                            {getLevelIcon(log.level)}
                                        </div>

                                        <div className="log-entry-content">
                                            <div className="log-entry-top">
                                                <span className={`log-level log-level-${log.level}`}>
                                                    {log.level}
                                                </span>

                                                <span className="log-time">
                                                    <Clock size={14} />
                                                    {formatDate(log.timestamp)}
                                                </span>
                                            </div>

                                            <p>{log.message}</p>
                                        </div>
                                    </div>
                                ))}

                            </div>
                        )}

                    </div>
                </>
            )}

            {!loadingDeployments && deployments.length === 0 && (
                <div className="logs-empty">
                    <Rocket size={40} />
                    <h3>No deployments available</h3>
                    <p>
                        Create a deployment first to view its
                        activity logs.
                    </p>
                </div>
            )}

        </div>
    );
};

export default DeploymentLogs;
