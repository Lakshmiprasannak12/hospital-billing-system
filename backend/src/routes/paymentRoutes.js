const express = require("express");
const Payment = require("../models/Payment");
const Bill = require("../models/Bill");
const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const { bill, amount, paymentMethod } = req.body;

        const billData = await Bill.findById(bill);

        if (!billData) {
            return res.status(404).json({
                message: "Bill not found"
            });
        }

        if (typeof amount !== "number" ||
            !Number.isFinite(amount) ||
            amount <= 0) {
            return res.status(400).json({
                message: "Enter a valid payment amount"
            });
        }
        if (!["Cash", "Card", "UPI"].includes(paymentMethod)) {
            return res.status(400).json({
                message: "Invalid payment method"
            });
        }
        const payments = await Payment.find({ bill });
        const totalPaid = payments.reduce(
            (sum, payment) => sum + payment.amount, 0
        );
        const balance = Number(
            (billData.totalAmount - totalPaid).toFixed(2)
        );
        if (balance <= 0) {
            return res.status(400).json({
                message: "Bill is already fully paid"
            });
        }
        if (amount > balance) {
            return res.status(400).json({
                message: "Payment exceeds remaining balance",
                remainingBalance: balance
            });
        }
        const payment = new Payment({
            bill,
            amount,
            paymentMethod
        });
        await payment.save();
        const newTotalPaid = Number(
            (totalPaid + amount).toFixed(2)
        );
        const remainingBalance = Number(
            (billData.totalAmount - newTotalPaid).toFixed(2)
        );
        if (remainingBalance === 0) {
            billData.paymentStatus = "Paid";
        } else {
            billData.paymentStatus = "Partial";
        }
        await billData.save();
        res.status(201).json({
            message: "Payment successful",
            payment,
            totalAmount: billData.totalAmount,
            totalPaid: newTotalPaid,
            remainingBalance,
            paymentStatus: billData.paymentStatus
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
router.get("/", async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate("bill", "invoiceNumber totalAmount paymentStatus");
        res.json(payments);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
router.get("/bill/:id", async (req, res) => {
    try {
        const bill = await Bill.findById(req.params.id);
        if (!bill) {
            return res.status(404).json({
                message: "Bill not found"
            });
        }
        const payments = await Payment.find({
            bill: req.params.id
        });
        const totalPaid = Number(payments.reduce(
            (sum, payment) => sum + payment.amount, 0
        ).toFixed(2));
        const remainingBalance = Number(
            (bill.totalAmount - totalPaid).toFixed(2)
        );
        res.json({
            invoiceNumber: bill.invoiceNumber,
            totalAmount: bill.totalAmount,
            totalPaid,
            remainingBalance,
            paymentStatus: bill.paymentStatus,
            payments
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
router.get("/:id", async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate("bill");

        if (!payment) {
            return res.status(404).json({
                message: "Payment not found"
            });
        }

        res.json(payment);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
module.exports = router;