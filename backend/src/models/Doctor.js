const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    specialization: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    fee: {
        type: Number,
        required: true,
        min: 0
    },
    availability: {
        type: String,
        enum: ["Available", "Unavailable"],
        default: "Available"
    }
});

module.exports = mongoose.model("Doctor", doctorSchema);