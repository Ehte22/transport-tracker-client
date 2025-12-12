import React, { useState, useEffect } from "react";
import axios from "axios";

interface Stop {
    name: string;
    lat: number;
    lon: number;
    sequence: number;
}

interface Route {
    _id?: string;
    name: string;
    description?: string;
    stops: Stop[];
}

const RoutesPage: React.FC = () => {
    const [routes, setRoutes] = useState<Route[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState<Route>({ name: "", description: "", stops: [] });
    const [editId, setEditId] = useState<string | null>(null); // Track editing route

    // Fetch all routes
    const getRoutes = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/v1/route/all`);
            setRoutes(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        getRoutes();
    }, []);

    // Handle route input
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
    };

    // Handle stops input
    const handleStopChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const updatedStops = [...form.stops];
        updatedStops[index] = {
            ...updatedStops[index],
            [name]: name === "lat" || name === "lon" || name === "sequence" ? parseFloat(value) : value,
        };
        setForm({ ...form, stops: updatedStops });
    };

    // Add new stop
    const addStop = () => {
        setForm({ ...form, stops: [...form.stops, { name: "", lat: 0, lon: 0, sequence: form.stops.length + 1 }] });
    };

    // Remove stop
    const removeStop = (index: number) => {
        const updatedStops = form.stops.filter((_, i) => i !== index);
        setForm({ ...form, stops: updatedStops });
    };

    // Save route (create or update)
    const saveRoute = async () => {
        try {
            const token = localStorage.getItem("token");
            if (editId) {
                // Update
                await axios.put(`${import.meta.env.VITE_API_URL}/api/v1/route/${editId}`, form, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                alert("Route updated successfully!");
            } else {
                // Create
                await axios.post(`${import.meta.env.VITE_API_URL}/api/v1/route/create`, form, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                alert("Route added successfully!");
            }
            setForm({ name: "", description: "", stops: [] });
            setEditId(null);
            setShowModal(false);
            getRoutes();
        } catch (err) {
            console.error(err);
            alert("Error saving route");
        }
    };

    // Edit route
    const editRoute = (r: Route) => {
        setForm(r);
        setEditId(r._id || null);
        setShowModal(true);
    };

    // Delete route
    const deleteRoute = async (id?: string) => {
        if (!id) return;
        if (!window.confirm("Are you sure you want to delete this route?")) return;

        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${import.meta.env.VITE_API_URL}/api/v1/route/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            alert("Route deleted successfully!");
            setForm({ name: "", description: "", stops: [] });
            getRoutes();
        } catch (err) {
            console.error(err);
            alert("Error deleting route");
        }
    };

    const handleClose = () => {
        setShowModal(false)
        setForm({ name: "", description: "", stops: [] });
    }

    return (
        <div>
            <h2 className="fw-bold mb-4">Manage Routes</h2>

            <div className="text-end">
                <button className="btn btn-primary mb-3" onClick={() => setShowModal(true)}>
                    <i className="fa-solid fa-plus"></i> Add Route
                </button>
            </div>

            {/* Modal */}
            {showModal && (
                <>
                    <div className="modal fade show d-block" tabIndex={-1}>
                        <div className="modal-dialog modal-lg modal-dialog-centered">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">{editId ? "Edit Route" : "Add Route"}</h5>
                                    <button type="button" className="btn-close" onClick={handleClose}></button>
                                </div>

                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Route Name</label>
                                        <input type="text" className="form-control" name="name" value={form.name} onChange={handleChange} />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Description</label>
                                        <textarea className="form-control" name="description" value={form.description} onChange={handleChange} />
                                    </div>

                                    <div className="mb-3">
                                        <h6>Stops</h6>
                                        {form.stops.map((stop, index) => (
                                            <div key={index} className="border p-2 mb-2 position-relative">
                                                <div className="row g-2">
                                                    <div className="col-md-3">
                                                        <input type="text" className="form-control" placeholder="Stop Name" name="name" value={stop.name} onChange={(e) => handleStopChange(index, e)} />
                                                    </div>
                                                    <div className="col-md-3">
                                                        <input type="number" className="form-control" placeholder="Latitude" name="lat" value={stop.lat} onChange={(e) => handleStopChange(index, e)} />
                                                    </div>
                                                    <div className="col-md-3">
                                                        <input type="number" className="form-control" placeholder="Longitude" name="lon" value={stop.lon} onChange={(e) => handleStopChange(index, e)} />
                                                    </div>
                                                    <div className="col-md-2">
                                                        <input type="number" className="form-control" placeholder="Sequence" name="sequence" value={stop.sequence} onChange={(e) => handleStopChange(index, e)} />
                                                    </div>
                                                    <div className="col-md-1 d-flex align-items-center">
                                                        <button className="btn btn-danger btn-sm" onClick={() => removeStop(index)}>
                                                            &times;
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button className="btn btn-secondary btn-sm" onClick={addStop}>
                                            + Add Stop
                                        </button>
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button className="btn btn-secondary" onClick={handleClose}>Close</button>
                                    <button className="btn btn-primary" onClick={saveRoute}>{editId ? "Update Route" : "Save Route"}</button>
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
                    <h5 className="card-title mb-3">Route List</h5>
                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Description</th>
                                <th>Stops</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {routes.map((r) => (
                                <tr key={r._id}>
                                    <td>{r.name}</td>
                                    <td>{r.description || "-"}</td>
                                    <td>
                                        {r.stops.map((s, i) => (
                                            <div key={i}>{s.sequence}. {s.name} ({s.lat}, {s.lon})</div>
                                        ))}
                                    </td>
                                    <td>
                                        <button className="btn btn-sm btn-info me-2" onClick={() => editRoute(r)}>Edit</button>
                                        <button className="btn btn-sm btn-danger" onClick={() => deleteRoute(r._id)}>Delete</button>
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

export default RoutesPage;
