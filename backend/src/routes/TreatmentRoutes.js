const express = require("express");
const Treatment = require("../models/Treatment");
const Appointment = require("../models/Appointment");
const router = express.Router();
router.post("/", async (req, res) => {
    try {
        const appointment = await Appointment.findById(
            req.body.appointment
        );
        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }
        if (appointment.status !== "Completed") {
            return res.status(400).json({
                message: "Appointment is not completed"
            });
        }
        const treatment = new Treatment(req.body);
        await treatment.save();
        res.status(201).json(treatment);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
router.get("/", async (req, res) => {
    try {
        const treatments = await Treatment.find()
            .populate({
                path: "appointment",
                populate: [
                    {
                        path: "patient",
                        select: "name age"
                    },
                    {
                        path: "doctor",
                        select: "name specialization fee"
                    }
                ]
            });
        res.json(treatments);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
router.put("/:id", async (req, res) => {
    try {
        const treatment = await Treatment.findById(
            req.params.id
        );
        if (!treatment) {
            return res.status(404).json({
                message: "Treatment not found"
            });
        }
        const fields = [
            "diagnosis",
            "treatment",
            "prescription",
            "treatmentCharge"
        ];
        fields.forEach(field => {
            if (req.body[field] !== undefined) {
                treatment[field] = req.body[field];
            }
        });
        await treatment.save();
        res.json(treatment);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
router.delete("/:id", async (req, res) => {
    try {
        const treatment =
            await Treatment.findByIdAndDelete(
                req.params.id
            );
        if (!treatment) {
            return res.status(404).json({
                message: "Treatment not found"
            });
        }
        res.json({
            message: "Treatment deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
module.exports = router;