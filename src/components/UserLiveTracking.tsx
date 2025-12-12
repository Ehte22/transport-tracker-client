import { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker } from "react-leaflet";
import * as L from "leaflet";
import { io, Socket } from "socket.io-client";
import axios from "axios";

const SERVER = import.meta.env.VITE_API_URL || "http://localhost:5000";

const vehicleIcon = new L.Icon({
    iconUrl: "https://cdn.jsdelivr.net/gh/pointhi/leaflet-color-markers@master/img/marker-icon-red.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

export default function UserLiveTracking({ vehiclesData }: any) {
    const [vehicles, setVehicles] = useState<any>({});
    const [stops, setStops] = useState<any[]>([]);
    const socketRef = useRef<Socket | null>(null);

    const defaultCenter = { lat: 19.8762, lon: 75.3132 };

    useEffect(() => {
        if (!vehiclesData || vehiclesData.length === 0) {
            setVehicles({});
            setStops([]);
            return;
        }

        // Initialize vehicle objects
        const vObj: any = {};
        vehiclesData.forEach((v: any) => {
            vObj[v.vehicleId] = v;
        });
        setVehicles(vObj);

        // Load stops for selected vehicle
        const loadStops = async () => {
            try {
                const routeId = vehiclesData[0].routeId;
                const res = await axios.get(`${SERVER}/api/v1/route/${routeId}`);
                setStops(res.data.stops || []);
            } catch (err) {
                console.error("Stops load error:", err);
            }
        };
        loadStops();
    }, [vehiclesData]);

    // Real-time updates via Socket.io
    useEffect(() => {
        const socket = io(SERVER);
        socketRef.current = socket;

        socket.on("location:update", (payload: any) => {
            // Only update vehicles currently selected
            if (!vehicles[payload.vehicleId]) return;

            setVehicles((prev: any) => ({
                ...prev,
                [payload.vehicleId]: {
                    ...prev[payload.vehicleId],
                    lat: payload.lat,
                    lon: payload.lon,
                    speed: payload.speed,
                    ts: payload.ts
                }
            }));
        });

        return () => { socket.disconnect(); }
    }, [vehicles]);

    // Calculate ETA for each stop based on vehicle position & speed
    const getStopETA = (vehicle: any, stop: any) => {
        if (!vehicle || !vehicle.lat || !vehicle.lon) return "--";
        const distance = haversineDistance(vehicle.lat, vehicle.lon, stop.lat, stop.lon); // in km
        const speed = vehicle.speed || 30; // km/h fallback
        const etaMinutes = (distance / speed) * 60;
        const etaDate = new Date(Date.now() + etaMinutes * 60 * 1000);
        return etaDate.toLocaleTimeString();
    };

    return (
        <MapContainer
            center={[defaultCenter.lat, defaultCenter.lon]}
            zoom={13}
            style={{ height: "88vh", width: "100%" }}
        >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            {/* Vehicles */}
            {Object.values(vehicles).map((v: any) =>
                v.lat && v.lon ? (
                    <Marker key={v.vehicleId} position={[v.lat, v.lon]} icon={vehicleIcon}>
                        <Popup>
                            <b>{v.vehicleId}</b>
                            <br />
                            Speed: {v.speed || 0} km/h
                            <br />
                            Last update: {v.ts ? new Date(v.ts).toLocaleTimeString() : "--"}
                        </Popup>
                    </Marker>
                ) : null
            )}

            {/* Stops with ETA */}
            {stops.map((s, i) => (
                <CircleMarker key={i} center={[s.lat, s.lon]} radius={6} color="blue">
                    <Popup>
                        <b>{s.name}</b>
                        <br />
                        ETA: {getStopETA(vehicles[vehiclesData[0]?.vehicleId], s)}
                    </Popup>
                </CircleMarker>
            ))}

            {/* Route line */}
            {stops.length > 0 && <Polyline positions={stops.map(s => [s.lat, s.lon])} color="blue" />}
        </MapContainer>
    );
}

// Haversine formula to calculate distance in km
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
    const toRad = (x: number) => (x * Math.PI) / 180;
    const R = 6371; // km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}
