import { useState, useEffect } from "react";
import api from "../services/api";
import {
    FaCalendarPlus,
    FaEdit,
    FaTrash,
    FaSearch
} from "react-icons/fa";
function Appointments() {
    const initialForm = {
        patient: "",
        doctor: "",
        appointmentDate: "",
        appointmentTime: "",
        reason: "",
        status: "Pending"
    };
    const [form, setForm] = useState(initialForm);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const fetchData = async () => {
        try {
            const [patientRes, doctorRes, appointmentRes] =
                await Promise.all([
                    api.get("/patients"),
                    api.get("/doctors"),
                    api.get("/appointments")
                ]);
            setPatients(patientRes.data);
            setDoctors(doctorRes.data);
            setAppointments(appointmentRes.data);
        } catch (error) {
            setError("Failed to load appointment data");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchData();
    }, []);
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };
    const selectedDoctor = doctors.find(
        (doctor) => doctor._id === form.doctor
    );
    const availableDoctors = doctors.filter(
        (doctor) =>
            doctor.availability === "Available" ||
            doctor._id === form.doctor
    );
    const formatTime = (time) => {
        const [hours, minutes] = time.split(":").map(Number);
        const period = hours >= 12 ? "PM" : "AM";
        const hour = hours % 12 || 12;
        return `${hour}:${String(minutes).padStart(2, "0")} ${period}`;
    };
    const convertTo24Hour = (time) => {
        if (!time) return "";
        if (/^\d{2}:\d{2}$/.test(time)) {
            return time;
        }
        const [clock, period] = time.trim().split(" ");
        let [hours, minutes] = clock.split(":").map(Number);
        if (period === "PM" && hours !== 12) {
            hours += 12;
        }
        if (period === "AM" && hours === 12) {
            hours = 0;
        }
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");
        setSaving(true);
        try {
            const appointmentData = {
                patient: form.patient,
                doctor: form.doctor,
                appointmentDate: form.appointmentDate,
                appointmentTime: formatTime(form.appointmentTime),
                reason: form.reason
            };
            if (editId) {
                await api.put(`/appointments/${editId}`, {
                    appointmentDate: appointmentData.appointmentDate,
                    appointmentTime: appointmentData.appointmentTime,
                    reason: appointmentData.reason,
                    status: form.status
                });
                setMessage("Appointment updated successfully");
            } else {
                await api.post(
                    "/appointments",
                    appointmentData
                );
                setMessage("Appointment booked successfully");
            }
            setForm(initialForm);
            setEditId(null);
            await fetchData();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to save appointment"
            );
        } finally {
            setSaving(false);
        }
    };
    const handleEdit = (appointment) => {
        setForm({
            patient: appointment.patient?._id ||
                     appointment.patient || "",
            doctor: appointment.doctor?._id ||
                    appointment.doctor || "",
            appointmentDate:
                appointment.appointmentDate?.split("T")[0] || "",
            appointmentTime:
                convertTo24Hour(appointment.appointmentTime),
            reason: appointment.reason,
            status: appointment.status
        });
        setEditId(appointment._id);
        setMessage("");
        setError("");
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this appointment?"
        );
        if (!confirmDelete) return;
        setMessage("");
        setError("");
        try {
            await api.delete(`/appointments/${id}`);
            setMessage("Appointment deleted successfully");
            if (editId === id) {
                setForm(initialForm);
                setEditId(null);
            }
            await fetchData();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete appointment"
            );
        }
    };
    const handleCancel = () => {
        setForm(initialForm);
        setEditId(null);
        setMessage("");
        setError("");
    };
    const filteredAppointments = appointments.filter(
        (appointment) =>
            (appointment.patient?.name || "")
                .toLowerCase()
                .includes(search.toLowerCase()) ||
            (appointment.doctor?.name || "")
                .toLowerCase()
                .includes(search.toLowerCase()) ||
            (appointment.status || "")
                .toLowerCase()
                .includes(search.toLowerCase())
    );
    const getStatusColor = (status) => {
        if (status === "Completed") {
            return "bg-success";
        }
        if (status === "Cancelled") {
            return "bg-danger";
        }
        return "bg-warning text-dark";
    };
    return (
        <div>
            <h2 className="page-title">
                Appointment Management
            </h2>
            <p className="text-secondary mb-4">
                Book and manage patient appointments
            </p>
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
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    <h5 className="mb-4">
                        {editId
                            ? "Edit Appointment"
                            : "Book Appointment"}
                    </h5>
                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-md-4">
                                <label className="form-label">
                                    Select Patient
                                </label>
                                <select
                                    name="patient"
                                    className="form-select"
                                    value={form.patient}
                                    onChange={handleChange}
                                    disabled={!!editId}
                                    required
                                >
                                    <option value="">
                                        Select Patient
                                    </option>
                                    {patients.map((patient) => (
                                        <option
                                            key={patient._id}
                                            value={patient._id}
                                        >
                                            {patient.name}
                                        </option>

                                    ))}
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">
                                    Select Doctor
                                </label>
                                <select
                                    name="doctor"
                                    className="form-select"
                                    value={form.doctor}
                                    onChange={handleChange}
                                    disabled={!!editId}
                                    required
                                >
                                    <option value="">
                                        Select Doctor
                                    </option>
                                    {availableDoctors.map((doctor) => (
                                        <option
                                            key={doctor._id}
                                            value={doctor._id}
                                        >
                                            {doctor.name} -
                                            {" "}{doctor.specialization}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">
                                    Consultation Fee (₹)
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={selectedDoctor?.fee ?? ""}
                                    readOnly
                                />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">
                                    Appointment Date
                                </label>
                                <input
                                    type="date"
                                    name="appointmentDate"
                                    className="form-control"
                                    value={form.appointmentDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            {/* Appointment Time */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Appointment Time
                                </label>

                                <input
                                    type="time"
                                    name="appointmentTime"
                                    className="form-control"
                                    value={form.appointmentTime}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Reason */}

                            <div className="col-md-4">

                                <label className="form-label">
                                    Reason
                                </label>

                                <input
                                    type="text"
                                    name="reason"
                                    className="form-control"
                                    placeholder="Enter appointment reason"
                                    value={form.reason}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {/* Appointment Status */}

                            {editId && (

                                <div className="col-md-4">

                                    <label className="form-label">
                                        Status
                                    </label>

                                    <select
                                        name="status"
                                        className="form-select"
                                        value={form.status}
                                        onChange={handleChange}
                                    >

                                        <option value="Pending">
                                            Pending
                                        </option>

                                        <option value="Completed">
                                            Completed
                                        </option>

                                        <option value="Cancelled">
                                            Cancelled
                                        </option>

                                    </select>

                                </div>

                            )}

                        </div>

                        {/* Form Buttons */}

                        <div className="mt-4 d-flex gap-2">

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={saving || loading}
                            >

                                <FaCalendarPlus className="me-2" />

                                {saving
                                    ? "Saving..."
                                    : editId
                                    ? "Update Appointment"
                                    : "Book Appointment"}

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

            {/* Appointment List */}

            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <div className="row align-items-center mb-3 g-3">

                        <div className="col-md-6">

                            <h5 className="mb-0">

                                Appointment List

                                <span className="badge bg-primary ms-2">
                                    {appointments.length}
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
                                    placeholder="Search appointments..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />

                            </div>

                        </div>

                    </div>

                    {/* Appointment Table */}

                    <div className="table-responsive">

                        <table className="table table-bordered table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>S.No</th>
                                    <th>Patient</th>
                                    <th>Doctor</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Reason</th>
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
                                            Loading appointments...
                                        </td>
                                    </tr>

                                ) : filteredAppointments.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="text-center text-secondary"
                                        >
                                            No appointments found
                                        </td>
                                    </tr>

                                ) : (

                                    filteredAppointments.map(
                                        (appointment, index) => (

                                            <tr key={appointment._id}>

                                                <td>{index + 1}</td>

                                                <td>
                                                    {appointment.patient?.name ||
                                                     "Patient not found"}
                                                </td>

                                                <td>
                                                    {appointment.doctor?.name ||
                                                     "Doctor not found"}
                                                </td>

                                                <td>
                                                    {new Date(
                                                        appointment.appointmentDate
                                                    ).toLocaleDateString("en-IN", {
                                                        timeZone: "UTC"
                                                    })}
                                                </td>

                                                <td>
                                                    {appointment.appointmentTime}
                                                </td>

                                                <td>
                                                    {appointment.reason}
                                                </td>

                                                <td>

                                                    <span
                                                        className={`badge ${getStatusColor(
                                                            appointment.status
                                                        )}`}
                                                    >
                                                        {appointment.status}
                                                    </span>

                                                </td>

                                                <td>

                                                    <div className="d-flex gap-2">

                                                        <button
                                                            className="btn btn-warning btn-sm"
                                                            onClick={() =>
                                                                handleEdit(appointment)
                                                            }
                                                        >
                                                            <FaEdit /> Edit
                                                        </button>

                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() =>
                                                                handleDelete(appointment._id)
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

export default Appointments;