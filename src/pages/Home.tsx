import { useEffect, useState } from "react";
import axios from "axios";
import UserLiveTracking from "../components/UserLiveTracking";

const SERVER = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Home() {
    const [alerts, setAlerts] = useState([]);
    const [search, setSearch] = useState("");
    const [routes, setRoutes] = useState<any[]>([]);
    const [selectedRouteData, setSelectedRouteData] = useState<any[]>([]);

    useEffect(() => {
        axios.get(`${SERVER}/api/v1/alert/active`)
            .then(res => setAlerts(res.data || []))
            .catch(() => setAlerts([]));
    }, []);

    const handleSearch = async () => {
        if (!search.trim()) return;

        try {
            const res = await axios.get(
                `${SERVER}/api/v1/route/vehicles-at-stop`,
                { params: { stopName: search } }
            );

            console.log("Search result:", res.data);

            setRoutes(res.data || []);
        } catch (err) {
            console.error("Search error:", err);
        }
    };

    return (
        <div className="container-fluid p-3 overflow-scroll" style={{ maxHeight: "100vh" }}>
            <h3 className="fw-bold mb-3">Live Vehicle Tracking</h3>

            <div className="row">
                <div className="col-lg-4 col-xl-3 mb-3">

                    <div className="card shadow-sm">
                        <div className="card-header fw-bold">Search Stop</div>
                        <div className="card-body">

                            <input
                                className="form-control mb-2"
                                placeholder="Enter stop name"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            <button
                                className="btn btn-primary w-100 mb-3"
                                onClick={handleSearch}
                            >
                                Search
                            </button>

                            {routes.length > 0 && (
                                <div>
                                    <label className="fw-bold">Select Vehicle</label>

                                    <select
                                        className="form-select"
                                        onChange={(e) => {
                                            const selectedRouteId = e.target.value;

                                            if (!selectedRouteId) {
                                                // show ALL vehicles
                                                setSelectedRouteData(routes);
                                                return;
                                            }

                                            // filter vehicles by selected route
                                            const filtered = routes.filter(
                                                (v: any) => v.routeId === selectedRouteId
                                            );

                                            setSelectedRouteData(filtered);
                                        }}
                                    >
                                        <option value="">-- Show All Vehicles --</option>

                                        {routes.map((r) => (
                                            <option key={r.routeId} value={r.routeId}>
                                                {r.name} ({r.vehicleId})
                                            </option>
                                        ))}
                                    </select>

                                </div>
                            )}

                        </div>
                    </div>

                    <div className="card  mt-3 shadow-sm">
                        <div className="card-header bg-danger text-white fw-bold">
                            Alerts
                        </div>
                        <div className="card-body" style={{ maxHeight: "70vh", overflowY: "auto" }}>
                            {alerts.length === 0 && (
                                <p className="text-muted">No alerts currently</p>
                            )}

                            {alerts.map((a: any, i) => (
                                <div key={i} className="alert alert-warning py-2">
                                    <b>{a.vehicleId}</b> – {a.message}
                                    <br />
                                    <small className="text-muted">
                                        {new Date(a.ts).toLocaleTimeString()}
                                    </small>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>

                <div className="col-lg-8 col-xl-9">
                    <div className="card shadow-sm">
                        <div className="card-body p-0">
                            <UserLiveTracking vehiclesData={selectedRouteData} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
