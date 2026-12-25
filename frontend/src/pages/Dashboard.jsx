import { useState, useEffect } from "react";
import api from "../services/api";
import StatCard from "../components/StatCard";
import {
    FaUsers,
    FaUserMd,
    FaCalendarAlt,
    FaHeartbeat,
    FaPills,
    FaFileInvoice,
    FaCheckCircle,
    FaClock,
    FaRupeeSign,
    FaWallet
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

function Dashboard() {

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Get Dashboard Data

    const fetchDashboard = async () => {
        try {
            const response = await api.get(
                "/reports/dashboard"
            );

            setData(response.data);

        } catch (error) {
            console.log(error);
            setError("Failed to load dashboard data");

        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchDashboard();
    }, []);
    if (loading) {
        return (
            <div className="text-center mt-5">
                <div className="spinner-border text-primary">
                </div>

                <p className="mt-2">Loading Dashboard...</p>
            </div>
        );
    }
    if (error) {
        return (
            <div className="alert alert-danger">
                {error}
            </div>
        );
    }
    const formatCurrency = (amount) => {
        return "₹" + Number(amount).toLocaleString("en-IN");
    };
    const cards = [
        {
            title: "Total Patients",
            value: data.totalPatients,
            icon: <FaUsers />,
            color: "primary"
        },
        {
            title: "Total Doctors",
            value: data.totalDoctors,
            icon: <FaUserMd />,
            color: "success"
        },
        {
            title: "Appointments",
            value: data.totalAppointments,
            icon: <FaCalendarAlt />,
            color: "info"
        },
        {
            title: "Total Treatments",
            value: data.totalTreatments,
            icon: <FaHeartbeat />,
            color: "danger"
        },
        {
            title: "Total Medicines",
            value: data.totalMedicines,
            icon: <FaPills />,
            color: "success"
        },
        {
            title: "Total Bills",
            value: data.totalBills,
            icon: <FaFileInvoice />,
            color: "primary"
        },
        {
            title: "Paid Bills",
            value: data.paidBills,
            icon: <FaCheckCircle />,
            color: "success"
        },
        {
            title: "Partial Bills",
            value: data.partialBills,
            icon: <FaClock />,
            color: "warning"
        }
    ];
    const revenueCards = [
        {
            title: "Total Bill Amount",
            value: formatCurrency(data.totalBillAmount),
            icon: <FaRupeeSign />,
            color: "primary"
        },
        {
            title: "Total Revenue",
            value: formatCurrency(data.totalRevenue),
            icon: <FaWallet />,
            color: "success"
        },
        {
            title: "Pending Amount",
            value: formatCurrency(data.pendingAmount),
            icon: <FaClock />,
            color: "warning"
        }
    ];
    const revenueData = [
        {
            name: "Total Bills",
            amount: data.totalBillAmount,
            color: "#0d6efd"
        },
        {
            name: "Revenue",
            amount: data.totalRevenue,
            color: "#198754"
        },
        {
            name: "Pending",
            amount: data.pendingAmount,
            color: "#ffc107"
        }
    ];
    const paymentData = [
        {
            name: "Received",
            value: data.totalRevenue,
            color: "#198754"
        },
        {
            name: "Pending",
            value: data.pendingAmount,
            color: "#ffc107"
        }
    ];
    return (
        <div>
            <h2 className="page-title">
                Dashboard
            </h2>
            <p className="text-secondary mb-4">
                Overview of hospital activities and revenue
            </p>
            <div className="row g-3 mb-4">
                {cards.map((card) => (
                    <div
                        className="col-12 col-sm-6 col-xl-3"
                        key={card.title}
                    >
                        <StatCard
                            title={card.title}
                            value={card.value}
                            icon={card.icon}
                            color={card.color}
                        />
                    </div>
                ))}
            </div>
            <div className="row g-3 mb-4">
                {revenueCards.map((card) => (
                    <div
                        className="col-12 col-md-4"
                        key={card.title}
                    >
                        <StatCard
                            title={card.title}
                            value={card.value}
                            icon={card.icon}
                            color={card.color}
                        />
                    </div>
                ))}
            </div>
            <div className="row g-3">
                <div className="col-12 col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <h5 className="mb-4">
                                Revenue Overview
                            </h5>
                            <ResponsiveContainer
                                width="100%"
                                height={280}
                            >
                                <BarChart data={revenueData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                    />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip
                                        formatter={formatCurrency}
                                    />
                                    <Bar
                                        dataKey="amount"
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
                <div className="col-12 col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <h5 className="mb-4">
                                Payment Overview
                            </h5>
                            {data.totalBillAmount === 0 ? (
                                <p className="text-center text-secondary">
                                    No billing data available
                                </p>

                            ) : (

                                <ResponsiveContainer
                                    width="100%"
                                    height={280}
                                >

                                    <PieChart>

                                        <Pie
                                            data={paymentData}
                                            dataKey="value"
                                            nameKey="name"
                                            innerRadius={60}
                                            outerRadius={95}
                                        >
                                            {paymentData.map((item) => (
                                                <Cell
                                                    key={item.name}
                                                    fill={item.color}
                                                />
                                            ))}
                                        </Pie>

                                        <Tooltip
                                            formatter={formatCurrency}
                                        />

                                        <Legend />

                                    </PieChart>

                                </ResponsiveContainer>

                            )}

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}
export default Dashboard;