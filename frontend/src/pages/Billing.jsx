import { useState, useEffect } from "react";
import api from "../services/api";
import Invoice from "../components/Invoice";

import {
    FaFileInvoice,
    FaPlus,
    FaTrash,
    FaEye,
    FaSearch
} from "react-icons/fa";

function Billing() {

    const [treatments, setTreatments] = useState([]);
    const [medicines, setMedicines] = useState([]);
    const [bills, setBills] = useState([]);

    const [treatmentId, setTreatmentId] = useState("");
    const [selectedMedicines, setSelectedMedicines] =
        useState([]);

    const [selectedBill, setSelectedBill] = useState(null);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Get Treatments, Medicines and Bills

    const fetchData = async () => {

        try {

            const [treatmentRes, medicineRes, billRes] =
                await Promise.all([
                    api.get("/treatments"),
                    api.get("/medicines"),
                    api.get("/bills")
                ]);

            setTreatments(treatmentRes.data);
            setMedicines(medicineRes.data);
            setBills(billRes.data);

        } catch (error) {

            setError("Failed to load billing data");

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Get Selected Treatment

    const selectedTreatment = treatments.find(
        (item) => item._id === treatmentId
    );

    // Get Treatments Without Existing Bills

    const availableTreatments = treatments.filter(
        (item) =>
            !bills.some(
                (bill) =>
                    (bill.treatment?._id || bill.treatment)
                    === item._id
            )
    );

    // Get Available Medicines

    const availableMedicines = medicines.filter(
        (medicine) =>
            medicine.stock > 0 &&
            new Date(medicine.expiryDate).getTime()
                >= Date.now()
    );

    // Consultation Fee

    const consultationFee = Number(
        selectedTreatment?.appointment?.doctor?.fee || 0
    );

    // Treatment Charge

    const treatmentCharge = Number(
        selectedTreatment?.treatmentCharge || 0
    );

    // Add Medicine Row

    const handleAddMedicine = () => {

        setSelectedMedicines([
            ...selectedMedicines,
            {
                medicine: "",
                quantity: 1
            }
        ]);
    };

    // Update Medicine Row

    const handleMedicineChange = (index, field, value) => {

        const updatedMedicines = selectedMedicines.map(
            (item, i) =>
                i === index
                    ? { ...item, [field]: value }
                    : item
        );

        setSelectedMedicines(updatedMedicines);
    };

    // Remove Medicine Row

    const handleRemoveMedicine = (index) => {

        setSelectedMedicines(
            selectedMedicines.filter(
                (_, i) => i !== index
            )
        );
    };

    // Calculate Individual Medicine Amount

    const getMedicineAmount = (item) => {

        const medicine = medicines.find(
            (med) => med._id === item.medicine
        );

        return Number(medicine?.price || 0) *
               Number(item.quantity || 0);
    };

    // Calculate Total Medicine Charge

    const medicineCharge = selectedMedicines.reduce(
        (total, item) =>
            total + getMedicineAmount(item),
        0
    );

    // Calculate Total Bill Amount

    const totalAmount =
        consultationFee +
        treatmentCharge +
        medicineCharge;

    // Generate Bill

    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage("");
        setError("");

        if (!treatmentId) {

            setError("Please select a treatment");
            return;
        }

        // Validate Medicines

        const medicineIds = [];

        for (const item of selectedMedicines) {

            const medicine = availableMedicines.find(
                (med) => med._id === item.medicine
            );

            const quantity = Number(item.quantity);

            if (!medicine) {

                setError("Please select a valid medicine");
                return;
            }

            if (
                !Number.isInteger(quantity) ||
                quantity <= 0
            ) {

                setError("Enter a valid medicine quantity");
                return;
            }

            if (quantity > medicine.stock) {

                setError(
                    `Insufficient stock for ${medicine.name}`
                );

                return;
            }

            if (medicineIds.includes(item.medicine)) {

                setError(
                    "Do not select the same medicine twice"
                );

                return;
            }

            medicineIds.push(item.medicine);
        }

        // Prepare Backend Request

        const billData = {

            treatment: treatmentId,

            medicines: selectedMedicines.map(
                (item) => ({
                    medicine: item.medicine,
                    quantity: Number(item.quantity)
                })
            )
        };

        setSaving(true);

        try {

            await api.post("/bills", billData);

            setMessage("Bill generated successfully");

            setTreatmentId("");
            setSelectedMedicines([]);
            setSelectedBill(null);

            await fetchData();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to generate bill"
            );

        } finally {

            setSaving(false);
        }
    };

    // View Individual Invoice

    const handleViewBill = async (id) => {

        setError("");

        try {

            const response = await api.get(`/bills/${id}`);

            setSelectedBill(response.data);

        } catch (error) {

            setError("Failed to load invoice");
        }
    };

    // Delete Unpaid Bill

    const handleDelete = async (bill) => {

        if (bill.paymentStatus !== "Unpaid") {

            setError("Only unpaid bills can be deleted");
            return;
        }

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this bill?"
        );

        if (!confirmDelete) return;

        setMessage("");
        setError("");

        try {

            await api.delete(`/bills/${bill._id}`);

            setMessage("Bill deleted successfully");

            if (selectedBill?._id === bill._id) {
                setSelectedBill(null);
            }

            await fetchData();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to delete bill"
            );
        }
    };

    // Search Bills

    const filteredBills = bills.filter(
        (bill) =>

            (bill.invoiceNumber || "")
                .toLowerCase()
                .includes(search.toLowerCase()) ||

            (bill.patient?.name || "")
                .toLowerCase()
                .includes(search.toLowerCase()) ||

            (bill.paymentStatus || "")
                .toLowerCase()
                .includes(search.toLowerCase())
    );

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
                Billing & Invoice Management
            </h2>

            <p className="text-secondary mb-4">
                Generate and manage hospital bills
            </p>

            {/* Messages */}

            {message && (
                <div className="alert alert-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {/* Generate Bill Form */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body">

                    <h5 className="mb-4">
                        Generate Bill
                    </h5>

                    <form onSubmit={handleSubmit}>

                        <div className="row g-3">

                            {/* Treatment Dropdown */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Select Treatment
                                </label>

                                <select
                                    className="form-select"
                                    value={treatmentId}
                                    onChange={(e) =>
                                        setTreatmentId(e.target.value)
                                    }
                                    required
                                >

                                    <option value="">
                                        Select Treatment
                                    </option>

                                    {availableTreatments.map(
                                        (item) => (

                                            <option
                                                key={item._id}
                                                value={item._id}
                                            >
                                                {item.appointment?.patient?.name}
                                                {" - "}
                                                {item.diagnosis}
                                            </option>

                                        )
                                    )}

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
                                        selectedTreatment
                                            ?.appointment
                                            ?.patient?.name || ""
                                    }
                                    readOnly
                                />

                            </div>

                            {/* Doctor Name */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Doctor Name
                                </label>

                                <input
                                    className="form-control"
                                    value={
                                        selectedTreatment
                                            ?.appointment
                                            ?.doctor?.name || ""
                                    }
                                    readOnly
                                />

                            </div>

                            {/* Consultation Fee */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Consultation Fee (₹)
                                </label>

                                <input
                                    className="form-control"
                                    value={consultationFee}
                                    readOnly
                                />

                            </div>

                            {/* Treatment Charge */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Treatment Charge (₹)
                                </label>

                                <input
                                    className="form-control"
                                    value={treatmentCharge}
                                    readOnly
                                />

                            </div>

                        </div>

                        <hr className="my-4" />

                        {/* Medicine Selection */}

                        <div className="d-flex justify-content-between align-items-center mb-3">

                            <h5>Medicines</h5>

                            <button
                                type="button"
                                className="btn btn-outline-primary btn-sm"
                                onClick={handleAddMedicine}
                            >
                                <FaPlus /> Add Medicine
                            </button>

                        </div>

                        {selectedMedicines.length === 0 && (

                            <p className="text-secondary">
                                No medicines selected.
                                Medicines are optional.
                            </p>

                        )}

                        {selectedMedicines.map((item, index) => {

                            const selectedMedicine =
                                medicines.find(
                                    (med) =>
                                        med._id === item.medicine
                                );

                            return (

                                <div
                                    className="row g-3 mb-3 align-items-end"
                                    key={index}
                                >

                                    {/* Medicine Dropdown */}

                                    <div className="col-md-4">

                                        <label className="form-label">
                                            Medicine
                                        </label>

                                        <select
                                            className="form-select"
                                            value={item.medicine}
                                            onChange={(e) =>
                                                handleMedicineChange(
                                                    index,
                                                    "medicine",
                                                    e.target.value
                                                )
                                            }
                                            required
                                        >

                                            <option value="">
                                                Select Medicine
                                            </option>

                                            {availableMedicines.map(
                                                (medicine) => (

                                                    <option
                                                        key={medicine._id}
                                                        value={medicine._id}
                                                        disabled={
                                                            selectedMedicines.some(
                                                                (row, i) =>
                                                                    i !== index &&
                                                                    row.medicine === medicine._id
                                                            )
                                                        }
                                                    >
                                                        {medicine.name}
                                                        {" - ₹"}
                                                        {medicine.price}
                                                        {" (Stock: "}
                                                        {medicine.stock}
                                                        {")"}
                                                    </option>

                                                )
                                            )}

                                        </select>

                                    </div>

                                    {/* Quantity */}

                                    <div className="col-md-2">

                                        <label className="form-label">
                                            Quantity
                                        </label>

                                        <input
                                            type="number"
                                            className="form-control"
                                            value={item.quantity}
                                            min="1"
                                            max={selectedMedicine?.stock}
                                            step="1"
                                            onChange={(e) =>
                                                handleMedicineChange(
                                                    index,
                                                    "quantity",
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />

                                    </div>

                                    {/* Price */}

                                    <div className="col-md-2">

                                        <label className="form-label">
                                            Price (₹)
                                        </label>

                                        <input
                                            className="form-control"
                                            value={
                                                selectedMedicine?.price || 0
                                            }
                                            readOnly
                                        />

                                    </div>

                                    {/* Amount */}

                                    <div className="col-md-3">

                                        <label className="form-label">
                                            Amount (₹)
                                        </label>

                                        <input
                                            className="form-control"
                                            value={
                                                getMedicineAmount(
                                                    item
                                                ).toFixed(2)
                                            }
                                            readOnly
                                        />

                                    </div>

                                    {/* Remove Medicine */}

                                    <div className="col-md-1">

                                        <button
                                            type="button"
                                            className="btn btn-danger"
                                            onClick={() =>
                                                handleRemoveMedicine(index)
                                            }
                                        >
                                            <FaTrash />
                                        </button>

                                    </div>

                                </div>

                            );
                        })}

                        <hr />

                        {/* Bill Summary */}

                        <div className="bg-light rounded p-3 mb-4">

                            <div className="d-flex justify-content-between mb-2">

                                <span>Consultation Fee</span>

                                <strong>
                                    ₹{consultationFee.toFixed(2)}
                                </strong>

                            </div>

                            <div className="d-flex justify-content-between mb-2">

                                <span>Treatment Charge</span>

                                <strong>
                                    ₹{treatmentCharge.toFixed(2)}
                                </strong>

                            </div>

                            <div className="d-flex justify-content-between mb-2">

                                <span>Medicine Charge</span>

                                <strong>
                                    ₹{medicineCharge.toFixed(2)}
                                </strong>

                            </div>

                            <hr />

                            <div className="d-flex justify-content-between">

                                <h5>Total Bill Amount</h5>

                                <h4 className="text-success">
                                    ₹{totalAmount.toFixed(2)}
                                </h4>

                            </div>

                        </div>

                        {/* Generate Bill Button */}

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={saving || loading}
                        >

                            <FaFileInvoice className="me-2" />

                            {saving
                                ? "Generating..."
                                : "Generate Invoice"}

                        </button>

                    </form>

                </div>

            </div>

            {/* Billing History */}

            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <div className="row align-items-center mb-3 g-3">

                        <div className="col-md-6">

                            <h5>
                                Billing History

                                <span className="badge bg-primary ms-2">
                                    {bills.length}
                                </span>

                            </h5>

                        </div>

                        <div className="col-md-6">

                            <div className="input-group">

                                <span className="input-group-text">
                                    <FaSearch />
                                </span>

                                <input
                                    className="form-control"
                                    placeholder="Search invoices..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />

                            </div>

                        </div>

                    </div>

                    {/* Billing Table */}

                    <div className="table-responsive">

                        <table className="table table-bordered table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>S.No</th>
                                    <th>Invoice Number</th>
                                    <th>Patient</th>
                                    <th>Doctor</th>
                                    <th>Total Amount</th>
                                    <th>Bill Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>

                            </thead>

                            <tbody>

                                {loading ? (

                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="text-center"
                                        >
                                            Loading bills...
                                        </td>
                                    </tr>

                                ) : filteredBills.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="text-center"
                                        >
                                            No bills found
                                        </td>
                                    </tr>

                                ) : (

                                    filteredBills.map(
                                        (bill, index) => (

                                            <tr key={bill._id}>

                                                <td>{index + 1}</td>

                                                <td>{bill.invoiceNumber}</td>

                                                <td>
                                                    {bill.patient?.name || "-"}
                                                </td>

                                                <td>
                                                    {bill.doctor?.name || "-"}
                                                </td>

                                                <td>
                                                    ₹{bill.totalAmount}
                                                </td>

                                                <td>
                                                    {new Date(
                                                        bill.billDate
                                                    ).toLocaleDateString("en-IN")}
                                                </td>

                                                <td>

                                                    <span
                                                        className={`badge ${getStatusColor(
                                                            bill.paymentStatus
                                                        )}`}
                                                    >
                                                        {bill.paymentStatus}
                                                    </span>

                                                </td>

                                                <td>

                                                    <div className="d-flex gap-2">

                                                        <button
                                                            className="btn btn-primary btn-sm"
                                                            onClick={() =>
                                                                handleViewBill(
                                                                    bill._id
                                                                )
                                                            }
                                                        >
                                                            <FaEye /> View
                                                        </button>

                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            disabled={
                                                                bill.paymentStatus !== "Unpaid"
                                                            }
                                                            onClick={() =>
                                                                handleDelete(bill)
                                                            }
                                                        >
                                                            <FaTrash /> Delete
                                                        </button>

                                                    </div>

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

            {/* Invoice Component */}

            {selectedBill && (

                <Invoice
                    bill={selectedBill}
                    onClose={() => setSelectedBill(null)}
                />

            )}

        </div>
    );
}

export default Billing;