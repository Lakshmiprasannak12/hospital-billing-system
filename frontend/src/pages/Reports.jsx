import { useState, useEffect } from "react";
import api from "../services/api";
import StatCard from "../components/StatCard";

import {
    FaRupeeSign,
    FaWallet,
    FaClock,
    FaSyncAlt,
    FaExclamationTriangle,
    FaCalendarTimes
} from "react-icons/fa";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

function Reports() {

    const [dashboard, setDashboard] = useState({});
    const [appointments, setAppointments] = useState({});
    const [pharmacy, setPharmacy] = useState({});
    const [payments, setPayments] = useState({});

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Get All Reports

    const fetchReports = async () => {

        setLoading(true);
        setError("");

        try {

            const [
                dashboardRes,
                appointmentRes,
                pharmacyRes,
                paymentRes
            ] = await Promise.all([

                api.get("/reports/dashboard"),
                api.get("/reports/appointments"),
                api.get("/reports/pharmacy"),
                api.get("/reports/payments")

            ]);

            setDashboard(dashboardRes.data);
            setAppointments(appointmentRes.data);
            setPharmacy(pharmacyRes.data);
            setPayments(paymentRes.data);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to load reports"
            );

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    // Format Currency

    const formatCurrency = (value) => {

        return Number(value || 0).toLocaleString(
            "en-IN",
            {
                style: "currency",
                currency: "INR"
            }
        );
    };

    // Revenue Chart Data

    const revenueData = [

        {
            name: "Total Billed",
            amount: dashboard.totalBillAmount || 0,
            color: "#0d6efd"
        },

        {
            name: "Revenue",
            amount: dashboard.totalRevenue || 0,
            color: "#198754"
        },

        {
            name: "Pending",
            amount: dashboard.pendingAmount || 0,
            color: "#dc3545"
        }

    ];

    // Bill Status Chart Data

    const billData = [

        {
            name: "Paid",
            value: dashboard.paidBills || 0,
            color: "#198754"
        },

        {
            name: "Partial",
            value: dashboard.partialBills || 0,
            color: "#ffc107"
        },

        {
            name: "Unpaid",
            value: dashboard.unpaidBills || 0,
            color: "#dc3545"
        }

    ];

    // Appointment Chart Data

    const appointmentData = [

        {
            name: "Pending",
            value: appointments.pending || 0,
            color: "#ffc107"
        },

        {
            name: "Completed",
            value: appointments.completed || 0,
            color: "#198754"
        },

        {
            name: "Cancelled",
            value: appointments.cancelled || 0,
            color: "#dc3545"
        }

    ];

    // Payment Method Chart Data

    const paymentData = [

        {
            name: "Cash",
            amount: payments.cash || 0,
            color: "#0d6efd"
        },

        {
            name: "Card",
            amount: payments.card || 0,
            color: "#6f42c1"
        },

        {
            name: "UPI",
            amount: payments.upi || 0,
            color: "#198754"
        }

    ];

    // Pharmacy Reports

    const lowStockMedicines = pharmacy.lowStock || [];

    const expiredMedicines =
        pharmacy.expiredMedicines || [];

    // Loading

    if (loading) {

        return (

            <div className="text-center py-5">

                <div className="spinner-border text-primary">
                </div>

                <p className="mt-3">
                    Loading reports...
                </p>

            </div>

        );
    }

    // Error

    if (error) {

        return (

            <div>

                <div className="alert alert-danger">
                    {error}
                </div>

                <button
                    className="btn btn-primary"
                    onClick={fetchReports}
                >
                    Try Again
                </button>

            </div>

        );
    }

    return (
        <div>

            {/* Page Heading */}

            <div className="d-flex justify-content-between align-items-center flex-wrap mb-4">

                <div>

                    <h2 className="page-title">
                        Reports & Analytics
                    </h2>

                    <p className="text-secondary mb-0">
                        Monitor hospital performance and financial reports
                    </p>

                </div>

                <button
                    className="btn btn-primary mt-2"
                    onClick={fetchReports}
                >

                    <FaSyncAlt className="me-2" />

                    Refresh Reports

                </button>

            </div>

            {/* Revenue Summary Cards */}

            <div className="row g-3 mb-4">

                <div className="col-md-4">

                    <StatCard
                        title="Total Billed Amount"
                        value={formatCurrency(
                            dashboard.totalBillAmount
                        )}
                        icon={<FaRupeeSign />}
                        color="primary"
                    />

                </div>

                <div className="col-md-4">

                    <StatCard
                        title="Total Revenue"
                        value={formatCurrency(
                            dashboard.totalRevenue
                        )}
                        icon={<FaWallet />}
                        color="success"
                    />

                </div>

                <div className="col-md-4">

                    <StatCard
                        title="Pending Amount"
                        value={formatCurrency(
                            dashboard.pendingAmount
                        )}
                        icon={<FaClock />}
                        color="danger"
                    />

                </div>

            </div>

            {/* Bill Status Summary */}

            <div className="row g-3 mb-4">

                {billData.map((item) => (

                    <div
                        className="col-md-4"
                        key={item.name}
                    >

                        <div className="card border-0 shadow-sm">

                            <div className="card-body">

                                <p className="text-secondary mb-2">
                                    {item.name} Bills
                                </p>

                                <h3 style={{ color: item.color }}>
                                    {item.value}
                                </h3>

                            </div>

                        </div>

                    </div>

                ))}

            </div>

            {/* Revenue and Bill Charts */}

            <div className="row g-4 mb-4">

                {/* Revenue Bar Chart */}

                <div className="col-lg-6">

                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <h5 className="mb-4">
                                Revenue Overview
                            </h5>

                            <ResponsiveContainer
                                width="100%"
                                height={300}
                            >

                                <BarChart data={revenueData}>

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                    />

                                    <XAxis dataKey="name" />

                                    <YAxis />

                                    <Tooltip
                                        formatter={(value) =>
                                            formatCurrency(value)
                                        }
                                    />

                                    <Bar
                                        dataKey="amount"
                                        name="Amount"
                                        radius={[5, 5, 0, 0]}
                                    >

                                        {revenueData.map((item) => (

                                            <Cell
                                                key={item.name}
                                                fill={item.color}
                                            />

                                        ))}

                                    </Bar>

                                </BarChart>

                            </ResponsiveContainer>

                        </div>

                    </div>

                </div>

                {/* Bill Status Pie Chart */}

                <div className="col-lg-6">

                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <h5 className="mb-4">
                                Bill Payment Status
                            </h5>

                            {billData.some(
                                (item) => item.value > 0
                            ) ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height={300}
                                >

                                    <PieChart>

                                        <Pie
                                            data={billData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={55}
                                            outerRadius={100}
                                            label
                                        >

                                            {billData.map((item) => (

                                                <Cell
                                                    key={item.name}
                                                    fill={item.color}
                                                />

                                            ))}

                                        </Pie>

                                        <Tooltip />

                                        <Legend />

                                    </PieChart>

                                </ResponsiveContainer>

                            ) : (

                                <p className="text-center text-secondary py-5">
                                    No billing data available
                                </p>

                            )}

                        </div>

                    </div>

                </div>

            </div>

            {/* Appointment and Payment Charts */}

            <div className="row g-4 mb-4">

                {/* Appointment Status */}

                <div className="col-lg-6">

                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <h5 className="mb-4">
                                Appointment Status Report
                            </h5>

                            <ResponsiveContainer
                                width="100%"
                                height={300}
                            >

                                <BarChart data={appointmentData}>

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                    />

                                    <XAxis dataKey="name" />

                                    <YAxis allowDecimals={false} />

                                    <Tooltip />

                                    <Bar
                                        dataKey="value"
                                        name="Appointments"
                                        radius={[5, 5, 0, 0]}
                                    >

                                        {appointmentData.map(
                                            (item) => (

                                                <Cell
                                                    key={item.name}
                                                    fill={item.color}
                                                />

                                            )
                                        )}

                                    </Bar>

                                </BarChart>

                            </ResponsiveContainer>

                        </div>

                    </div>

                </div>

                {/* Payment Method Report */}

                <div className="col-lg-6">

                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <h5 className="mb-4">
                                Payment Method Report
                            </h5>

                            {paymentData.some(
                                (item) => item.amount > 0
                            ) ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height={300}
                                >

                                    <PieChart>

                                        <Pie
                                            data={paymentData}
                                            dataKey="amount"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={100}
                                            label
                                        >

                                            {paymentData.map(
                                                (item) => (

                                                    <Cell
                                                        key={item.name}
                                                        fill={item.color}
                                                    />

                                                )
                                            )}

                                        </Pie>

                                        <Tooltip
                                            formatter={(value) =>
                                                formatCurrency(value)
                                            }
                                        />

                                        <Legend />

                                    </PieChart>

                                </ResponsiveContainer>

                            ) : (

                                <p className="text-center text-secondary py-5">
                                    No payment data available
                                </p>

                            )}

                        </div>

                    </div>

                </div>

            </div>

            {/* Payment Method Summary Table */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body">

                    <h5 className="mb-3">
                        Payment Method Summary
                    </h5>

                    <div className="table-responsive">

                        <table className="table table-bordered align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>Payment Method</th>
                                    <th>Total Received</th>
                                </tr>

                            </thead>

                            <tbody>

                                {paymentData.map((item) => (

                                    <tr key={item.name}>

                                        <td>{item.name}</td>

                                        <td>
                                            {formatCurrency(item.amount)}
                                        </td>

                                    </tr>

                                ))}

                                <tr className="table-light fw-bold">

                                    <td>Total Revenue</td>

                                    <td className="text-success">

                                        {formatCurrency(
                                            payments.totalRevenue
                                        )}

                                    </td>

                                </tr>

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

            {/* Pharmacy Report Cards */}

            <div className="row g-3 mb-4">

                <div className="col-md-6">

                    <StatCard
                        title="Low Stock Medicines"
                        value={pharmacy.lowStockCount || 0}
                        icon={<FaExclamationTriangle />}
                        color="warning"
                    />

                </div>

                <div className="col-md-6">

                    <StatCard
                        title="Expired Medicines"
                        value={pharmacy.expiredCount || 0}
                        icon={<FaCalendarTimes />}
                        color="danger"
                    />

                </div>

            </div>

            {/* Low Stock Medicines Table */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body">

                    <h5 className="text-warning mb-3">

                        <FaExclamationTriangle className="me-2" />

                        Low Stock Medicine Report

                    </h5>

                    <div className="table-responsive">

                        <table className="table table-bordered table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>S.No</th>
                                    <th>Medicine Name</th>
                                    <th>Category</th>
                                    <th>Available Stock</th>
                                    <th>Status</th>
                                </tr>

                            </thead>

                            <tbody>

                                {lowStockMedicines.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="5"
                                            className="text-center text-secondary"
                                        >
                                            No low stock medicines
                                        </td>

                                    </tr>

                                ) : (

                                    lowStockMedicines.map(
                                        (medicine, index) => (

                                            <tr key={medicine._id}>

                                                <td>{index + 1}</td>

                                                <td>{medicine.name}</td>

                                                <td>{medicine.category}</td>

                                                <td>{medicine.stock}</td>

                                                <td>

                                                    <span
                                                        className={`badge ${
                                                            medicine.stock === 0
                                                                ? "bg-danger"
                                                                : "bg-warning text-dark"
                                                        }`}
                                                    >

                                                        {medicine.stock === 0
                                                            ? "Out of Stock"
                                                            : "Low Stock"}

                                                    </span>

                                                </td>

                                            </tr>

                                        )
                                    )

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

            {/* Expired Medicines Table */}

            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <h5 className="text-danger mb-3">

                        <FaCalendarTimes className="me-2" />

                        Expired Medicine Report

                    </h5>

                    <div className="table-responsive">

                        <table className="table table-bordered table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>S.No</th>
                                    <th>Medicine Name</th>
                                    <th>Category</th>
                                    <th>Stock</th>
                                    <th>Expiry Date</th>
                                    <th>Status</th>
                                </tr>

                            </thead>

                            <tbody>

                                {expiredMedicines.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="6"
                                            className="text-center text-secondary"
                                        >
                                            No expired medicines
                                        </td>

                                    </tr>

                                ) : (

                                    expiredMedicines.map(
                                        (medicine, index) => (

                                            <tr key={medicine._id}>

                                                <td>{index + 1}</td>

                                                <td>{medicine.name}</td>

                                                <td>{medicine.category}</td>

                                                <td>{medicine.stock}</td>

                                                <td>

                                                    {new Date(
                                                        medicine.expiryDate
                                                    ).toLocaleDateString(
                                                        "en-IN",
                                                        { timeZone: "UTC" }
                                                    )}

                                                </td>

                                                <td>

                                                    <span className="badge bg-danger">
                                                        Expired
                                                    </span>

                                                </td>

                                            </tr>

                                        )
                                    )

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Reports;