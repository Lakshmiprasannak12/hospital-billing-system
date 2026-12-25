import { useNavigate } from "react-router-dom";

import {
    FaUserCircle,
    FaSignOutAlt
} from "react-icons/fa";

function Navbar() {

    const navigate = useNavigate();

    let user = null;

    try {

        user = JSON.parse(
            localStorage.getItem("user")
        );

    } catch (error) {

        user = null;

    }

    // Logout Function

    const handleLogout = () => {

        const confirmLogout = window.confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmLogout) return;

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", { replace: true });

    };

    return (

        <div className="top-navbar bg-white shadow-sm d-flex justify-content-between align-items-center flex-wrap gap-2 px-4 py-3">

            <h5 className="mb-0 fw-bold">

                Hospital Management System

            </h5>

            <div className="d-flex align-items-center gap-3">

                <FaUserCircle
                    size={30}
                    className="text-primary"
                />

                <div>

                    <div className="fw-bold">

                        {user?.name || "Admin"}

                    </div>

                    <small className="text-secondary">

                        {user?.role || "Admin"}

                    </small>

                </div>

                <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={handleLogout}
                >

                    <FaSignOutAlt className="me-2" />

                    Logout

                </button>

            </div>

        </div>

    );

}

export default Navbar;