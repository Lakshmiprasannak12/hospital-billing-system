const express = require("express");
const Medicine = require("../models/Medicine");
const router = express.Router();
router.post("/", async (req, res) => {
    try {
        const medicine = new Medicine(req.body);
        await medicine.save();
        res.status(201).json(medicine);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
router.get("/", async (req, res) => {
    try {
        const medicines = await Medicine.find();
        res.json(medicines);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
router.put("/:id", async (req, res) => {
    try {
        const medicine = await Medicine.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );
        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }
        res.json(medicine);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
router.delete("/:id", async (req, res) => {
    try {
        const medicine = await Medicine.findByIdAndDelete(
            req.params.id
        );
        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }
        res.json({
            message: "Medicine deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
module.exports = router;