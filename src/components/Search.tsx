import { useState } from "react";
import axios from "axios";

interface Props {
    onSelectVehicle: (vehicle: any) => void;
}

const Search = ({ onSelectVehicle }: Props) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [vehicles, setVehicles] = useState<any[]>([]);

    const handleSearch = async () => {
        if (!searchTerm.trim()) return;

        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/vehicles/search?query=${searchTerm}`
            );

            setVehicles(res.data?.data || []);
        } catch (err) {
            console.error("Search error", err);
        }
    };

    return (
        <div className="card p-3">
            <h5>Search Vehicle</h5>

            <div className="input-group mb-3">
                <input
                    type="text"
                    className="form-control"
                    placeholder="Enter bus name or number"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button className="btn btn-primary" onClick={handleSearch}>
                    Search
                </button>
            </div>

            {/* Show search results */}
            {vehicles.length > 0 && (
                <ul className="list-group">
                    {vehicles.map((v, i) => (
                        <li
                            key={i}
                            className="list-group-item d-flex justify-content-between align-items-center"
                        >
                            <div>
                                <b>{v.name}</b> <br />
                                <small>Vehicle ID: {v.vehicleId}</small>
                            </div>

                            <button
                                className="btn btn-sm btn-success"
                                onClick={() => onSelectVehicle(v)}
                            >
                                Select
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default Search;
