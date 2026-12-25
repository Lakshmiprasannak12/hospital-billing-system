import { useState, useEffect } from "react";
import api from "../services/api";
import StatCard from "../components/StatCard";

import {
    FaWallet,
    FaRupeeSign,
    FaCheckCircle,
    FaClock,
    FaSearch
} from "react-icons/fa";

function Payments() {

    const [bills, setBills] = useState([]);
    const [payments, setPayments] = useState([]);

    const [billId, setBillId] = useState("");
    const [billDetails, setBillDetails] = useState(null);

    const [amount, setAmount] = useState("");
    const [paymentMethod, setPaymentMethod] =
        useState("Cash");

    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] =
        useState(false);

    const [saving, setSaving] = useState(false);

    // Get Bills and Payments

    const fetchData = async () => {

        try {

            const [billRes, paymentRes] =
                await Promise.all([
                    api.get("/bills"),
                    api.get("/payments")
                ]);

            setBills(billRes.data);
            setPayments(paymentRes.data);

        } catch (error) {

            setError("Failed to load payment data");

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Get Unpaid and Partial Bills

    const availableBills = bills.filter(
        (bill) =>
            bill.paymentStatus === "Unpaid" ||
            bill.paymentStatus === "Partial"
    );

    // Get Selected Bill

    const selectedBill = bills.find(
        (bill) => bill._id === billId
    );

    // Get Payment Details of Selected Bill

    useEffect(() => {

        let active = true;

        setBillDetails(null);

        if (!billId) {
            setDetailsLoading(false);
            return;
        }

        const fetchBillDetails = async () => {

            setDetailsLoading(true);

            try {

                const response = await api.get(
                    `/payments/bill/${billId}`
                );

                if (active) {
                    setBillDetails(response.data);
                }

            } catch (error) {

                if (active) {
                    setError(
                        error.response?.data?.message ||
                        "Failed to load bill details"
                    );
                }

            } finally {

                if (active) {
                    setDetailsLoading(false);
                }
            }
        };

        fetchBillDetails();

        return () => {
            active = false;
        };

    }, [billId]);

    // Handle Bill Selection

    const handleBillChange = (e) => {

        setBillId(e.target.value);
        setBillDetails(null);
        setAmount("");
        setMessage("");
        setError("");
    };

    // Calculate Bill Amounts

    const totalAmount = Number(
        billDetails?.totalAmount || 0
    );

    const totalPaid = Number(
        billDetails?.totalPaid || 0
    );

    const remainingBalance = Number(
        billDetails?.remainingBalance || 0
    );

    // Record Payment

    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage("");
        setError("");

        if (!billId || !billDetails) {

            setError("Please select a valid invoice");
            return;
        }

        const paymentAmount = Number(amount);

        if (
            !Number.isFinite(paymentAmount) ||
            paymentAmount <= 0
        ) {

            setError(
                "Payment amount must be greater than zero"
            );

            return;
        }

        if (
            Math.abs(
                paymentAmount * 100 -
                Math.round(paymentAmount * 100)
            ) > 0.000001
        ) {

            setError("Enter a maximum of two decimal places");
            return;
        }

        if (remainingBalance <= 0) {

            setError("This bill is already fully paid");
            return;
        }

        if (paymentAmount > remainingBalance) {

            setError(
                `Payment cannot exceed ₹${remainingBalance}`
            );

            return;
        }

        const paymentData = {
            bill: billId,
            amount: paymentAmount,
            paymentMethod: paymentMethod
        };

        setSaving(true);

        try {

            const response = await api.post(
                "/payments",
                paymentData
            );

            setMessage(
                `Payment recorded successfully. Status: ${
                    response.data.paymentStatus || "Updated"
                }`
            );

            setAmount("");
            setBillId("");
            setBillDetails(null);
            setPaymentMethod("Cash");

            await fetchData();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to record payment"
            );

        } finally {

            setSaving(false);
        }
    };

    // Pay Full Remaining Balance

    const handleFullPayment = () => {

        setAmount(remainingBalance.toFixed(2));
    };

    // Search Payments

    const filteredPayments = payments.filter(
        (payment) =>

            (payment.bill?.invoiceNumber || "")
                .toLowerCase()
                .includes(search.toLowerCase()) ||

            (payment.paymentMethod || "")
                .toLowerCase()
                .includes(search.toLowerCase())
    );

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

    // Payment Status Color

    const getStatusColor = (status) => {

        if (status === "Paid") {
            return "bg-success";
        }

        if (status === "Partial") {
            return "bg-warning text-dark";
        }

        return "bg-danger";
    };

    return (
        <div>

            {/* Page Heading */}

            <h2 className="page-title">
                Payment Management
            </h2>

            <p className="text-secondary mb-4">
                Manage hospital payments and pending balances
            </p>

            {/* Summary Cards */}

            <div className="row g-3 mb-4">

                <div className="col-md-4">

                    <StatCard
                        title="Total Bill Amount"
                        value={
                            detailsLoading
                                ? "..."
                                : formatCurrency(totalAmount)
                        }
                        icon={<FaRupeeSign />}
                        color="primary"
                    />

                </div>

                <div className="col-md-4">

                    <StatCard
                        title="Total Paid"
                        value={
                            detailsLoading
                                ? "..."
                                : formatCurrency(totalPaid)
                        }
                        icon={<FaCheckCircle />}
                        color="success"
                    />

                </div>

                <div className="col-md-4">

                    <StatCard
                        title="Remaining Balance"
                        value={
                            detailsLoading
                                ? "..."
                                : formatCurrency(remainingBalance)
                        }
                        icon={<FaClock />}
                        color="danger"
                    />

                </div>

            </div>

            {/* Success Message */}

            {message && (

                <div className="alert alert-success">
                    {message}
                </div>

            )}

            {/* Error Message */}

            {error && (

                <div className="alert alert-danger">
                    {error}
                </div>

            )}

            {/* Payment Form */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body">

                    <h5 className="mb-4">
                        Record Payment
                    </h5>

                    <form onSubmit={handleSubmit}>

                        <div className="row g-3">

                            {/* Invoice Dropdown */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Select Invoice
                                </label>

                                <select
                                    className="form-select"
                                    value={billId}
                                    onChange={handleBillChange}
                                    disabled={loading || saving}
                                    required
                                >

                                    <option value="">
                                        Select Invoice
                                    </option>

                                    {availableBills.map((bill) => (

                                        <option
                                            key={bill._id}
                                            value={bill._id}
                                        >

                                            {bill.invoiceNumber}
                                            {" - "}
                                            {bill.patient?.name}
                                            {" - "}
                                            {bill.paymentStatus}

                                        </option>

                                    ))}

                                </select>

                            </div>

                            {/* Patient Name */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Patient Name
                                </label>

                                <input
                                    className="form-control"
                                    value={
                                        selectedBill?.patient?.name || ""
                                    }
                                    readOnly
                                />

                            </div>

                            {/* Payment Status */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Payment Status
                                </label>

                                <input
                                    className="form-control"
                                    value={
                                        billDetails?.paymentStatus ||
                                        selectedBill?.paymentStatus ||
                                        ""
                                    }
                                    readOnly
                                />

                            </div>

                            {/* Payment Amount */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Payment Amount (₹)
                                </label>

                                <input
                                    type="number"
                                    className="form-control"
                                    placeholder="Enter payment amount"
                                    value={amount}
                                    onChange={(e) =>
                                        setAmount(e.target.value)
                                    }
                                    min="0.01"
                                    max={
                                        billDetails
                                            ? remainingBalance
                                            : undefined
                                    }
                                    step="0.01"
                                    disabled={
                                        !billDetails || saving
                                    }
                                    required
                                />

                            </div>

                            {/* Payment Method */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Payment Method
                                </label>

                                <select
                                    className="form-select"
                                    value={paymentMethod}
                                    onChange={(e) =>
                                        setPaymentMethod(
                                            e.target.value
                                        )
                                    }
                                    disabled={saving}
                                    required
                                >

                                    <option value="Cash">
                                        Cash
                                    </option>

                                    <option value="Card">
                                        Card
                                    </option>

                                    <option value="UPI">
                                        UPI
                                    </option>

                                </select>

                            </div>

                            {/* Full Payment Button */}

                            <div className="col-md-4 d-flex align-items-end">

                                <button
                                    type="button"
                                    className="btn btn-outline-success w-100"
                                    onClick={handleFullPayment}
                                    disabled={
                                        !billDetails ||
                                        remainingBalance <= 0 ||
                                        saving
                                    }
                                >
                                    Pay Full Balance
                                </button>

                            </div>

                        </div>

                        {/* Selected Bill Information */}

                        {billDetails && (

                            <div className="bg-light rounded p-3 mt-4">

                                <div className="d-flex justify-content-between mb-2">

                                    <span>Total Bill Amount</span>

                                    <strong>
                                        {formatCurrency(totalAmount)}
                                    </strong>

                                </div>

                                <div className="d-flex justify-content-between mb-2">

                                    <span>Previously Paid</span>

                                    <strong className="text-success">
                                        {formatCurrency(totalPaid)}
                                    </strong>

                                </div>

                                <div className="d-flex justify-content-between mb-2">

                                    <span>Remaining Balance</span>

                                    <strong className="text-danger">
                                        {formatCurrency(remainingBalance)}
                                    </strong>

                                </div>

                                <hr />

                                <div className="d-flex justify-content-between">

                                    <span>
                                        Balance After This Payment
                                    </span>

                                    <strong>

                                        {formatCurrency(
                                            Math.max(
                                                0,
                                                remainingBalance -
                                                Number(amount || 0)
                                            )
                                        )}

                                    </strong>

                                </div>

                            </div>

                        )}

                        {/* Submit Button */}

                        <button
                            type="submit"
                            className="btn btn-success mt-4"
                            disabled={
                                saving ||
                                loading ||
                                detailsLoading ||
                                !billDetails ||
                                remainingBalance <= 0
                            }
                        >

                            <FaWallet className="me-2" />

                            {saving
                                ? "Recording..."
                                : "Record Payment"}

                        </button>

                    </form>

                </div>

            </div>

            {/* Payment History */}

            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <div className="row align-items-center mb-3 g-3">

                        <div className="col-md-6">

                            <h5 className="mb-0">

                                Payment History

                                <span className="badge bg-primary ms-2">
                                    {payments.length}
                                </span>

                            </h5>

                        </div>

                        {/* Search */}

                        <div className="col-md-6">

                            <div className="input-group">

                                <span className="input-group-text bg-white">
                                    <FaSearch />
                                </span>

                                <input
                                    className="form-control"
                                    placeholder="Search payments..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />

                            </div>

                        </div>

                    </div>

                    {/* Payment Table */}

                    <div className="table-responsive">

                        <table className="table table-bordered table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>S.No</th>
                                    <th>Invoice Number</th>
                                    <th>Bill Amount</th>
                                    <th>Paid Amount</th>
                                    <th>Payment Method</th>
                                    <th>Payment Date</th>
                                    <th>Current Bill Status</th>
                                </tr>

                            </thead>

                            <tbody>

                                {loading ? (

                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="text-center"
                                        >
                                            Loading payments...
                                        </td>
                                    </tr>

                                ) : filteredPayments.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="text-center text-secondary"
                                        >
                                            No payments found
                                        </td>
                                    </tr>

                                ) : (

                                    filteredPayments.map(
                                        (payment, index) => (

                                            <tr key={payment._id}>

                                                <td>{index + 1}</td>

                                                <td>
                                                    {payment.bill?.invoiceNumber || "-"}
                                                </td>

                                                <td>
                                                    {formatCurrency(
                                                        payment.bill?.totalAmount
                                                    )}
                                                </td>

                                                <td className="text-success fw-bold">

                                                    {formatCurrency(
                                                        payment.amount
                                                    )}

                                                </td>

                                                <td>
                                                    {payment.paymentMethod}
                                                </td>

                                                <td>

                                                    {new Date(
                                                        payment.paymentDate
                                                    ).toLocaleDateString("en-IN")}

                                                </td>

                                                <td>

                                                    <span
                                                        className={`badge ${getStatusColor(
                                                            payment.bill?.paymentStatus
                                                        )}`}
                                                    >

                                                        {payment.bill?.paymentStatus || "Unknown"}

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

export default Payments;