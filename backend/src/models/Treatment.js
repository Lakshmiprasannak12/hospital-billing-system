const mongoose = require("mongoose");
const treatmentSchema = new mongoose.Schema({
    appointment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Appointment",
        required: true
    },
    diagnosis: {
        type: String,
        required: true
    },
    treatment: {
        type: String,
        required: true
    },
    prescription: {
        type: String,
        required: true
    },
    treatmentCharge: {
        type: Number,
        required: true,
        min: 0
    },
    treatmentDate: {
        type: Date,
        default: Date.now
    }
});
module.exports = mongoose.model("Treatment", treatmentSchema);