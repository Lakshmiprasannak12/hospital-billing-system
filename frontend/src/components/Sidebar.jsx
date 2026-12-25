import { NavLink } from "react-router-dom";
import {
    FaHospital,
    FaTachometerAlt,
    FaUsers,
    FaUserMd,
    FaCalendarAlt,
    FaHeartbeat,
    FaPills,
    FaFileInvoice,
    FaWallet,
    FaChartBar
} from "react-icons/fa";
function Sidebar() {
    const menuItems = [
        {
            name: "Dashboard",
            path: "/",
            icon: <FaTachometerAlt />
        },
        {
            name: "Patients",
            path: "/patients",
            icon: <FaUsers />
        },
        {
            name: "Doctors",
            path: "/doctors",
            icon: <FaUserMd />
        },
        {
            name: "Appointments",
            path: "/appointments",
            icon: <FaCalendarAlt />
        },
        {
            name: "Treatments",
            path: "/treatments",
            icon: <FaHeartbeat />
        },
        {
            name: "Pharmacy",
            path: "/pharmacy",
            icon: <FaPills />
        },
        {
            name: "Billing & Invoice",
            path: "/billing",
            icon: <FaFileInvoice />
        },
        {
            name: "Payments",
            path: "/payments",
            icon: <FaWallet />
        },
        {
            name: "Reports",
            path: "/reports",
            icon: <FaChartBar />
        }
    ];
    return (
        <div className="sidebar p-3">
            <div className="d-flex align-items-center gap-3 mb-4">
                <FaHospital size={32} />
                <div>
                    <h5 className="mb-0">Hospital</h5>
                    <small>Billing System</small>
                </div>
            </div>
            <hr />
            <div className="nav flex-column gap-2">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === "/"}
                        className="sidebar-link"
                    >
                        {item.icon}
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </div>
        </div>
    );
}
export default Sidebar;