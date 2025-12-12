import React, { useState, useEffect } from "react";
import axios from "axios";

interface Alert {
    _id?: string;
    routeId?: string;
    vehicleId?: string;
    type: "delay" | "route_change" | "out_of_service" | "info";
    message: string;
    ts?: string;
    active: boolean;
}

const Alerts: React.FC = () => {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [form, setForm] = useState<Alert>({
        type: "info",
        message: "",
        active: true,
    });
    const [showModal, setShowModal] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);

    const token = localStorage.getItem("token");

    const getAlerts = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/v1/alert/all`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setAlerts(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        getAlerts();
    }, []);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: name === "active" ? value === "true" : value });
    };

    // Save or update alert
    const saveAlert = async () => {
        try {
            if (editId) {
                // Update
                await axios.put(`${import.meta.env.VITE_API_URL}/api/v1/alert/${editId}`, form, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                alert("Alert updated successfully!");
            } else {
                // Create
                await axios.post(`${import.meta.env.VITE_API_URL}/api/v1/alert/create`, form, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                alert("Alert added successfully!");
            }
            setForm({ type: "info", message: "", active: true });
            setEditId(null);
            setShowModal(false);
            getAlerts();
        } catch (err: any) {
            console.error(err);
            alert(err.response?.data?.error || "Error saving alert");
        }
    };

    const editAlert = (a: Alert) => {
        setForm(a);
        setEditId(a._id || null);
        setShowModal(true);
    };

    const deleteAlert = async (id?: string) => {
        if (!id) return;
        if (!window.confirm("Are you sure you want to delete this alert?")) return;

        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/api/v1/alert/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            getAlerts();
            alert("Alert deleted successfully!");
        } catch (err: any) {
            console.error(err);
            alert(err.response?.data?.error || "Error deleting alert");
        }
    };

    const toggleStatus = async (id?: string) => {
        if (!id) return;
        try {
            await axios.put(`${import.meta.env.VITE_API_URL}/api/v1/alert/toggle/${id}`, {}, {
                headers: { Authorization: `Bearer ${token}` },
            });
            getAlerts();
        } catch (err: any) {
            console.error(err);
            alert(err.response?.data?.error || "Error toggling status");
        }
    };

    return (
        <div>
            <h2 className="fw-bold mb-4">Manage Alerts</h2>

            <div className="text-end">
                <button
                    className="btn btn-primary mb-3"
                    onClick={() => { setForm({ type: "info", message: "", active: true }); setEditId(null); setShowModal(true); }}
                >
                    <i className="fa-solid fa-plus"></i> Add Alert
                </button>
            </div>

            {/* Modal */}
            {showModal && (
                <>
                    <div className="modal fade show d-block" tabIndex={-1}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">{editId ? "Edit Alert" : "Add Alert"}</h5>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={() => setShowModal(false)}
                                    ></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Type</label>
                                        <select
                                            className="form-select"
                                            name="type"
                                            value={form.type}
                                            onChange={handleChange}
                                        >
                                            <option value="delay">Delay</option>
                                            <option value="route_change">Route Change</option>
                                            <option value="out_of_service">Out of Service</option>
                                            <option value="info">Info</option>
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Message</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="message"
                                            value={form.message}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Active</label>
                                        <select
                                            className="form-select"
                                            name="active"
                                            value={form.active ? "true" : "false"}
                                            onChange={handleChange}
                                        >
                                            <option value="true">Active</option>
                                            <option value="false">Inactive</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Close
                                    </button>
                                    <button
                                        className="btn btn-primary"
                                        onClick={saveAlert}
                                    >
                                        {editId ? "Update Alert" : "Save Alert"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop fade show"></div>
                </>
            )}

            {/* Alerts Table */}
            <div className="card shadow-sm mb-5">
                <div className="card-body">
                    <h5 className="card-title mb-3">Alerts List</h5>
                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th>Type</th>
                                <th>Message</th>
                                <th>Route ID</th>
                                <th>Vehicle ID</th>
                                <th>Status</th>
                                <th>Timestamp</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {alerts.map((a) => (
                                <tr key={a._id}>
                                    <td>{a.type}</td>
                                    <td>{a.message}</td>
                                    <td>{a.routeId || "-"}</td>
                                    <td>{a.vehicleId || "-"}</td>
                                    <td>
                                        <span
                                            className={`badge ${a.active ? "bg-success" : "bg-secondary"}`}
                                            style={{ cursor: "pointer" }}
                                            onClick={() => toggleStatus(a._id)}
                                        >
                                            {a.active ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td>{new Date(a.ts || "").toLocaleString()}</td>
                                    <td>
                                        <button
                                            className="btn btn-sm btn-warning me-2"
                                            onClick={() => editAlert(a)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="btn btn-sm btn-danger"
                                            onClick={() => deleteAlert(a._id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Alerts;
