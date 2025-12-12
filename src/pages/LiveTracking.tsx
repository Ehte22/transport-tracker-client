import { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import * as L from "leaflet";
import { io, Socket } from "socket.io-client";
import axios from "axios";

const SERVER = import.meta.env.VITE_API_URL || "http://localhost:5000";

// icon
const markerIcon = new L.Icon({
    iconUrl:
        "https://cdn.jsdelivr.net/gh/pointhi/leaflet-color-markers@master/img/marker-icon-red.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

type VehicleState = {
    vehicleId: string;
    lat: number;
    lon: number;
    speed?: number;
    heading?: number;
    ts?: string;
};

export default function LiveTracking() {
    const [vehicles, setVehicles] = useState<Record<string, VehicleState>>({});
    console.log(vehicles);

    const [history, setHistory] = useState<Record<string, any[]>>({});
    const socketRef = useRef<Socket | null>(null);

    // fetch history
    const fetchHistory = async (vehicleId: string) => {
        try {
            const r = await axios.get(
                `${SERVER}/api/v1/location/history/${vehicleId}?limit=50`
            );

            setHistory((prev) => ({
                ...prev,
                [vehicleId]: r.data
            }));
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        // Initial last known location fetch
        axios
            .get(`${SERVER}/api/v1/location/latest`)
            .then((r) => {
                const latest: Record<string, VehicleState> = {};
                r.data.forEach((l: any) => {
                    latest[l.vehicleId] = {
                        vehicleId: l.vehicleId,
                        lat: l.lat,
                        lon: l.lon,
                        speed: l.speed,
                        heading: l.heading,
                        ts: l.ts
                    };
                });
                setVehicles(latest);

                // load history for each vehicle
                Object.keys(latest).forEach((vid) => fetchHistory(vid));
            })
            .catch(() => { });
    }, []);

    // SOCKET SETUP
    useEffect(() => {
        const socket = io(SERVER);
        socketRef.current = socket;

        socket.on("connect", () => console.log("Socket connected"));

        let lastUpdateTs: number = Date.now();

        socket.on("location:update", () => {
            const now = Date.now();

            // Simulator was restarted (gap > 3 seconds)
            if (now - lastUpdateTs > 3000) {
                console.log("Detected simulator restart — clearing history");
                setVehicles({});
                setHistory({});
            }

            lastUpdateTs = now;
        });


        // 🔥 real-time update from backend
        socket.on("location:update", (payload: any) => {
            setVehicles((prev) => ({
                ...prev,
                [payload.vehicleId]: payload
            }));

            // update history (add last 50 points)
            setHistory((prev) => {
                const arr = prev[payload.vehicleId] || [];
                const updated = [payload, ...arr].slice(0, 50);
                return { ...prev, [payload.vehicleId]: updated };
            });
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    const center = { lat: 19.8762, lon: 75.3132 };

    return (
        <MapContainer
            center={[center.lat, center.lon]}
            zoom={13}
            style={{ height: "88vh", width: "100%" }}
        >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            {/* REALTIME MOVING MARKERS */}
            {Object.values(vehicles).map((v) =>
                v.lat && v.lon ? (
                    <Marker
                        key={v.vehicleId}
                        position={[v.lat, v.lon]}
                        icon={markerIcon}
                    >
                        <Popup>
                            <div style={{ minWidth: 150 }}>
                                <b>{v.vehicleId}</b>
                                <br />
                                Speed: {v.speed?.toFixed(1) || 0} km/h
                                <br />
                                Time: {v.ts ? new Date(v.ts).toLocaleTimeString() : "--"}
                            </div>
                        </Popup>
                    </Marker>
                ) : null
            )}

            {/* HISTORY TRAILS */}
            {Object.keys(history).map((vid) =>
                history[vid]?.length ? (
                    <Polyline
                        key={vid}
                        positions={history[vid].map((h) => [h.lat, h.lon])}
                        color="blue"
                    />
                ) : null
            )}
        </MapContainer>
    );
}
