import { useState, useEffect } from "react";
import api from "../services/api";

import {
    FaHeartbeat,
    FaEdit,
    FaTrash,
    FaSearch
} from "react-icons/fa";

function Treatments() {

    const initialForm = {
        appointment: "",
        diagnosis: "",
        treatment: "",
        prescription: "",
        treatmentCharge: ""
    };

    const [form, setForm] = useState(initialForm);
    const [appointments, setAppointments] = useState([]);
    const [treatments, setTreatments] = useState([]);

    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Get Appointments and Treatments

    const fetchData = async () => {

        try {

            const [appointmentRes, treatmentRes] =
                await Promise.all([
                    api.get("/appointments"),
                    api.get("/treatments")
                ]);

            setAppointments(appointmentRes.data);
            setTreatments(treatmentRes.data);

        } catch (error) {

            setError("Failed to load treatment data");

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Handle Input Changes

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Get Completed Appointments

    const completedAppointments = appointments.filter(
        (appointment) =>
            appointment.status === "Completed" ||
            appointment._id === form.appointment
    );

    // Get Selected Appointment

    const selectedAppointment = appointments.find(
        (appointment) =>
            appointment._id === form.appointment
    );

    // Add or Update Treatment

    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage("");
        setError("");

        if (Number(form.treatmentCharge) < 0) {

            setError("Treatment charge cannot be negative");
            return;
        }

        const treatmentData = {
            appointment: form.appointment,
            diagnosis: form.diagnosis,
            treatment: form.treatment,
            prescription: form.prescription,
            treatmentCharge: Number(form.treatmentCharge)
        };

        setSaving(true);

        try {

            if (editId) {

                await api.put(`/treatments/${editId}`, {
                    diagnosis: treatmentData.diagnosis,
                    treatment: treatmentData.treatment,
                    prescription: treatmentData.prescription,
                    treatmentCharge: treatmentData.treatmentCharge
                });

                setMessage("Treatment updated successfully");

            } else {

                await api.post("/treatments", treatmentData);

                setMessage("Treatment added successfully");
            }

            setForm(initialForm);
            setEditId(null);

            await fetchData();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to save treatment"
            );

        } finally {

            setSaving(false);
        }
    };

    // Edit Treatment

    const handleEdit = (item) => {

        setForm({
            appointment:
                item.appointment?._id ||
                item.appointment || "",

            diagnosis: item.diagnosis,
            treatment: item.treatment,
            prescription: item.prescription,
            treatmentCharge: item.treatmentCharge
        });

        setEditId(item._id);
        setMessage("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Delete Treatment

    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this treatment?"
        );

        if (!confirmDelete) return;

        setMessage("");
        setError("");

        try {

            await api.delete(`/treatments/${id}`);

            setMessage("Treatment deleted successfully");

            if (editId === id) {

                setForm(initialForm);
                setEditId(null);
            }

            await fetchData();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to delete treatment"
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

    // Search Treatments

    const filteredTreatments = treatments.filter(
        (item) =>

            (item.appointment?.patient?.name || "")
                .toLowerCase()
                .includes(search.toLowerCase()) ||

            (item.appointment?.doctor?.name || "")
                .toLowerCase()
                .includes(search.toLowerCase()) ||

            (item.diagnosis || "")
                .toLowerCase()
                .includes(search.toLowerCase())
    );

    return (
        <div>

            {/* Page Heading */}

            <h2 className="page-title">
                Treatment Management
            </h2>

            <p className="text-secondary mb-4">
                Manage patient treatments and consultations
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

            {/* Treatment Form */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body">

                    <h5 className="mb-4">
                        {editId
                            ? "Edit Treatment"
                            : "Add Treatment"}
                    </h5>

                    <form onSubmit={handleSubmit}>

                        <div className="row g-3">

                            {/* Appointment Dropdown */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Completed Appointment
                                </label>

                                <select
                                    name="appointment"
                                    className="form-select"
                                    value={form.appointment}
                                    onChange={handleChange}
                                    disabled={!!editId}
                                    required
                                >

                                    <option value="">
                                        Select Appointment
                                    </option>

                                    {completedAppointments.map(
                                        (appointment) => (

                                            <option
                                                key={appointment._id}
                                                value={appointment._id}
                                            >

                                                {appointment.patient?.name}
                                                {" - "}
                                                {appointment.doctor?.name}
                                                {" - "}
                                                {new Date(
                                                    appointment.appointmentDate
                                                ).toLocaleDateString("en-IN", {
                                                    timeZone: "UTC"
                                                })}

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
                                    type="text"
                                    className="form-control"
                                    value={
                                        selectedAppointment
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
                                    type="text"
                                    className="form-control"
                                    value={
                                        selectedAppointment
                                            ?.doctor?.name || ""
                                    }
                                    readOnly
                                />

                            </div>

                            {/* Diagnosis */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Diagnosis
                                </label>

                                <input
                                    type="text"
                                    name="diagnosis"
                                    className="form-control"
                                    placeholder="Enter diagnosis"
                                    value={form.diagnosis}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Treatment */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Treatment
                                </label>

                                <input
                                    type="text"
                                    name="treatment"
                                    className="form-control"
                                    placeholder="Enter treatment details"
                                    value={form.treatment}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Treatment Charge */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Treatment Charge (₹)
                                </label>

                                <input
                                    type="number"
                                    name="treatmentCharge"
                                    className="form-control"
                                    placeholder="Enter treatment charge"
                                    value={form.treatmentCharge}
                                    onChange={handleChange}
                                    min="0"
                                    step="0.01"
                                    required
                                />

                            </div>

                            {/* Prescription */}

                            <div className="col-md-12">

                                <label className="form-label">
                                    Prescription
                                </label>

                                <textarea
                                    name="prescription"
                                    className="form-control"
                                    placeholder="Enter prescription details"
                                    value={form.prescription}
                                    onChange={handleChange}
                                    rows="3"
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

                                <FaHeartbeat className="me-2" />

                                {saving
                                    ? "Saving..."
                                    : editId
                                    ? "Update Treatment"
                                    : "Add Treatment"}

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

            {/* Treatment List */}

            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <div className="row align-items-center mb-3 g-3">

                        <div className="col-md-6">

                            <h5 className="mb-0">

                                Treatment List

                                <span className="badge bg-primary ms-2">
                                    {treatments.length}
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
                                    placeholder="Search treatments..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />

                            </div>

                        </div>

                    </div>

                    {/* Treatment Table */}

                    <div className="table-responsive">

                        <table className="table table-bordered table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>S.No</th>
                                    <th>Patient</th>
                                    <th>Doctor</th>
                                    <th>Diagnosis</th>
                                    <th>Treatment</th>
                                    <th>Prescription</th>
                                    <th>Charge</th>
                                    <th>Date</th>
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
                                            Loading treatments...
                                        </td>
                                    </tr>

                                ) : filteredTreatments.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="9"
                                            className="text-center text-secondary"
                                        >
                                            No treatments found
                                        </td>
                                    </tr>

                                ) : (

                                    filteredTreatments.map(
                                        (item, index) => (

                                            <tr key={item._id}>

                                                <td>{index + 1}</td>

                                                <td>
                                                    {item.appointment?.patient?.name ||
                                                     "Patient not found"}
                                                </td>

                                                <td>
                                                    {item.appointment?.doctor?.name ||
                                                     "Doctor not found"}
                                                </td>

                                                <td>{item.diagnosis}</td>

                                                <td>{item.treatment}</td>

                                                <td>{item.prescription}</td>

                                                <td>
                                                    ₹{item.treatmentCharge}
                                                </td>

                                                <td>
                                                    {item.treatmentDate
                                                        ? new Date(
                                                            item.treatmentDate
                                                        ).toLocaleDateString("en-IN")
                                                        : "-"}
                                                </td>

                                                <td>

                                                    <div className="d-flex gap-2">

                                                        <button
                                                            className="btn btn-warning btn-sm"
                                                            onClick={() =>
                                                                handleEdit(item)
                                                            }
                                                        >
                                                            <FaEdit /> Edit
                                                        </button>

                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() =>
                                                                handleDelete(item._id)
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

export default Treatments;