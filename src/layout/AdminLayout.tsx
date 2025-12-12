import { Outlet, Link, useNavigate } from "react-router-dom";
import "./admin.css";

const AdminLayout = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/");
    };
    return (
        <div >
            {/* HEADER */}
            <nav className="navbar navbar-dark bg-dark px-3">
                <a className="navbar-brand text-white" href="#">
                    <i className="fa-solid fa-bus"></i> Transport Admin
                </a>

                <button
                    className="btn btn-outline-light d-md-none"
                    data-bs-toggle="collapse"
                    data-bs-target="#sidebar"
                >
                    <i className="fa-solid fa-bars"></i>
                </button>
            </nav>

            <div className="container-fluid">
                <div className="row">

                    {/* SIDEBAR */}
                    <nav
                        id="sidebar"
                        className="col-md-3 col-lg-2 d-md-block bg-dark collapse sidebar"
                    >
                        <div className="pt-4">
                            <ul className="nav flex-column">

                                <li className="nav-item">
                                    <Link className="nav-link text-white" to="/admin">
                                        <i className="fa-solid fa-gauge"></i> Dashboard
                                    </Link>
                                </li>

                                <li className="nav-item">
                                    <Link className="nav-link text-white" to="/admin/vehicles">
                                        <i className="fa-solid fa-bus"></i> Manage Vehicles
                                    </Link>
                                </li>

                                <li className="nav-item">
                                    <Link className="nav-link text-white" to="/admin/routes">
                                        <i className="fa-solid fa-route"></i> Manage Routes
                                    </Link>
                                </li>

                                <li className="nav-item">
                                    <Link className="nav-link text-white" to="/admin/device">
                                        <i className="fa-solid fa-map-location-dot"></i> Manage Devices
                                    </Link>
                                </li>

                                <li className="nav-item">
                                    <Link className="nav-link text-white" to="/admin/alerts">
                                        <i className="fa-solid fa-triangle-exclamation"></i> Alerts
                                    </Link>
                                </li>

                                <li className="nav-item">
                                    <Link className="nav-link text-white" to="/admin/assign-device">
                                        <i className="fa-solid fa-triangle-exclamation"></i> Assign Device
                                    </Link>
                                </li>

                                <li className="nav-item">
                                    <Link className="nav-link text-white" to="/admin/live">
                                        <i className="fa-solid fa-map-location-dot"></i> Live Tracking
                                    </Link>
                                </li>

                                <li className="nav-item mt-4">
                                    <button
                                        className="nav-link text-danger bg-transparent border-0 w-100 text-start"
                                        onClick={handleLogout}
                                    >
                                        <i className="fa-solid fa-right-from-bracket"></i> Logout
                                    </button>
                                </li>

                            </ul>
                        </div>
                    </nav>

                    {/* MAIN CONTENT */}
                    <main className="col-md-9 ms-sm-auto col-lg-10 px-md-4 py-4">
                        <Outlet />
                    </main>

                </div>
            </div>
        </div>
    );
};

export default AdminLayout;
