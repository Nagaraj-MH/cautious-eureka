const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/doctor/appointments
// @desc    Get assigned appointments
// @access  Private (Doctor)
router.get('/appointments', protect, authorize('doctor'), async (req, res) => {
    try {
        // req.user._id is the User ID. The appointment stores doctorId as User ID.
        const appointments = await Appointment.find({ doctorId: req.user._id })
            .populate('patientId', 'name email details')
            .sort({ date: -1 });
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/doctor/appointment/:id
// @desc    Update appointment status/diagnosis
// @access  Private (Doctor)
router.put('/appointment/:id', protect, authorize('doctor'), async (req, res) => {
    const { status, diagnosis, scheduledDate, doctorMessage } = req.body;

    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        if (appointment.doctorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        appointment.status = status || appointment.status;
        appointment.diagnosis = diagnosis || appointment.diagnosis;
        if (scheduledDate) appointment.scheduledDate = scheduledDate;
        if (doctorMessage) appointment.doctorMessage = doctorMessage;

        await appointment.save();

        res.json(appointment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/doctor/stats
// @desc    Get doctor's personal stats
// @access  Private (Doctor)
router.get('/stats', protect, authorize('doctor'), async (req, res) => {
    try {
        const totalAppointments = await Appointment.countDocuments({ doctorId: req.user._id });
        const completedAppointments = await Appointment.countDocuments({ doctorId: req.user._id, status: 'completed' });
        const pendingAppointments = await Appointment.countDocuments({ doctorId: req.user._id, status: 'pending' });

        res.json({
            totalAppointments,
            completedAppointments,
            pendingAppointments
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
