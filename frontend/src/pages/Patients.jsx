import { useState, useEffect } from "react";
import api from "../services/api";
import {
    FaUserPlus,
    FaEdit,
    FaTrash,
    FaSearch
} from "react-icons/fa";
function Patients() {
    const initialForm = {
        name: "",
        age: "",
        gender: "",
        phone: "",
        address: "",
        disease: ""
    };
    const [form, setForm] = useState(initialForm);
    const [patients, setPatients] = useState([]);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const fetchPatients = async () => {
        try {
            const response = await api.get("/patients");
            setPatients(response.data);
        } catch (error) {
            setError("Failed to load patients");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchPatients();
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
        if (Number(form.age) < 0 ||
            Number(form.age) > 120) {
            setError("Enter a valid age");
            return;
        }
        const patientData = {
            ...form,
            age: Number(form.age)
        };
        setSaving(true);
        try {
            if (editId) {
                await api.put(
                    `/patients/${editId}`,
                    patientData
                );
                setMessage("Patient updated successfully");
            } else {
                await api.post("/patients", patientData);
                setMessage("Patient added successfully");
            }
            setForm(initialForm);
            setEditId(null);
            fetchPatients();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to save patient"
            );
        } finally {
            setSaving(false);
        }
    };
    const handleEdit = (patient) => {
        setForm({
            name: patient.name,
            age: patient.age,
            gender: patient.gender,
            phone: patient.phone,
            address: patient.address,
            disease: patient.disease
        });
        setEditId(patient._id);
        setMessage("");
        setError("");
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this patient?"
        );
        if (!confirmDelete) {
            return;
        }
        setMessage("");
        setError("");
        try {
            await api.delete(`/patients/${id}`);

            setMessage("Patient deleted successfully");

            if (editId === id) {
                setForm(initialForm);
                setEditId(null);
            }

            fetchPatients();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete patient"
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

    // Search Patients

    const filteredPatients = patients.filter(
        (patient) =>
            patient.name.toLowerCase().includes(
                search.toLowerCase()
            ) ||
            patient.phone.includes(search)
    );

    return (
        <div>

            {/* Page Heading */}

            <h2 className="page-title">
                Patient Management
            </h2>

            <p className="text-secondary mb-4">
                Register and manage patient details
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

            {/* Patient Form */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body">

                    <h5 className="mb-4">
                        {editId ? "Edit Patient" : "Add Patient"}
                    </h5>

                    <form onSubmit={handleSubmit}>

                        <div className="row g-3">

                            {/* Patient Name */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Patient Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    placeholder="Enter patient name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Age */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Age
                                </label>

                                <input
                                    type="number"
                                    name="age"
                                    className="form-control"
                                    placeholder="Enter age"
                                    value={form.age}
                                    onChange={handleChange}
                                    min="0"
                                    max="120"
                                    required
                                />

                            </div>

                            {/* Gender */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Gender
                                </label>

                                <select
                                    name="gender"
                                    className="form-select"
                                    value={form.gender}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select Gender
                                    </option>

                                    <option value="Male">
                                        Male
                                    </option>

                                    <option value="Female">
                                        Female
                                    </option>

                                    <option value="Other">
                                        Other
                                    </option>

                                </select>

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

                            {/* Address */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Address
                                </label>

                                <input
                                    type="text"
                                    name="address"
                                    className="form-control"
                                    placeholder="Enter address"
                                    value={form.address}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Disease */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Disease
                                </label>

                                <input
                                    type="text"
                                    name="disease"
                                    className="form-control"
                                    placeholder="Enter disease"
                                    value={form.disease}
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
                                disabled={saving}
                            >
                                <FaUserPlus className="me-2" />

                                {saving
                                    ? "Saving..."
                                    : editId
                                    ? "Update Patient"
                                    : "Add Patient"}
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

            {/* Patient List */}

            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <div className="row align-items-center mb-3 g-3">

                        <div className="col-md-6">

                            <h5 className="mb-0">
                                Patient List
                                <span className="badge bg-primary ms-2">
                                    {patients.length}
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
                                    placeholder="Search by name or phone"
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />

                            </div>

                        </div>

                    </div>

                    {/* Patient Table */}

                    <div className="table-responsive">

                        <table className="table table-bordered table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>S.No</th>
                                    <th>Name</th>
                                    <th>Age</th>
                                    <th>Gender</th>
                                    <th>Phone</th>
                                    <th>Address</th>
                                    <th>Disease</th>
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
                                            Loading patients...
                                        </td>
                                    </tr>

                                ) : filteredPatients.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="text-center text-secondary"
                                        >
                                            No patients found
                                        </td>
                                    </tr>

                                ) : (

                                    filteredPatients.map(
                                        (patient, index) => (

                                            <tr key={patient._id}>

                                                <td>{index + 1}</td>
                                                <td>{patient.name}</td>
                                                <td>{patient.age}</td>
                                                <td>{patient.gender}</td>
                                                <td>{patient.phone}</td>
                                                <td>{patient.address}</td>
                                                <td>{patient.disease}</td>

                                                <td>

                                                    <div className="d-flex gap-2">

                                                        <button
                                                            className="btn btn-warning btn-sm"
                                                            onClick={() =>
                                                                handleEdit(patient)
                                                            }
                                                        >
                                                            <FaEdit /> Edit
                                                        </button>

                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() =>
                                                                handleDelete(patient._id)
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

export default Patients;