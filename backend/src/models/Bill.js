const mongoose = require("mongoose");
const billSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        required: true,
        unique: true
    },
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Patient",
        required: true
    },
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Doctor",
        required: true
    },
    treatment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Treatment",
        required: true,
        unique: true
    },
    medicines: [
        {
            medicine: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Medicine",
                required: true
            },
            name: String,
            quantity: {
                type: Number,
                required: true,
                min: 1,
                validate: Number.isInteger
            },
            price: Number,
            amount: Number
        }
    ],
    consultationFee: {
        type: Number,
        required: true
    },
    treatmentCharge: {
        type: Number,
        required: true
    },
    medicineCharge: {
        type: Number,
        default: 0
    },
    totalAmount: {
        type: Number,
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ["Unpaid", "Paid", "Partial"],
        default: "Unpaid"
    },
    billDate: {
        type: Date,
        default: Date.now
    }
});
module.exports = mongoose.model("Bill", billSchema);