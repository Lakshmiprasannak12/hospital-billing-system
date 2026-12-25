const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./src/config/db");
const patientRoutes = require("./src/routes/patientRoutes");
const doctorRoutes = require("./src/routes/DoctorRoutes");
const appointmentRoutes = require("./src/routes/AppointmentRoutes");
const treatmentRoutes = require("./src/routes/TreatmentRoutes");
const medicineRoutes = require("./src/routes/MedicineRoutes");
const billRoutes = require("./src/routes/BillRoutes");
const paymentRoutes = require("./src/routes/paymentRoutes");
const reportRoutes = require("./src/routes/ReportRoutes");
const authRoutes = require("./src/routes/AuthRoutes");
const authMiddleware = require( "./src/middleware/authMiddleware");
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/patients", authMiddleware, patientRoutes);
app.use("/api/doctors", authMiddleware, doctorRoutes);
app.use("/api/appointments", authMiddleware, appointmentRoutes);
app.use("/api/treatments", authMiddleware, treatmentRoutes);
app.use("/api/medicines", authMiddleware, medicineRoutes);
app.use("/api/bills", authMiddleware, billRoutes);
app.use("/api/payments", authMiddleware, paymentRoutes);
app.use("/api/reports", authMiddleware, reportRoutes);
app.get("/", (req, res) => {
    res.send("Hospital Billing System Backend");
});
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});