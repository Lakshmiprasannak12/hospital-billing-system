const express = require("express");
const Bill = require("../models/Bill");
const Treatment = require("../models/Treatment");
const Medicine = require("../models/Medicine");
const router = express.Router();
router.post("/", async (req, res) => {
    try {
        const { treatment, medicines = [] } = req.body;
        const treatmentData = await Treatment.findById(treatment)
            .populate({
                path: "appointment",
                populate: [
                    { path: "patient" },
                    { path: "doctor" }
                ]
            });
        if (!treatmentData) {
            return res.status(404).json({
                message: "Treatment not found"
            });
        }
        const appointment = treatmentData.appointment;
        if (!appointment || !appointment.patient || !appointment.doctor) {
            return res.status(400).json({
                message: "Patient or doctor details missing"
            });
        }
        const existingBill = await Bill.findOne({ treatment });
        if (existingBill) {
            return res.status(400).json({
                message: "Bill already generated for this treatment"
            });
        }
        const consultationFee = appointment.doctor.fee;
        const treatmentCharge = treatmentData.treatmentCharge;
        let medicineCharge = 0;
        let medicineDetails = [];
        if (!Array.isArray(medicines)) {
            return res.status(400).json({
                message: "Medicines must be an array"
            });
        }
        const selectedMedicines = new Set();
        for (const item of medicines) {
            if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
                return res.status(400).json({
                    message: "Quantity must be a positive integer"
                });
            }
            const medicine = await Medicine.findById(item.medicine);
            if (!medicine) {
                return res.status(404).json({
                    message: "Medicine not found"
                });
            }
            if (selectedMedicines.has(medicine.id)) {
                return res.status(400).json({
                    message: "Select each medicine only once"
                });
            }
            selectedMedicines.add(medicine.id);
            if (medicine.stock < item.quantity) {
                return res.status(400).json({
                    message: "Insufficient medicine stock"
                });
            }
            if (medicine.expiryDate < new Date()) {
                return res.status(400).json({
                    message: "Medicine has expired"
                });
            }
            const amount = medicine.price * item.quantity;
            medicineCharge += amount;
            medicineDetails.push({
                medicine: medicine._id,
                name: medicine.name,
                quantity: item.quantity,
                price: medicine.price,
                amount: amount
            });
        }
        const totalAmount =
            consultationFee +
            treatmentCharge +
            medicineCharge;
        const bill = new Bill({
            invoiceNumber: "INV-" + Date.now(),
            patient: appointment.patient._id,
            doctor: appointment.doctor._id,
            treatment: treatmentData._id,
            medicines: medicineDetails,
            consultationFee,
            treatmentCharge,
            medicineCharge,
            totalAmount
        });
        await bill.save();
        res.status(201).json(bill);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
router.get("/", async (req, res) => {
    try {
        const bills = await Bill.find()
            .populate("patient", "name age phone")
            .populate("doctor", "name specialization")
            .populate("treatment");

        res.json(bills);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
router.get("/:id", async (req, res) => {
    try {
        const bill = await Bill.findById(req.params.id)
            .populate("patient")
            .populate("doctor")
            .populate("treatment");
        if (!bill) {
            return res.status(404).json({
                message: "Bill not found"
            });
        }
        res.json(bill);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
router.delete("/:id", async (req, res) => {
    try {
        const bill = await Bill.findById(req.params.id);
        if (!bill) {
            return res.status(404).json({
                message: "Bill not found"
            });
        }
        if (bill.paymentStatus !== "Unpaid") {
            return res.status(400).json({
                message: "Cannot delete a paid or partially paid bill"
            });
        }
        await bill.deleteOne();
        res.json({
            message: "Bill deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
module.exports = router;