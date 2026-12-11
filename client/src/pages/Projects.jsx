
import { useEffect, useState } from "react";
import {
    Plus,
    Search,
    FolderKanban,
    Pencil,
    Trash2,
    X,
    ExternalLink,
    RefreshCw
} from "lucide-react";

import api from "../services/api";

function Projects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const initialForm = {
        name: "",
        description: "",
        repositoryUrl: "",
        environment: "development",
        status: "active"
    };

    const [form, setForm] = useState(initialForm);

    // Fetch projects
    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/projects");

            const data = response.data;

            setProjects(
                Array.isArray(data)
                    ? data
                    : data.projects || []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load projects."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Open create form
    const openCreateForm = () => {
        setEditingId(null);
        setForm({ ...initialForm });
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    // Close form
    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm({ ...initialForm });
    };

    // Create or update project
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        try {
            if (editingId) {
                await api.put(`/projects/${editingId}`, form);
                setSuccess("Project updated successfully!");
            } else {
                await api.post("/projects", form);
                setSuccess("Project created successfully!");
            }

            closeForm();
            await fetchProjects();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save project."
            );
        }
    };

    // Edit project
    const handleEdit = (project) => {
        setEditingId(project._id);

        setForm({
            name: project.name || "",
            description: project.description || "",
            repositoryUrl: project.repositoryUrl || "",
            environment: project.environment || "development",
            status: project.status || "active"
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    // Delete project
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.delete(`/projects/${id}`);

            setSuccess("Project deleted successfully!");
            await fetchProjects();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete project."
            );
        }
    };

    // Search projects
    const filteredProjects = projects.filter((project) =>
        project.name?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="module-page">

            {/* Page Header */}

            <div className="module-header">
                <div>
                    <p className="module-label">
                        CLOUD OPERATIONS
                    </p>

                    <h1>Project Management</h1>

                    <p>
                        Manage and monitor all your projects.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={openCreateForm}
                >
                    <Plus size={19} />
                    Add Project
                </button>
            </div>

            {/* Search and Refresh */}

            <div className="project-toolbar">

                <div className="search-box">
                    <Search size={19} />

                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search projects..."
                    />
                </div>

                <button
                    className="secondary-button"
                    onClick={fetchProjects}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>

            </div>

            {/* Alerts */}

            {error && (
                <div className="module-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="project-success-message">
                    {success}
                </div>
            )}

            {/* Create / Edit Form */}

            {showForm && (
                <div className="project-form-card">

                    <div className="form-heading">

                        <div>
                            <span className="project-form-eyebrow">
                                PROJECT WORKSPACE
                            </span>

                            <h2>
                                {editingId
                                    ? "Edit Project"
                                    : "Create New Project"}
                            </h2>

                            <p>
                                Add your project information below.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="close-button"
                            onClick={closeForm}
                            aria-label="Close form"
                        >
                            <X size={21} />
                        </button>

                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="project-field">
                            <label>Project Name</label>

                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Enter project name"
                                required
                            />
                        </div>

                        <div className="project-field">
                            <label>Description</label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Describe your project"
                                rows="4"
                                required
                            />
                        </div>

                        <div className="project-field">
                            <label>Repository URL</label>

                            <input
                                name="repositoryUrl"
                                type="url"
                                value={form.repositoryUrl}
                                onChange={handleChange}
                                placeholder="https://github.com/username/project"
                            />
                        </div>

                        <div className="project-field">
                            <label>Environment</label>

                            <select
                                name="environment"
                                value={form.environment}
                                onChange={handleChange}
                            >
                                <option value="development">
                                    Development
                                </option>

                                <option value="testing">
                                    Testing
                                </option>

                                <option value="production">
                                    Production
                                </option>
                            </select>
                        </div>

                        <div className="project-field">
                            <label>Status</label>

                            <select
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="archived">Archived</option>
                            </select>
                        </div>

                        <div className="project-form-actions">

                            <button
                                type="button"
                                className="project-cancel-button"
                                onClick={closeForm}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="project-submit-button"
                            >
                                <Plus size={18} />

                                {editingId
                                    ? "Update Project"
                                    : "Create Project"}
                            </button>

                        </div>

                    </form>
                </div>
            )}

            {/* Project Section Heading */}

            <div className="project-section-heading">
                <div>
                    <h2>Your Projects</h2>
                    <p>Manage your registered applications.</p>
                </div>

                <span className="project-count">
                    {filteredProjects.length} Projects
                </span>
            </div>

            {/* Project List */}

            {loading ? (
                <div className="empty-state">
                    Loading projects...
                </div>
            ) : filteredProjects.length === 0 ? (

                <div className="empty-state">
                    <FolderKanban size={48} />

                    <h3>No projects found</h3>

                    <p>
                        Create your first project to get started.
                    </p>

                    <button
                        className="primary-button"
                        onClick={openCreateForm}
                    >
                        <Plus size={18} />
                        Create Your First Project
                    </button>
                </div>

            ) : (

                <div className="projects-grid">

                    {filteredProjects.map((project) => (

                        <div
                            className="project-card"
                            key={project._id}
                        >

                            <div className="project-card-top">

                                <div className="project-icon">
                                    <FolderKanban size={24} />
                                </div>

                                <span
                                    className={`status-pill ${project.status}`}
                                >
                                    {project.status}
                                </span>

                            </div>

                            <h3>{project.name}</h3>

                            <p className="project-description">
                                {project.description}
                            </p>

                            <div className="project-meta">

                                <span className="project-environment">
                                    {project.environment}
                                </span>

                                {project.repositoryUrl && (
                                    <a
                                        href={project.repositoryUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="Open repository"
                                        className="repository-link"
                                    >
                                        <ExternalLink size={18} />
                                        Repository
                                    </a>
                                )}

                            </div>

                            {/* Edit and Delete Buttons */}

                            <div className="project-actions">

                                <button
                                    type="button"
                                    className="edit-action"
                                    onClick={() => handleEdit(project)}
                                >
                                    <Pencil size={16} />
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    className="delete-action"
                                    onClick={() =>
                                        handleDelete(project._id)
                                    }
                                >
                                    <Trash2 size={16} />
                                    Delete
                                </button>

                            </div>

                        </div>

                    ))}

                </div>
            )}

        </div>
    );
}

export default Projects;
