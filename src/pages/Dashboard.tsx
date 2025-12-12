import React, { useEffect, useState } from "react";
import axios from "axios";

const SERVER = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface Vehicle {
    vehicleId: string;
    active: boolean;
}

interface Alert {
    vehicleId: string;
    message: string;
    ts: string;
}

const Dashboard: React.FC = () => {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [alerts, setAlerts] = useState<Alert[]>([]);

    useEffect(() => {
        // Fetch all vehicles
        axios.get(`${SERVER}/api/v1/vehicle/all`)
            .then((res) => setVehicles(res.data || []))
            .catch(() => setVehicles([]));

        // Fetch all alerts
        axios.get(`${SERVER}/api/v1/alert/all`)
            .then((res) => setAlerts(res.data || []))
            .catch(() => setAlerts([]));
    }, []);

    const totalVehicles = vehicles.length;
    const activeVehicles = vehicles.filter(v => v.active).length;
    const offlineVehicles = totalVehicles - activeVehicles;
    const activeAlerts = alerts.length;

    return (
        <div>
            <h2 className="mb-4 fw-bold">Dashboard</h2>

            {/* ROW 1 – Stats Cards */}
            <div className="row g-4">

                <div className="col-md-3">
                    <div className="card shadow-sm text-white bg-primary">
                        <div className="card-body">
                            <h5 className="card-title">Total Vehicles</h5>
                            <h2 className="fw-bold">{totalVehicles}</h2>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card shadow-sm text-white bg-success">
                        <div className="card-body">
                            <h5 className="card-title">Active Vehicles</h5>
                            <h2 className="fw-bold">{activeVehicles}</h2>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card shadow-sm text-white bg-warning">
                        <div className="card-body">
                            <h5 className="card-title">Offline Vehicles</h5>
                            <h2 className="fw-bold">{offlineVehicles}</h2>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card shadow-sm text-white bg-danger">
                        <div className="card-body">
                            <h5 className="card-title">Active Alerts</h5>
                            <h2 className="fw-bold">{activeAlerts}</h2>
                        </div>
                    </div>
                </div>

            </div>

            {/* ROW 2 – Recent Alerts */}
            <div className="row mt-5">
                <div className="col-md-12">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h5 className="card-title mb-3">Recent Alerts</h5>
                            {alerts.length === 0 ? (
                                <p className="text-muted">No alerts currently</p>
                            ) : (
                                <ul className="list-group">
                                    {alerts.slice(0, 5).map((alert, i) => (
                                        <li key={i} className="list-group-item">
                                            <b>{alert.vehicleId}</b>: {alert.message}
                                            <br />
                                            <small className="text-muted">
                                                {new Date(alert.ts).toLocaleString()}
                                            </small>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
