import React, { useEffect, useState } from "react";
import axios from "axios";

interface Vehicle {
    _id?: string;
    vehicleId: string;
    name: string;
    deviceId?: string;
}

interface Device {
    _id?: string;
    deviceId: string;
    status?: "online" | "offline" | "unassigned";
}

const AssignDevicePage: React.FC = () => {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [devices, setDevices] = useState<Device[]>([]);
    const [selectedVehicle, setSelectedVehicle] = useState("");
    const [selectedDevice, setSelectedDevice] = useState("");
    const [showModal, setShowModal] = useState(false);

    const fetchData = async () => {
        try {
            const [vehRes, devRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_API_URL}/api/v1/vehicle/all`),
                axios.get(`${import.meta.env.VITE_API_URL}/api/v1/device/all`),
            ]);
            setVehicles(vehRes.data);
            setDevices(devRes.data);
        } catch (err) {
            console.error("Error fetching vehicles/devices:", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAssign = async () => {
        if (!selectedVehicle || !selectedDevice) {
            alert("Please select both vehicle and device");
            return;
        }

        try {
            const token = localStorage.getItem("token");
            await axios.post(
                `${import.meta.env.VITE_API_URL}/api/v1/vehicle/assign-device`,
                { vehicleId: selectedVehicle, deviceId: selectedDevice },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Device assigned successfully!");
            setSelectedVehicle("");
            setSelectedDevice("");
            setShowModal(false);
            fetchData();
        } catch (err) {
            console.error(err);
            alert("Error assigning device");
        }
    };

    return (
        <div>
            <h2 className="fw-bold mb-4">Assign Device to Vehicle</h2>

            <div className="text-end mb-3">
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <i className="fa-solid fa-plus"></i> Assign Device
                </button>
            </div>

            {/* Modal */}
            {showModal && (
                <>
                    <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Assign Device</h5>
                                    <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Select Vehicle</label>
                                        <select
                                            className="form-select"
                                            value={selectedVehicle}
                                            onChange={(e) => setSelectedVehicle(e.target.value)}
                                        >
                                            <option value="">-- Select Vehicle --</option>
                                            {vehicles.map((v) => (
                                                <option key={v.vehicleId} value={v.vehicleId}>
                                                    {v.vehicleId} {v.name ? `(${v.name})` : ""}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Select Device</label>
                                        <select
                                            className="form-select"
                                            value={selectedDevice}
                                            onChange={(e) => setSelectedDevice(e.target.value)}
                                        >
                                            <option value="">-- Select Device --</option>
                                            {devices.map((d) => (
                                                <option key={d.deviceId} value={d.deviceId}>
                                                    {d.deviceId} {d.status ? `(${d.status})` : ""}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                        Close
                                    </button>
                                    <button className="btn btn-primary" onClick={handleAssign}>
                                        Assign
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop fade show"></div>
                </>
            )}

            {/* Vehicle - Device Table */}
            <div className="card shadow-sm">
                <div className="card-body">
                    <h5 className="card-title mb-3">Vehicle - Device Mapping</h5>
                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th>Vehicle ID</th>
                                <th>Vehicle Name</th>
                                <th>Device ID</th>
                                <th>Device Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {vehicles.map((v) => {
                                const device = devices.find((d) => d.deviceId === v.deviceId);
                                return (
                                    <tr key={v.vehicleId}>
                                        <td>{v.vehicleId}</td>
                                        <td>{v.name || "-"}</td>
                                        <td>{device?.deviceId || "-"}</td>
                                        <td>{device?.status || "-"}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AssignDevicePage;
