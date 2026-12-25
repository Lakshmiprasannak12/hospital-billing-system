const express = require("express");
const Patient = require("../models/Patient");
const router = express.Router();
router.post("/", async (req, res) => {
    try {
        const patient = new Patient(req.body);
        await patient.save();
        res.status(201).json(patient);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});
router.get("/", async (req, res) => {
    try {
        const patients = await Patient.find();
        res.json(patients);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
router.put("/:id", async (req, res) => {
    try {
        const patient = await Patient.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!patient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }
        res.json(patient);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});
router.delete("/:id", async (req, res) => {
    try {
        const patient = await Patient.findByIdAndDelete(
            req.params.id
        );
        if (!patient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }
        res.json({
            message: "Patient deleted successfully"
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});
module.exports = router;