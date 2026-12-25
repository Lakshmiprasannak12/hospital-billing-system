const express = require("express");
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const router = express.Router();
router.post("/", async (req, res) => {
    try {
        const patient = await Patient.findById(
            req.body.patient
        );
        if (!patient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }
        const doctor = await Doctor.findById(
            req.body.doctor
        );
        if (!doctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }
        if (doctor.availability === "Unavailable") {
            return res.status(400).json({
                message: "Doctor is unavailable"
            });
        }
        const appointment = new Appointment(req.body);
        await appointment.save();
        res.status(201).json(appointment);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
router.get("/", async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .populate("patient", "name age phone")
            .populate("doctor", "name specialization fee");
        res.json(appointments);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
router.put("/:id", async (req, res) => {
    try {
        const appointment = await Appointment.findById(
            req.params.id
        );
        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }
        if (req.body.appointmentDate !== undefined) {
            appointment.appointmentDate =
                req.body.appointmentDate;
        }
        if (req.body.appointmentTime !== undefined) {
            appointment.appointmentTime =
                req.body.appointmentTime;
        }
        if (req.body.reason !== undefined) {
            appointment.reason = req.body.reason;
        }
        if (req.body.status !== undefined) {
            appointment.status = req.body.status;
        }
        await appointment.save();
        res.json(appointment);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
router.delete("/:id", async (req, res) => {
    try {
        const appointment =
            await Appointment.findByIdAndDelete(
                req.params.id
            );
        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }
        res.json({
            message: "Appointment deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
module.exports = router;