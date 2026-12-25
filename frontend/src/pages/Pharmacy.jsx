import { useState, useEffect } from "react";
import api from "../services/api";
import StatCard from "../components/StatCard";

import {
    FaPills,
    FaEdit,
    FaTrash,
    FaSearch,
    FaExclamationTriangle,
    FaCalendarTimes
} from "react-icons/fa";

function Pharmacy() {

    const initialForm = {
        name: "",
        category: "",
        manufacturer: "",
        price: "",
        stock: "",
        expiryDate: ""
    };

    const [form, setForm] = useState(initialForm);
    const [medicines, setMedicines] = useState([]);

    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Get All Medicines

    const fetchMedicines = async () => {

        try {

            const response = await api.get("/medicines");

            setMedicines(response.data);

        } catch (error) {

            setError("Failed to load medicines");

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMedicines();
    }, []);

    // Handle Input Changes

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Check Medicine Expiry

    const isExpired = (expiryDate) => {

        return new Date(expiryDate).getTime() < Date.now();
    };

    // Low Stock Medicines

    const lowStockCount = medicines.filter(
        (medicine) => medicine.stock <= 10
    ).length;

    // Expired Medicines

    const expiredCount = medicines.filter(
        (medicine) => isExpired(medicine.expiryDate)
    ).length;

    // Add or Update Medicine

    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage("");
        setError("");

        if (Number(form.price) < 0) {

            setError("Medicine price cannot be negative");
            return;
        }

        if (
            Number(form.stock) < 0 ||
            !Number.isInteger(Number(form.stock))
        ) {

            setError("Enter a valid stock quantity");
            return;
        }

        const medicineData = {
            ...form,
            price: Number(form.price),
            stock: Number(form.stock)
        };

        setSaving(true);

        try {

            if (editId) {

                await api.put(
                    `/medicines/${editId}`,
                    medicineData
                );

                setMessage("Medicine updated successfully");

            } else {

                await api.post(
                    "/medicines",
                    medicineData
                );

                setMessage("Medicine added successfully");
            }

            setForm(initialForm);
            setEditId(null);

            await fetchMedicines();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to save medicine"
            );

        } finally {

            setSaving(false);
        }
    };

    // Edit Medicine

    const handleEdit = (medicine) => {

        setForm({
            name: medicine.name,
            category: medicine.category,
            manufacturer: medicine.manufacturer,
            price: medicine.price,
            stock: medicine.stock,
            expiryDate:
                medicine.expiryDate?.split("T")[0] || ""
        });

        setEditId(medicine._id);
        setMessage("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Delete Medicine

    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this medicine?"
        );

        if (!confirmDelete) return;

        setMessage("");
        setError("");

        try {

            await api.delete(`/medicines/${id}`);

            setMessage("Medicine deleted successfully");

            if (editId === id) {

                setForm(initialForm);
                setEditId(null);
            }

            await fetchMedicines();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to delete medicine"
            );
        }
    };

    // Cancel Editing

    const handleCancel = () => {

        setForm(initialForm);
        setEditId(null);
        setMessage("");
        setError("");
    };

    // Search Medicines

    const filteredMedicines = medicines.filter(
        (medicine) =>

            medicine.name.toLowerCase().includes(
                search.toLowerCase()
            ) ||

            medicine.category.toLowerCase().includes(
                search.toLowerCase()
            ) ||

            medicine.manufacturer.toLowerCase().includes(
                search.toLowerCase()
            )
    );

    // Medicine Status

    const getMedicineStatus = (medicine) => {

        if (isExpired(medicine.expiryDate)) {

            return {
                text: "Expired",
                color: "bg-danger"
            };
        }

        if (medicine.stock === 0) {

            return {
                text: "Out of Stock",
                color: "bg-danger"
            };
        }

        if (medicine.stock <= 10) {

            return {
                text: "Low Stock",
                color: "bg-warning text-dark"
            };
        }

        return {
            text: "In Stock",
            color: "bg-success"
        };
    };

    return (
        <div>

            {/* Page Heading */}

            <h2 className="page-title">
                Pharmacy Management
            </h2>

            <p className="text-secondary mb-4">
                Manage medicines, stock and expiry dates
            </p>

            {/* Summary Cards */}

            <div className="row g-3 mb-4">

                <div className="col-md-4">

                    <StatCard
                        title="Total Medicines"
                        value={loading ? "..." : medicines.length}
                        icon={<FaPills />}
                        color="primary"
                    />

                </div>

                <div className="col-md-4">

                    <StatCard
                        title="Low Stock"
                        value={loading ? "..." : lowStockCount}
                        icon={<FaExclamationTriangle />}
                        color="warning"
                    />

                </div>

                <div className="col-md-4">

                    <StatCard
                        title="Expired Medicines"
                        value={loading ? "..." : expiredCount}
                        icon={<FaCalendarTimes />}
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

            {/* Low Stock Alert */}

            {lowStockCount > 0 && (

                <div className="alert alert-warning">

                    <FaExclamationTriangle className="me-2" />

                    {lowStockCount} medicine(s) have low stock.
                    Please check the inventory.

                </div>

            )}

            {/* Expired Medicine Alert */}

            {expiredCount > 0 && (

                <div className="alert alert-danger">

                    <FaCalendarTimes className="me-2" />

                    {expiredCount} medicine(s) have expired.
                    Do not dispense expired medicines.

                </div>

            )}

            {/* Medicine Form */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body">

                    <h5 className="mb-4">
                        {editId
                            ? "Edit Medicine"
                            : "Add Medicine"}
                    </h5>

                    <form onSubmit={handleSubmit}>

                        <div className="row g-3">

                            {/* Medicine Name */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Medicine Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    placeholder="Enter medicine name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Category */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Category
                                </label>

                                <select
                                    name="category"
                                    className="form-select"
                                    value={form.category}
                                    onChange={handleChange}
                                    required
                                >

                                    <option value="">
                                        Select Category
                                    </option>

                                    <option value="Tablet">
                                        Tablet
                                    </option>

                                    <option value="Capsule">
                                        Capsule
                                    </option>

                                    <option value="Syrup">
                                        Syrup
                                    </option>

                                    <option value="Injection">
                                        Injection
                                    </option>

                                    <option value="Cream">
                                        Cream
                                    </option>

                                    <option value="Drops">
                                        Drops
                                    </option>

                                    <option value="Other">
                                        Other
                                    </option>

                                    {form.category &&
                                     ![
                                        "Tablet", "Capsule",
                                        "Syrup", "Injection",
                                        "Cream", "Drops", "Other"
                                     ].includes(form.category) && (

                                        <option value={form.category}>
                                            {form.category}
                                        </option>

                                    )}

                                </select>

                            </div>

                            {/* Manufacturer */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Manufacturer
                                </label>

                                <input
                                    type="text"
                                    name="manufacturer"
                                    className="form-control"
                                    placeholder="Enter manufacturer"
                                    value={form.manufacturer}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Medicine Price */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Price per Unit (₹)
                                </label>

                                <input
                                    type="number"
                                    name="price"
                                    className="form-control"
                                    placeholder="Enter price"
                                    value={form.price}
                                    onChange={handleChange}
                                    min="0"
                                    step="0.01"
                                    required
                                />

                            </div>

                            {/* Stock Quantity */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Stock Quantity
                                </label>

                                <input
                                    type="number"
                                    name="stock"
                                    className="form-control"
                                    placeholder="Enter stock quantity"
                                    value={form.stock}
                                    onChange={handleChange}
                                    min="0"
                                    step="1"
                                    required
                                />

                            </div>

                            {/* Expiry Date */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Expiry Date
                                </label>

                                <input
                                    type="date"
                                    name="expiryDate"
                                    className="form-control"
                                    value={form.expiryDate}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                        </div>

                        {/* Form Buttons */}

                        <div className="mt-4 d-flex gap-2">

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={saving || loading}
                            >

                                <FaPills className="me-2" />

                                {saving
                                    ? "Saving..."
                                    : editId
                                    ? "Update Medicine"
                                    : "Add Medicine"}

                            </button>

                            {editId && (

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={handleCancel}
                                >
                                    Cancel
                                </button>

                            )}

                        </div>

                    </form>

                </div>

            </div>

            {/* Medicine List */}

            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <div className="row align-items-center mb-3 g-3">

                        <div className="col-md-6">

                            <h5 className="mb-0">

                                Medicine List

                                <span className="badge bg-primary ms-2">
                                    {medicines.length}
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
                                    type="text"
                                    className="form-control"
                                    placeholder="Search medicines..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />

                            </div>

                        </div>

                    </div>

                    {/* Medicine Table */}

                    <div className="table-responsive">

                        <table className="table table-bordered table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>S.No</th>
                                    <th>Medicine Name</th>
                                    <th>Category</th>
                                    <th>Manufacturer</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Expiry Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>

                            </thead>

                            <tbody>

                                {loading ? (

                                    <tr>
                                        <td
                                            colSpan="9"
                                            className="text-center"
                                        >
                                            Loading medicines...
                                        </td>
                                    </tr>

                                ) : filteredMedicines.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="9"
                                            className="text-center text-secondary"
                                        >
                                            No medicines found
                                        </td>
                                    </tr>

                                ) : (

                                    filteredMedicines.map(
                                        (medicine, index) => {

                                            const status =
                                                getMedicineStatus(medicine);

                                            return (

                                                <tr key={medicine._id}>

                                                    <td>{index + 1}</td>

                                                    <td>{medicine.name}</td>

                                                    <td>{medicine.category}</td>

                                                    <td>{medicine.manufacturer}</td>

                                                    <td>₹{medicine.price}</td>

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

                                                        <span
                                                            className={`badge ${status.color}`}
                                                        >
                                                            {status.text}
                                                        </span>

                                                    </td>

                                                    <td>

                                                        <div className="d-flex gap-2">

                                                            <button
                                                                className="btn btn-warning btn-sm"
                                                                onClick={() =>
                                                                    handleEdit(medicine)
                                                                }
                                                            >
                                                                <FaEdit /> Edit
                                                            </button>

                                                            <button
                                                                className="btn btn-danger btn-sm"
                                                                onClick={() =>
                                                                    handleDelete(medicine._id)
                                                                }
                                                            >
                                                                <FaTrash /> Delete
                                                            </button>

                                                        </div>

                                                    </td>

                                                </tr>

                                            );
                                        }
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

export default Pharmacy;