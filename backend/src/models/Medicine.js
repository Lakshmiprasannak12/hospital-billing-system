const mongoose = require("mongoose");
const medicineSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    manufacturer: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isInteger
    },
    expiryDate: {
        type: Date,
        required: true
    },
    addedDate: {
        type: Date,
        default: Date.now
    }
});
module.exports = mongoose.model("Medicine", medicineSchema);