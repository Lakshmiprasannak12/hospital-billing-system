const mongoose = require("mongoose");
const patientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true
    },
    gender: {
        type: String,
        enum: ["Male", "Female", "Other"],
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    disease: {
        type: String,
        required: true
    },
    registeredDate: {
        type: Date,
        default: Date.now
    }
});
module.exports = mongoose.model("Patient", patientSchema);