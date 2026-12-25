import { useState, useEffect } from "react";
import api from "../services/api";
import {
    FaUserMd,
    FaEdit,
    FaTrash,
    FaSearch
} from "react-icons/fa";
function Doctors() {
    const initialForm = {
        name: "",
        specialization: "",
        phone: "",
        fee: "",
        availability: "Available"
    };
    const [form, setForm] = useState(initialForm);
    const [doctors, setDoctors] = useState([]);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const fetchDoctors = async () => {
        try {
            const response = await api.get("/doctors");
            setDoctors(response.data);
        } catch (error) {
            setError("Failed to load doctors");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");
        if (!/^[0-9]{10}$/.test(form.phone)) {
            setError("Enter a valid 10-digit phone number");
            return;
        }
        if (Number(form.fee) < 0) {
            setError("Consultation fee cannot be negative");
            return;
        }
        const doctorData = {
            ...form,
            fee: Number(form.fee)
        };
        setSaving(true);
        try {
            if (editId) {
                await api.put(
                    `/doctors/${editId}`,
                    doctorData
                );
                setMessage("Doctor updated successfully");
            } else {
                await api.post("/doctors", doctorData);
                setMessage("Doctor added successfully");
            }
            setForm(initialForm);
            setEditId(null);
            await fetchDoctors();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to save doctor"
            );
        } finally {
            setSaving(false);
        }
    };
    const handleEdit = (doctor) => {
        setForm({
            name: doctor.name,
            specialization: doctor.specialization,
            phone: doctor.phone,
            fee: doctor.fee,
            availability: doctor.availability
        });
        setEditId(doctor._id);
        setMessage("");
        setError("");
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this doctor?"
        );
        if (!confirmDelete) {
            return;
        }
        setMessage("");
        setError("");
        try {
            await api.delete(`/doctors/${id}`);
            setMessage("Doctor deleted successfully");
            if (editId === id) {
                setForm(initialForm);
                setEditId(null);
            }
            await fetchDoctors();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete doctor"
            );
        }
    };


    const handleCancel = () => {

        setForm(initialForm);
        setEditId(null);
        setMessage("");
        setError("");
    };

    // Search Doctors

    const filteredDoctors = doctors.filter(
        (doctor) =>
            doctor.name.toLowerCase().includes(
                search.toLowerCase()
            ) ||
            doctor.specialization.toLowerCase().includes(
                search.toLowerCase()
            ) ||
            doctor.phone.includes(search)
    );

    return (
        <div>

            {/* Page Heading */}

            <h2 className="page-title">
                Doctor Management
            </h2>

            <p className="text-secondary mb-4">
                Manage doctors, consultation fees and availability
            </p>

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

            {/* Doctor Form */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body">

                    <h5 className="mb-4">
                        {editId ? "Edit Doctor" : "Add Doctor"}
                    </h5>

                    <form onSubmit={handleSubmit}>

                        <div className="row g-3">

                            {/* Doctor Name */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Doctor Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    placeholder="Enter doctor name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Specialization */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Specialization
                                </label>

                                <input
                                    type="text"
                                    name="specialization"
                                    className="form-control"
                                    placeholder="Enter specialization"
                                    value={form.specialization}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Phone Number */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Phone Number
                                </label>

                                <input
                                    type="tel"
                                    name="phone"
                                    className="form-control"
                                    placeholder="Enter phone number"
                                    value={form.phone}
                                    onChange={handleChange}
                                    maxLength={10}
                                    required
                                />

                            </div>

                            {/* Consultation Fee */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Consultation Fee (₹)
                                </label>

                                <input
                                    type="number"
                                    name="fee"
                                    className="form-control"
                                    placeholder="Enter consultation fee"
                                    value={form.fee}
                                    onChange={handleChange}
                                    min="0"
                                    step="0.01"
                                    required
                                />

                            </div>

                            {/* Availability */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Availability
                                </label>

                                <select
                                    name="availability"
                                    className="form-select"
                                    value={form.availability}
                                    onChange={handleChange}
                                    required
                                >

                                    <option value="Available">
                                        Available
                                    </option>

                                    <option value="Unavailable">
                                        Unavailable
                                    </option>

                                </select>

                            </div>

                        </div>

                        {/* Form Buttons */}

                        <div className="mt-4 d-flex gap-2">

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={saving}
                            >

                                <FaUserMd className="me-2" />

                                {saving
                                    ? "Saving..."
                                    : editId
                                    ? "Update Doctor"
                                    : "Add Doctor"}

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

            {/* Doctor List */}

            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <div className="row align-items-center mb-3 g-3">

                        <div className="col-md-6">

                            <h5 className="mb-0">
                                Doctor List

                                <span className="badge bg-primary ms-2">
                                    {doctors.length}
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
                                    placeholder="Search doctors..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />

                            </div>

                        </div>

                    </div>

                    {/* Doctor Table */}

                    <div className="table-responsive">

                        <table className="table table-bordered table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>S.No</th>
                                    <th>Doctor Name</th>
                                    <th>Specialization</th>
                                    <th>Phone</th>
                                    <th>Consultation Fee</th>
                                    <th>Availability</th>
                                    <th>Actions</th>
                                </tr>

                            </thead>

                            <tbody>

                                {loading ? (

                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="text-center"
                                        >
                                            Loading doctors...
                                        </td>
                                    </tr>

                                ) : filteredDoctors.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="text-center text-secondary"
                                        >
                                            No doctors found
                                        </td>
                                    </tr>

                                ) : (

                                    filteredDoctors.map(
                                        (doctor, index) => (

                                            <tr key={doctor._id}>

                                                <td>{index + 1}</td>

                                                <td>{doctor.name}</td>

                                                <td>
                                                    {doctor.specialization}
                                                </td>

                                                <td>{doctor.phone}</td>

                                                <td>₹{doctor.fee}</td>

                                                <td>

                                                    <span
                                                        className={`badge ${
                                                            doctor.availability === "Available"
                                                                ? "bg-success"
                                                                : "bg-danger"
                                                        }`}
                                                    >
                                                        {doctor.availability}
                                                    </span>

                                                </td>

                                                <td>

                                                    <div className="d-flex gap-2">

                                                        <button
                                                            className="btn btn-warning btn-sm"
                                                            onClick={() =>
                                                                handleEdit(doctor)
                                                            }
                                                        >
                                                            <FaEdit /> Edit
                                                        </button>

                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() =>
                                                                handleDelete(doctor._id)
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

        </div>
    );
}

export default Doctors;