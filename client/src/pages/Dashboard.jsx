
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import NotificationBell from "../components/NotificationBell";

import {
    LayoutDashboard,
    FolderKanban,
    Rocket,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Clock,
    LogOut,
    RefreshCw,
    Sun,
    Moon,
    Activity,
    ArrowUpRight,
    Server,
    ShieldCheck,
    Zap,
    ChevronRight
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Remember the selected theme
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem("cloudops-theme") || "light";
    });

    useEffect(() => {
        localStorage.setItem("cloudops-theme", theme);
    }, [theme]);

    // Fetch existing dashboard API
    const fetchStats = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/dashboard/stats");
            setStats(response.data.stats);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard statistics."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    const toggleTheme = () => {
        setTheme(current =>
            current === "light" ? "dark" : "light"
        );
    };

    const deploymentData = stats ? [
        {
            name: "Successful",
            value: stats.deployments.successful
        },
        {
            name: "Failed",
            value: stats.deployments.failed
        },
        {
            name: "Pending",
            value: stats.deployments.pending
        }
    ] : [];

    const incidentData = stats ? [
        {
            name: "Critical",
            value: stats.incidents.byPriority.critical
        },
        {
            name: "High",
            value: stats.incidents.byPriority.high
        },
        {
            name: "Medium",
            value: stats.incidents.byPriority.medium
        },
        {
            name: "Low",
            value: stats.incidents.byPriority.low
        }
    ] : [];

    const cards = stats ? [
        {
            title: "Total Projects",
            value: stats.totalProjects,
            icon: FolderKanban,
            color: "#3B82F6",
            background: "blue"
        },
        {
            title: "Total Deployments",
            value: stats.deployments.total,
            icon: Rocket,
            color: "#8B5CF6",
            background: "purple"
        },
        {
            title: "Successful Deployments",
            value: stats.deployments.successful,
            icon: CheckCircle,
            color: "#10B981",
            background: "green"
        },
        {
            title: "Failed Deployments",
            value: stats.deployments.failed,
            icon: XCircle,
            color: "#EF4444",
            background: "red"
        },
        {
            title: "Open Incidents",
            value: stats.incidents.open,
            icon: AlertTriangle,
            color: "#F97316",
            background: "orange"
        },
        {
            title: "Pending Deployments",
            value: stats.deployments.pending,
            icon: Clock,
            color: "#D97706",
            background: "yellow"
        }
    ] : [];

    const deploymentColors = [
        "#10B981",
        "#EF4444",
        "#F59E0B"
    ];

    const incidentColors = [
        "#EF4444",
        "#F97316",
        "#EAB308",
        "#10B981"
    ];

    const totalIncidents = stats?.incidents?.total || 0;
    const resolvedIncidents = stats?.incidents?.resolved || 0;

    const resolutionRate = totalIncidents > 0
        ? Math.round((resolvedIncidents / totalIncidents) * 100)
        : 0;

    const successRate = stats?.deployments?.total > 0
        ? Math.round(
            (stats.deployments.successful /
            stats.deployments.total) * 100
        )
        : 0;

    return (
        <div className={`dashboard-layout cloudops-dashboard theme-${theme}`}>

            {/* SIDEBAR */}
            <aside className="dashboard-sidebar">

                <div className="dashboard-brand">
                    <div className="brand-icon">
                        <Server size={23} />
                    </div>

                    <div>
                        <h2>CloudOps Lite</h2>
                        <span>OPERATIONS PLATFORM</span>
                    </div>
                </div>

                <div className="sidebar-section-label">
                    WORKSPACE
                </div>

                <nav className="sidebar-nav">

                    <Link className="active" to="/dashboard">
                        <LayoutDashboard size={19} />
                        <span>Dashboard</span>
                    </Link>

                    <Link to="/projects">
                        <FolderKanban size={19} />
                        <span>Projects</span>
                    </Link>

                    <Link to="/deployments">
                        <Rocket size={19} />
                        <span>Deployments</span>
                    </Link>

                    <Link to="/incidents">
                        <AlertTriangle size={19} />
                        <span>Incidents</span>
                    </Link>

                </nav>

                <div className="sidebar-section-label sidebar-tools-label">
                    PREFERENCES
                </div>

                <button
                    className="theme-toggle-sidebar"
                    onClick={toggleTheme}
                    type="button"
                >
                    {theme === "light"
                        ? <Moon size={19} />
                        : <Sun size={19} />
                    }

                    <span>
                        {theme === "light"
                            ? "Dark mode"
                            : "Light mode"
                        }
                    </span>
                </button>

                <div className="sidebar-bottom">

                    <div className="sidebar-profile">
                        <div className="sidebar-avatar">
                            {user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div className="sidebar-profile-info">
                            <strong>{user?.name || "User"}</strong>
                            <span>{user?.email || ""}</span>
                        </div>
                    </div>

                    <button
                        className="sidebar-logout-button"
                        onClick={handleLogout}
                        type="button"
                    >
                        <LogOut size={18} />
                        <span>Sign out</span>
                    </button>

                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="dashboard-main">

                {/* TOP HEADER */}
                <header className="dashboard-header">

                    <div>
                        <div className="dashboard-breadcrumb">
                            WORKSPACE <ChevronRight size={13} /> OVERVIEW
                        </div>

                        <h1>Dashboard Overview</h1>

                        <p>
                            Monitor your projects, deployments and incidents.
                        </p>
                    </div>

                    <div className="dashboard-top-actions">

                        <button
                            className="theme-toggle-top"
                            onClick={toggleTheme}
                            title="Switch theme"
                            type="button"
                        >
                            {theme === "light"
                                ? <Moon size={19} />
                                : <Sun size={19} />
                            }
                        </button>

                        <NotificationBell />

                        <div className="dashboard-header-avatar">
                            {user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                    </div>

                </header>

                {/* WELCOME BANNER */}
                <section className="dashboard-welcome">

                    <div className="welcome-decoration welcome-decoration-one" />
                    <div className="welcome-decoration welcome-decoration-two" />

                    <div className="welcome-content">
                        <span className="welcome-eyebrow">
                            <Zap size={14} /> CLOUD OPERATIONS CENTER
                        </span>

                        <h2>
                            Welcome back, {user?.name || "User"}! 👋
                        </h2>

                        <p>
                            Here's your infrastructure overview.
                            Stay on top of deployments and incidents.
                        </p>

                        <Link to="/projects" className="welcome-action">
                            Explore projects
                            <ArrowUpRight size={16} />
                        </Link>
                    </div>

                    <div className="welcome-actions">
                        <div className="welcome-status">
                            <span className="status-live-dot" />
                            Workspace active
                        </div>

                        <button
                            className="welcome-refresh-button"
                            onClick={fetchStats}
                            disabled={loading}
                            type="button"
                        >
                            <RefreshCw
                                size={17}
                                className={loading ? "refresh-spinning" : ""}
                            />
                            Refresh data
                        </button>
                    </div>

                </section>

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="dashboard-error">
                        <AlertTriangle size={19} />
                        <span>{error}</span>

                        <button onClick={fetchStats} type="button">
                            Try again
                        </button>
                    </div>
                )}

                {loading ? (

                    <div className="dashboard-loading">
                        <div className="loading-spinner" />
                        <p>Loading your operations dashboard...</p>
                    </div>

                ) : stats ? (

                    <>

                        {/* SECTION TITLE */}
                        <div className="dashboard-section-heading">
                            <div>
                                <span className="section-eyebrow">
                                    PERFORMANCE SNAPSHOT
                                </span>
                                <h2>Operations at a glance</h2>
                            </div>

                            <span className="dashboard-updated-label">
                                <Activity size={15} />
                                Live from your database
                            </span>
                        </div>

                        {/* KPI CARDS */}
                        <section className="stats-grid">

                            {cards.map((card) => {
                                const Icon = card.icon;

                                return (
                                    <article
                                        className={`stat-card stat-${card.background}`}
                                        key={card.title}
                                    >
                                        <div className="stat-card-top">
                                            <div className="stat-icon">
                                                <Icon size={22} />
                                            </div>

                                            <span className="stat-card-indicator">
                                                <ArrowUpRight size={15} />
                                            </span>
                                        </div>

                                        <p>{card.title}</p>

                                        <h2>{card.value}</h2>
                                    </article>
                                );
                            })}

                        </section>

                        {/* PERFORMANCE SUMMARY */}
                        <section className="performance-grid">

                            <article className="performance-card">
                                <div className="performance-icon performance-icon-blue">
                                    <Rocket size={21} />
                                </div>

                                <div className="performance-info">
                                    <span>Deployment success rate</span>
                                    <strong>{successRate}%</strong>
                                    <small>
                                        {stats.deployments.successful} successful out of{" "}
                                        {stats.deployments.total} deployments
                                    </small>
                                </div>

                                <div className="performance-progress">
                                    <div
                                        style={{
                                            width: `${successRate}%`
                                        }}
                                    />
                                </div>
                            </article>

                            <article className="performance-card">
                                <div className="performance-icon performance-icon-green">
                                    <ShieldCheck size={21} />
                                </div>

                                <div className="performance-info">
                                    <span>Incident resolution rate</span>
                                    <strong>{resolutionRate}%</strong>
                                    <small>
                                        {resolvedIncidents} resolved out of{" "}
                                        {totalIncidents} incidents
                                    </small>
                                </div>

                                <div className="performance-progress progress-green">
                                    <div
                                        style={{
                                            width: `${resolutionRate}%`
                                        }}
                                    />
                                </div>
                            </article>

                        </section>

                        {/* CHARTS */}
                        <section className="charts-grid">

                            <article className="chart-card">

                                <div className="chart-heading">
                                    <div>
                                        <span className="section-eyebrow">
                                            DEPLOYMENT ANALYTICS
                                        </span>
                                        <h3>Deployment performance</h3>
                                        <p>Overview of deployment statuses</p>
                                    </div>

                                    <div className="chart-heading-icon chart-blue">
                                        <Rocket size={19} />
                                    </div>
                                </div>

                                <div className="chart-container">
                                    <ResponsiveContainer width="100%" height={270}>
                                        <BarChart
                                            data={deploymentData}
                                            margin={{
                                                top: 15,
                                                right: 10,
                                                left: -18,
                                                bottom: 5
                                            }}
                                        >
                                            <XAxis
                                                dataKey="name"
                                                tickLine={false}
                                                axisLine={false}
                                            />

                                            <YAxis
                                                allowDecimals={false}
                                                tickLine={false}
                                                axisLine={false}
                                            />

                                            <Tooltip
                                                cursor={{ fill: "rgba(99,102,241,0.07)" }}
                                            />

                                            <Bar
                                                dataKey="value"
                                                radius={[8, 8, 0, 0]}
                                                maxBarSize={55}
                                            >
                                                {deploymentData.map((entry, index) => (
                                                    <Cell
                                                        key={entry.name}
                                                        fill={deploymentColors[index]}
                                                    />
                                                ))}
                                            </Bar>

                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                            </article>

                            <article className="chart-card">

                                <div className="chart-heading">
                                    <div>
                                        <span className="section-eyebrow">
                                            INCIDENT ANALYTICS
                                        </span>
                                        <h3>Incident priority</h3>
                                        <p>Breakdown by severity level</p>
                                    </div>

                                    <div className="chart-heading-icon chart-purple">
                                        <AlertTriangle size={19} />
                                    </div>
                                </div>

                                <div className="chart-container">
                                    <ResponsiveContainer width="100%" height={270}>
                                        <PieChart>
                                            <Pie
                                                data={incidentData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="48%"
                                                innerRadius={58}
                                                outerRadius={92}
                                                paddingAngle={4}
                                                stroke="none"
                                            >
                                                {incidentData.map((entry, index) => (
                                                    <Cell
                                                        key={entry.name}
                                                        fill={incidentColors[index]}
                                                    />
                                                ))}
                                            </Pie>

                                            <Tooltip />
                                            <Legend
                                                verticalAlign="bottom"
                                                height={32}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>

                            </article>

                        </section>

                        {/* BOTTOM CONTENT */}
                        <section className="dashboard-bottom-grid">

                            {/* INCIDENT SUMMARY */}
                            <article className="dashboard-panel">

                                <div className="panel-heading">
                                    <div>
                                        <span className="section-eyebrow">
                                            INCIDENT CENTER
                                        </span>
                                        <h3>Incident summary</h3>
                                    </div>

                                    <Link to="/incidents" className="panel-link">
                                        View all <ArrowUpRight size={15} />
                                    </Link>
                                </div>

                                <div className="incident-summary-list">

                                    <div className="incident-summary-row">
                                        <span className="summary-label">
                                            <span className="summary-dot summary-red" />
                                            Total incidents
                                        </span>
                                        <strong>{stats.incidents.total}</strong>
                                    </div>

                                    <div className="incident-summary-row">
                                        <span className="summary-label">
                                            <span className="summary-dot summary-orange" />
                                            Open incidents
                                        </span>
                                        <strong>{stats.incidents.open}</strong>
                                    </div>

                                    <div className="incident-summary-row">
                                        <span className="summary-label">
                                            <span className="summary-dot summary-yellow" />
                                            Investigating
                                        </span>
                                        <strong>{stats.incidents.investigating}</strong>
                                    </div>

                                    <div className="incident-summary-row">
                                        <span className="summary-label">
                                            <span className="summary-dot summary-green" />
                                            Resolved
                                        </span>
                                        <strong>{stats.incidents.resolved}</strong>
                                    </div>

                                </div>

                                <Link to="/incidents" className="panel-bottom-link">
                                    Manage incidents
                                    <ChevronRight size={16} />
                                </Link>

                            </article>

                            {/* QUICK ACTIONS */}
                            <article className="dashboard-panel">

                                <div className="panel-heading">
                                    <div>
                                        <span className="section-eyebrow">
                                            WORKSPACE
                                        </span>
                                        <h3>Quick actions</h3>
                                    </div>
                                </div>

                                <div className="quick-action-list">

                                    <Link to="/projects" className="quick-action-item">
                                        <div className="quick-action-icon quick-blue">
                                            <FolderKanban size={20} />
                                        </div>

                                        <div>
                                            <strong>Manage projects</strong>
                                            <span>View and organize projects</span>
                                        </div>

                                        <ChevronRight size={17} />
                                    </Link>

                                    <Link to="/deployments" className="quick-action-item">
                                        <div className="quick-action-icon quick-purple">
                                            <Rocket size={20} />
                                        </div>

                                        <div>
                                            <strong>Manage deployments</strong>
                                            <span>Track deployment activity</span>
                                        </div>

                                        <ChevronRight size={17} />
                                    </Link>

                                    <Link to="/incidents" className="quick-action-item">
                                        <div className="quick-action-icon quick-orange">
                                            <AlertTriangle size={20} />
                                        </div>

                                        <div>
                                            <strong>Manage incidents</strong>
                                            <span>Review and resolve incidents</span>
                                        </div>

                                        <ChevronRight size={17} />
                                    </Link>

                                </div>

                            </article>

                        </section>

                    </>

                ) : null}

                <footer className="dashboard-footer">
                    <span>CloudOps Lite</span>
                    <span>Deployment & Incident Management Platform</span>
                </footer>

            </main>

        </div>
    );
}

export default Dashboard;
