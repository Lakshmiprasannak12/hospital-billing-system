const mongoose = require("mongoose");
const paymentSchema = new mongoose.Schema({
    bill: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Bill",
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0.01
    },
    paymentMethod: {
        type: String,
        enum: ["Cash", "Card", "UPI"],
        required: true
    },
    paymentDate: {
        type: Date,
        default: Date.now
    }
});
module.exports = mongoose.model("Payment", paymentSchema);