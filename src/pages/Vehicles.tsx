import React, { useState, useEffect } from "react";
import axios from "axios";

interface Vehicle {
    _id?: string;
    vehicleId: string;
    name: string;
    routeId?: string;
    deviceId?: string;
    active: boolean;
}

interface Route {
    _id: string;
    name: string;
}

interface Device {
    _id: string;
    deviceId: string;
}

const Vehicles: React.FC = () => {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [routes, setRoutes] = useState<Route[]>([]);
    const [devices, setDevices] = useState<Device[]>([]);
    const [form, setForm] = useState<Vehicle>({
        vehicleId: "",
        name: "",
        routeId: "",
        deviceId: "",
        active: true,
    });
    const [showModal, setShowModal] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);

    // Fetch vehicles, routes, devices
    const getVehicles = async () => {
        try {
            const [vehRes, routeRes, deviceRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_API_URL}/api/v1/vehicle/all`),
                axios.get(`${import.meta.env.VITE_API_URL}/api/v1/route/all`),
                axios.get(`${import.meta.env.VITE_API_URL}/api/v1/device/all`),
            ]);
            setVehicles(vehRes.data);
            setRoutes(routeRes.data);
            setDevices(deviceRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        getVehicles();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: name === "active" ? value === "true" : value });
    };

    const saveVehicle = async () => {
        try {
            const token = localStorage.getItem("token");
            if (editId) {
                // Update vehicle
                await axios.put(`${import.meta.env.VITE_API_URL}/api/v1/vehicle/${editId}`, form, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                alert("Vehicle updated successfully!");
            } else {
                // Create vehicle
                await axios.post(`${import.meta.env.VITE_API_URL}/api/v1/vehicle/create`, form, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                alert("Vehicle added successfully!");
            }
            setForm({ vehicleId: "", name: "", routeId: "", deviceId: "", active: true });
            setEditId(null);
            setShowModal(false);
            getVehicles();
        } catch (err) {
            console.error(err);
            alert("Error saving vehicle");
        }
    };

    const editVehicle = (v: Vehicle) => {
        setForm(v);
        setEditId(v._id || null);
        setShowModal(true);
    };

    const deleteVehicle = async (id?: string) => {
        if (!id) return;
        if (!window.confirm("Are you sure you want to delete this vehicle?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${import.meta.env.VITE_API_URL}/api/v1/vehicle/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            alert("Vehicle deleted successfully!");
            setForm({ vehicleId: "", name: "", routeId: "", deviceId: "", active: true });
            getVehicles();
        } catch (err) {
            console.error(err);
            alert("Error deleting vehicle");
        }
    };

    const toggleActive = async (v: Vehicle) => {
        if (!v._id) return;
        try {
            const token = localStorage.getItem("token");
            await axios.put(
                `${import.meta.env.VITE_API_URL}/api/v1/vehicle/${v._id}`,
                { ...v, active: !v.active },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            getVehicles();
        } catch (err) {
            console.error(err);
            alert("Error updating status");
        }
    };

    const handleClose = () => {
        setShowModal(false)
        setForm({
            vehicleId: "",
            name: "",
            routeId: "",
            deviceId: "",
            active: true,
        })
    }

    return (
        <div>
            <h2 className="fw-bold mb-4">Manage Vehicles</h2>

            <div className="text-end">
                <button className="btn btn-primary mb-3" onClick={() => setShowModal(true)}>
                    <i className="fa-solid fa-plus"></i> Add Vehicle
                </button>
            </div>

            {/* Modal */}
            {showModal && (
                <>
                    <div className="modal fade show d-block" tabIndex={-1}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">{editId ? "Edit Vehicle" : "Add Vehicle"}</h5>
                                    <button type="button" className="btn-close" onClick={handleClose}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Vehicle ID</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="vehicleId"
                                            value={form.vehicleId}
                                            onChange={handleChange}
                                            placeholder="BUS-101"
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Name</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="name"
                                            value={form.name}
                                            onChange={handleChange}
                                            placeholder="City Bus 101"
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Route</label>
                                        <select
                                            className="form-select"
                                            name="routeId"
                                            value={form.routeId}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select Route</option>
                                            {routes.map((r) => (
                                                <option key={r._id} value={r._id}>
                                                    {r.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Device</label>
                                        <select
                                            className="form-select"
                                            name="deviceId"
                                            value={form.deviceId}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select Device</option>
                                            {devices.map((d) => (
                                                <option key={d.deviceId} value={d.deviceId}>
                                                    {d.deviceId}
                                                </option>
                                            ))}
                                        </select>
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
                                    <button className="btn btn-secondary" onClick={handleClose}>
                                        Close
                                    </button>
                                    <button className="btn btn-primary" onClick={saveVehicle}>
                                        {editId ? "Update Vehicle" : "Save Vehicle"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop fade show"></div>
                </>
            )}

            {/* Table */}
            <div className="card shadow-sm mb-5">
                <div className="card-body">
                    <h5 className="card-title mb-3">Vehicle List</h5>
                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th>Vehicle ID</th>
                                <th>Name</th>
                                <th>Route</th>
                                <th>Device</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {vehicles.map((v) => (
                                <tr key={v._id}>
                                    <td>{v.vehicleId}</td>
                                    <td>{v.name}</td>
                                    <td>{routes.find((r) => r._id === v.routeId)?.name || "-"}</td>
                                    <td>{devices.find((d) => d.deviceId === v.deviceId)?.deviceId || "-"}</td>
                                    <td>
                                        <span
                                            className={`badge ${v.active ? "bg-success" : "bg-secondary"}`}
                                            style={{ cursor: "pointer" }}
                                            onClick={() => toggleActive(v)}
                                        >
                                            {v.active ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            className="btn btn-sm btn-info me-2"
                                            onClick={() => editVehicle(v)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="btn btn-sm btn-danger"
                                            onClick={() => deleteVehicle(v._id)}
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

export default Vehicles;
