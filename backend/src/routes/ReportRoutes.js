const express = require("express");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const Treatment = require("../models/Treatment");
const Medicine = require("../models/Medicine");
const Bill = require("../models/Bill");
const Payment = require("../models/Payment");
const router = express.Router();
router.get("/dashboard", async (req, res) => {
    try {
        const totalPatients = await Patient.countDocuments();
        const totalDoctors = await Doctor.countDocuments();
        const totalAppointments = await Appointment.countDocuments();
        const totalTreatments = await Treatment.countDocuments();
        const totalMedicines = await Medicine.countDocuments();
        const totalBills = await Bill.countDocuments();
        const paidBills = await Bill.countDocuments({
            paymentStatus: "Paid"
        });
        const unpaidBills = await Bill.countDocuments({
            paymentStatus: "Unpaid"
        });
        const partialBills = await Bill.countDocuments({
            paymentStatus: "Partial"
        });
        const bills = await Bill.find();
        const payments = await Payment.find();
        const totalBillAmount = bills.reduce(
            (sum, bill) => sum + bill.totalAmount, 0
        );
        const totalRevenue = payments.reduce(
            (sum, payment) => sum + payment.amount, 0
        );
        const pendingAmount = Number(
            (totalBillAmount - totalRevenue).toFixed(2)
        );
        res.json({
            totalPatients,
            totalDoctors,
            totalAppointments,
            totalTreatments,
            totalMedicines,
            totalBills,
            paidBills,
            unpaidBills,
            partialBills,
            totalBillAmount,
            totalRevenue,
            pendingAmount
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
router.get("/appointments", async (req, res) => {
    try {
        const pending = await Appointment.countDocuments({
            status: "Pending"
        });
        const completed = await Appointment.countDocuments({
            status: "Completed"
        });
        const cancelled = await Appointment.countDocuments({
            status: "Cancelled"
        });
        res.json({
            pending,
            completed,
            cancelled
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
router.get("/pharmacy", async (req, res) => {
    try {
        const lowStock = await Medicine.find({
            stock: { $lte: 10 }
        });
        const expiredMedicines = await Medicine.find({
         expiryDate: { $lt: new Date() }
        });
        res.json({
            lowStockCount: lowStock.length,
            expiredCount: expiredMedicines.length,
            lowStock,
            expiredMedicines
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
router.get("/payments", async (req, res) => {
    try {
        const payments = await Payment.find();
        let cash = 0;
        let card = 0;
        let upi = 0;
        payments.forEach(payment => {
            if (payment.paymentMethod === "Cash") {
                cash += payment.amount;
            } else if (payment.paymentMethod === "Card") {
                card += payment.amount;
            } else if (payment.paymentMethod === "UPI") {
                upi += payment.amount;
            }
        });
        res.json({
            cash,
            card,
            upi,
            totalRevenue: cash + card + upi
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
module.exports = router;