
import { useEffect, useMemo, useState } from "react";
import {
    AlertTriangle,
    Activity,
    Clock,
    CheckCircle,
    Plus,
    RefreshCw,
    ShieldAlert,
    Search,
    ChevronDown,
    ChevronUp,
    Calendar,
    User,
    XCircle
} from "lucide-react";

import api from "../services/api";

function Incidents() {
    const [incidents, setIncidents] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [savingId, setSavingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");

    const [expandedId, setExpandedId] = useState(null);
    const [updates, setUpdates] = useState({});

    const initialForm = {
        title: "",
        description: "",
        project: "",
        priority: "medium"
    };

    const [form, setForm] = useState(initialForm);

    // Fetch incidents and projects
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [incidentResponse, projectResponse] =
                await Promise.all([
                    api.get("/incidents"),
                    api.get("/projects")
                ]);

            const incidentData = incidentResponse.data;
            const projectData = projectResponse.data;

            const incidentList = Array.isArray(incidentData)
                ? incidentData
                : incidentData.incidents || [];

            const projectList = Array.isArray(projectData)
                ? projectData
                : projectData.projects || [];

            setIncidents(incidentList);
            setProjects(projectList);

            // Keep editable values synchronized with the server
            const nextUpdates = {};

            incidentList.forEach((incident) => {
                nextUpdates[incident._id] = {
                    status: incident.status || "open",
                    priority: incident.priority || "medium",
                    resolutionNotes: incident.resolutionNotes || ""
                };
            });

            setUpdates(nextUpdates);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load incidents."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Create incident
    const handleCreate = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setSubmitting(true);

        try {
            await api.post("/incidents", form);

            setForm(initialForm);
            setSuccess("Incident reported successfully!");

            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to report incident."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Change incident fields locally
    const handleUpdateChange = (id, field, value) => {
        setUpdates((previous) => ({
            ...previous,
            [id]: {
                ...previous[id],
                [field]: value
            }
        }));
    };

    // Save incident updates
    const handleUpdate = async (id) => {
        const incidentUpdate = updates[id];

        if (!incidentUpdate) return;

        setError("");
        setSuccess("");
        setSavingId(id);

        try {
            await api.put(`/incidents/${id}`, {
                status: incidentUpdate.status,
                priority: incidentUpdate.priority,
                resolutionNotes: incidentUpdate.resolutionNotes
            });

            setSuccess("Incident updated successfully!");

            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update incident."
            );
        } finally {
            setSavingId(null);
        }
    };

    // Statistics
    const openCount = incidents.filter(
        (item) => item.status === "open"
    ).length;

    const investigatingCount = incidents.filter(
        (item) => item.status === "investigating"
    ).length;

    const resolvedCount = incidents.filter(
        (item) => item.status === "resolved"
    ).length;

    const criticalCount = incidents.filter(
        (item) => item.priority === "critical" &&
        item.status !== "resolved"
    ).length;

    const stats = [
        {
            label: "Total Incidents",
            value: incidents.length,
            icon: Activity,
            className: "incident-stat-purple"
        },
        {
            label: "Open",
            value: openCount,
            icon: AlertTriangle,
            className: "incident-stat-red"
        },
        {
            label: "Investigating",
            value: investigatingCount,
            icon: Clock,
            className: "incident-stat-orange"
        },
        {
            label: "Resolved",
            value: resolvedCount,
            icon: CheckCircle,
            className: "incident-stat-green"
        }
    ];

    // Search and filter incidents
    const filteredIncidents = useMemo(() => {
        return incidents.filter((incident) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                incident.title?.toLowerCase().includes(searchText) ||
                incident.description?.toLowerCase().includes(searchText) ||
                incident.project?.name?.toLowerCase().includes(searchText);

            const matchesStatus =
                statusFilter === "all" ||
                incident.status === statusFilter;

            const matchesPriority =
                priorityFilter === "all" ||
                incident.priority === priorityFilter;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority
            );
        });
    }, [incidents, search, statusFilter, priorityFilter]);

    const formatDate = (date) => {
        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleString();
    };

    const toggleDetails = (id) => {
        setExpandedId((previous) =>
            previous === id ? null : id
        );
    };

    return (
        <div className="module-page incidents-page">

            {/* Header */}
            <div className="module-header">
                <div>
                    <p className="module-label">CLOUD OPERATIONS</p>

                    <h1>Incident Management</h1>

                    <p>
                        Identify issues, prioritize problems and keep
                        your infrastructure healthy.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    onClick={fetchData}
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "incident-spinning" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Messages */}
            {error && (
                <div className="module-error">
                    <AlertTriangle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="incident-success">
                    <CheckCircle size={19} />
                    {success}
                </div>
            )}

            {/* Critical Incident Alert */}
            {criticalCount > 0 && (
                <div className="incident-critical-alert">
                    <ShieldAlert size={21} />
                    <div>
                        <strong>Critical incidents require attention</strong>
                        <p>
                            You have {criticalCount} unresolved critical
                            incident(s).
                        </p>
                    </div>
                </div>
            )}

            {/* Incident Statistics */}
            <div className="incident-stats-grid">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            className="incident-stat-card"
                            key={stat.label}
                        >
                            <div className={`incident-stat-icon ${stat.className}`}>
                                <Icon size={27} />
                            </div>

                            <div>
                                <p>{stat.label}</p>
                                <h2>{stat.value}</h2>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Report Incident Form */}
            <section className="incident-form-card">

                <div className="incident-section-heading">
                    <div className="incident-heading-icon">
                        <ShieldAlert size={25} />
                    </div>

                    <div>
                        <h2>Report New Incident</h2>
                        <p>Provide details about the issue.</p>
                    </div>
                </div>

                <form
                    className="incident-form"
                    onSubmit={handleCreate}
                >
                    <div className="incident-field">
                        <label>Incident Title</label>

                        <input
                            type="text"
                            value={form.title}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    title: e.target.value
                                })
                            }
                            placeholder="Example: Database connection failure"
                            required
                        />
                    </div>

                    <div className="incident-field">
                        <label>Affected Project</label>

                        <select
                            value={form.project}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    project: e.target.value
                                })
                            }
                            required
                        >
                            <option value="">Select project</option>

                            {projects.map((project) => (
                                <option
                                    key={project._id}
                                    value={project._id}
                                >
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="incident-field">
                        <label>Priority</label>

                        <select
                            value={form.priority}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    priority: e.target.value
                                })
                            }
                        >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="critical">Critical</option>
                        </select>
                    </div>

                    <div className="incident-field incident-description-field">
                        <label>Incident Description</label>

                        <textarea
                            value={form.description}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    description: e.target.value
                                })
                            }
                            placeholder="Describe the incident and its impact..."
                            rows="4"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="incident-submit-button"
                        disabled={projects.length === 0 || submitting}
                    >
                        <Plus size={19} />
                        {submitting ? "Reporting..." : "Report Incident"}
                    </button>

                    {projects.length === 0 && (
                        <p className="incident-help-text">
                            Create a project before reporting an incident.
                        </p>
                    )}
                </form>
            </section>

            {/* Incident History */}
            <section className="incident-history-card">

                <div className="incident-history-heading">
                    <div>
                        <h2>Incident History</h2>
                        <p>
                            Search, filter and manage reported incidents.
                        </p>
                    </div>

                    <AlertTriangle
                        size={27}
                        className="incident-history-icon"
                    />
                </div>

                {/* Search and Filters */}
                <div className="incident-toolbar">

                    <div className="incident-search-box">
                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search title, description or project..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Statuses</option>
                        <option value="open">Open</option>
                        <option value="investigating">Investigating</option>
                        <option value="resolved">Resolved</option>
                    </select>

                    <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                    >
                        <option value="all">All Priorities</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                    </select>

                </div>

                {loading ? (
                    <div className="incident-empty">
                        Loading incidents...
                    </div>
                ) : filteredIncidents.length === 0 ? (

                    <div className="incident-empty">
                        <AlertTriangle size={45} />
                        <h3>No incidents found</h3>
                        <p>
                            Try changing your search or filters.
                        </p>
                    </div>

                ) : (

                    <div className="incident-list">

                        {filteredIncidents.map((incident) => {
                            const draft = updates[incident._id] || {
                                status: incident.status,
                                priority: incident.priority,
                                resolutionNotes: incident.resolutionNotes || ""
                            };

                            const expanded = expandedId === incident._id;

                            return (
                                <article
                                    className="incident-item"
                                    key={incident._id}
                                >

                                    <div className="incident-item-icon">
                                        <AlertTriangle size={25} />
                                    </div>

                                    <div className="incident-item-content">

                                        <h3>{incident.title}</h3>

                                        <p className="incident-description">
                                            {incident.description}
                                        </p>

                                        <div className="incident-information">
                                            <span>
                                                Project:{" "}
                                                {incident.project?.name || "Project"}
                                            </span>

                                            <span>
                                                <Calendar size={14} />
                                                {formatDate(incident.createdAt)}
                                            </span>
                                        </div>

                                        <div className="incident-badges">
                                            <span
                                                className={`priority-badge ${incident.priority}`}
                                            >
                                                {incident.priority} Priority
                                            </span>

                                            <span
                                                className={`incident-status-badge ${incident.status}`}
                                            >
                                                {incident.status}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            className="incident-details-toggle"
                                            onClick={() => toggleDetails(incident._id)}
                                        >
                                            {expanded ? (
                                                <>
                                                    Hide Details
                                                    <ChevronUp size={17} />
                                                </>
                                            ) : (
                                                <>
                                                    View Details
                                                    <ChevronDown size={17} />
                                                </>
                                            )}
                                        </button>

                                        {expanded && (
                                            <div className="incident-details-panel">

                                                <div className="incident-detail-row">
                                                    <span>
                                                        <Calendar size={15} />
                                                        Reported At
                                                    </span>
                                                    <strong>
                                                        {formatDate(incident.createdAt)}
                                                    </strong>
                                                </div>

                                                <div className="incident-detail-row">
                                                    <span>
                                                        <User size={15} />
                                                        Reported By
                                                    </span>
                                                    <strong>
                                                        {incident.reportedBy?.name || "Current user"}
                                                    </strong>
                                                </div>

                                                <div className="incident-detail-row">
                                                    <span>
                                                        <Clock size={15} />
                                                        Resolved At
                                                    </span>
                                                    <strong>
                                                        {incident.resolvedAt
                                                            ? formatDate(incident.resolvedAt)
                                                            : "Not resolved yet"}
                                                    </strong>
                                                </div>

                                                <div className="incident-resolution-display">
                                                    <strong>Resolution Notes</strong>
                                                    <p>
                                                        {incident.resolutionNotes?.trim()
                                                            ? incident.resolutionNotes
                                                            : "No resolution notes added yet."}
                                                    </p>
                                                </div>

                                            </div>
                                        )}

                                    </div>

                                    {/* Update Controls */}
                                    <div className="incident-controls">

                                        <div className="incident-field">
                                            <label>Update Status</label>

                                            <select
                                                value={draft.status}
                                                onChange={(e) =>
                                                    handleUpdateChange(
                                                        incident._id,
                                                        "status",
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="open">Open</option>
                                                <option value="investigating">
                                                    Investigating
                                                </option>
                                                <option value="resolved">
                                                    Resolved
                                                </option>
                                            </select>
                                        </div>

                                        <div className="incident-field">
                                            <label>Update Priority</label>

                                            <select
                                                value={draft.priority}
                                                onChange={(e) =>
                                                    handleUpdateChange(
                                                        incident._id,
                                                        "priority",
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="low">Low</option>
                                                <option value="medium">Medium</option>
                                                <option value="high">High</option>
                                                <option value="critical">
                                                    Critical
                                                </option>
                                            </select>
                                        </div>

                                        {draft.status === "resolved" && (
                                            <div className="incident-field">
                                                <label>Resolution Notes</label>

                                                <textarea
                                                    value={draft.resolutionNotes}
                                                    onChange={(e) =>
                                                        handleUpdateChange(
                                                            incident._id,
                                                            "resolutionNotes",
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="Describe how the incident was resolved..."
                                                    rows="3"
                                                />
                                            </div>
                                        )}

                                        <button
                                            type="button"
                                            className="incident-update-button"
                                            onClick={() => handleUpdate(incident._id)}
                                            disabled={savingId === incident._id}
                                        >
                                            <CheckCircle size={17} />
                                            {savingId === incident._id
                                                ? "Saving..."
                                                : "Update Incident"}
                                        </button>

                                    </div>

                                </article>
                            );
                        })}

                    </div>
                )}

                <div className="incident-results-count">
                    Showing {filteredIncidents.length} of {incidents.length} incidents
                </div>

            </section>

        </div>
    );
}

export default Incidents;
