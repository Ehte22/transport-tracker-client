import React, { useEffect, useState } from "react";
import axios from "axios";

interface Device {
    _id?: string;
    deviceId: string;
    imei?: string;
    secret?: string;
    vehicleId?: string;
    status?: "online" | "offline" | "unassigned";
}

const DevicePage: React.FC = () => {
    const [devices, setDevices] = useState<Device[]>([]);
    const [form, setForm] = useState<Device>({
        deviceId: "",
        imei: "",
        secret: "",
        vehicleId: "",
        status: "unassigned",
    });
    const [showModal, setShowModal] = useState(false);
    const [editingDeviceId, setEditingDeviceId] = useState<string | null>(null);

    const getDevices = async () => {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/v1/device/all`);
        setDevices(res.data);
    };

    useEffect(() => {
        getDevices();
    }, []);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
    };

    const saveDevice = async () => {
        try {
            const token = localStorage.getItem("token");
            if (editingDeviceId) {
                // Update existing device
                await axios.put(
                    `${import.meta.env.VITE_API_URL}/api/v1/device/update/${editingDeviceId}`,
                    form,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                alert("Device updated successfully");
            } else {
                // Create new device
                await axios.post(
                    `${import.meta.env.VITE_API_URL}/api/v1/device/create`,
                    form,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                alert("Device added successfully");
            }

            setForm({
                deviceId: "",
                imei: "",
                secret: "",
                vehicleId: "",
                status: "unassigned",
            });
            setShowModal(false);
            setEditingDeviceId(null);
            getDevices();
        } catch (err) {
            console.error(err);
            alert("Error saving device");
        }
    };

    const editDevice = (device: Device) => {
        setForm(device);
        setEditingDeviceId(device.deviceId);
        setShowModal(true);
    };

    const deleteDevice = async (deviceId: string) => {
        if (!window.confirm("Are you sure you want to delete this device?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${import.meta.env.VITE_API_URL}/api/v1/device/delete/${deviceId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            alert("Device deleted successfully");
            setForm({
                deviceId: "",
                imei: "",
                secret: "",
                vehicleId: "",
                status: "unassigned",
            });
            getDevices();
        } catch (err) {
            console.error(err);
            alert("Error deleting device");
        }
    };

    const toggleStatus = async (device: Device) => {
        try {
            const newStatus =
                device.status === "online"
                    ? "offline"
                    : device.status === "offline"
                        ? "online"
                        : "unassigned";
            const token = localStorage.getItem("token");
            await axios.put(
                `${import.meta.env.VITE_API_URL}/api/v1/device/update/${device.deviceId}`,
                { ...device, status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            getDevices();
        } catch (err) {
            console.error(err);
            alert("Error updating status");
        }
    };

    const handleClose = () => {
        setShowModal(false)
        setEditingDeviceId(null);
        setForm({
            deviceId: "",
            imei: "",
            secret: "",
            vehicleId: "",
            status: "unassigned",
        });
    }

    return (
        <div>
            <h2 className="fw-bold mb-4">Manage Devices</h2>

            {/* Add/Edit Device Button */}
            <div className="text-end">
                <button
                    className="btn btn-primary mb-3"
                    onClick={() => setShowModal(true)}
                >
                    <i className="fa-solid fa-plus"></i> {editingDeviceId ? "Edit Device" : "Add Device"}
                </button>
            </div>

            {/* Modal */}
            {showModal && (
                <div
                    className="modal fade show d-block"
                    tabIndex={-1}
                    style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">{editingDeviceId ? "Edit Device" : "Add Device"}</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={handleClose}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <div className="row g-3">
                                    <div className="col-md-12">
                                        <label className="form-label">Device ID</label>
                                        <input
                                            className="form-control"
                                            name="deviceId"
                                            value={form.deviceId}
                                            onChange={handleChange}
                                            disabled={!!editingDeviceId}
                                        />
                                    </div>
                                    <div className="col-md-12">
                                        <label className="form-label">IMEI</label>
                                        <input
                                            className="form-control"
                                            name="imei"
                                            value={form.imei}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="col-md-12">
                                        <label className="form-label">Secret</label>
                                        <input
                                            className="form-control"
                                            name="secret"
                                            value={form.secret}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="col-md-12">
                                        <label className="form-label">Status</label>
                                        <select
                                            className="form-select"
                                            name="status"
                                            value={form.status}
                                            onChange={handleChange}
                                        >
                                            <option value="unassigned">Unassigned</option>
                                            <option value="online">Online</option>
                                            <option value="offline">Offline</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={handleClose}
                                >
                                    Close
                                </button>
                                <button type="button" className="btn btn-primary" onClick={saveDevice}>
                                    {editingDeviceId ? "Update Device" : "Save Device"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="card mb-5">
                <div className="card-body">
                    <h5 className="card-title mb-3">Device List</h5>
                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th>Device ID</th>
                                <th>IMEI</th>
                                <th>Secret</th>
                                <th>Vehicle ID</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {devices.map((d) => (
                                <tr key={d._id}>
                                    <td>{d.deviceId}</td>
                                    <td>{d.imei || "-"}</td>
                                    <td>{d.secret || "-"}</td>
                                    <td>{d.vehicleId || "-"}</td>
                                    <td>{d.status}</td>
                                    <td>
                                        <button
                                            className="btn btn-sm btn-info me-2"
                                            onClick={() => editDevice(d)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="btn btn-sm btn-danger me-2"
                                            onClick={() => deleteDevice(d.deviceId)}
                                        >
                                            Delete
                                        </button>
                                        <button
                                            className="btn btn-sm btn-warning"
                                            onClick={() => toggleStatus(d)}
                                        >
                                            Toggle Status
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

export default DevicePage;
