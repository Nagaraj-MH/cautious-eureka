const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const RecommendationHistory = require('../models/RecommendationHistory');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/admin/add-doctor
// @desc    Register a new doctor
// @access  Private (Admin only)
router.post('/add-doctor', protect, authorize('admin'), async (req, res) => {
    const { name, email, password, specialization, experienceYears, successRate, hospital } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 1. Create User
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'doctor'
        });

        // 2. Create Doctor Profile
        const doctor = await Doctor.create({
            userId: user._id,
            specialization,
            experienceYears,
            successRate,
            hospital
        });

        res.status(201).json({ message: 'Doctor created successfully', doctor });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/admin/system-stats
// @desc    Get global analytics
// @access  Private (Admin only)
router.get('/system-stats', protect, authorize('admin'), async (req, res) => {
    try {
        const totalPatients = await User.countDocuments({ role: 'patient' });
        const totalDoctors = await Doctor.countDocuments();
        const totalAppointments = await Appointment.countDocuments();

        // Aggregation for most common symptoms
        const symptomStats = await RecommendationHistory.aggregate([
            { $unwind: "$symptomsProvided" },
            { $group: { _id: "$symptomsProvided", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);

        res.json({
            totalPatients,
            totalDoctors,
            totalAppointments,
            symptomStats
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/admin/pending-doctors
// @desc    Get all doctors waiting for approval
// @access  Private (Admin)
router.get('/pending-doctors', protect, authorize('admin'), async (req, res) => {
    try {
        const pendingUsers = await User.find({ role: 'doctor', status: 'pending' });

        // We need the doctor details too.
        // Since Doctor model refs User, we can find Doctors where userId is in pendingUsers
        const pendingUserIds = pendingUsers.map(u => u._id);

        const verificationList = await Doctor.find({ userId: { $in: pendingUserIds } })
            .populate('userId', 'name email status');

        res.json(verificationList);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/admin/approve-doctor/:id
// @desc    Approve a doctor
// @access  Private (Admin)
router.put('/approve-doctor/:id', protect, authorize('admin'), async (req, res) => {
    try {
        // id is the Doctor Profile ID
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

        const user = await User.findById(doctor.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.status = 'active';
        await user.save();

        doctor.availability = true;
        await doctor.save();

        res.json({ message: 'Doctor approved successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/admin/reject-doctor/:id
// @desc    Reject a doctor
// @access  Private (Admin)
router.put('/reject-doctor/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

        const user = await User.findById(doctor.userId);
        if (user) {
            user.status = 'rejected';
            await user.save();
        }

        res.json({ message: 'Doctor rejected' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/admin/patients
// @desc    Get all patients
// @access  Private (Admin)
router.get('/patients', protect, authorize('admin'), async (req, res) => {
    try {
        const patients = await User.find({ role: 'patient' }).select('-password');
        res.json(patients);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/admin/doctors
// @desc    Get all approved doctors
// @access  Private (Admin)
router.get('/doctors', protect, authorize('admin'), async (req, res) => {
    try {
        const doctors = await Doctor.find().populate('userId', 'name email status');
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/admin/appointments
// @desc    Get all appointments
// @access  Private (Admin)
router.get('/appointments', protect, authorize('admin'), async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .populate('patientId', 'name')
            .populate('doctorId', 'name') // User (Doctor) model
            .sort({ date: -1 });
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});



// @route   DELETE /api/admin/user/:id
// @desc    Delete a user (Patient or Doctor)
// @access  Private (Admin)
router.delete('/user/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // If doctor, remove profile too
        if (user.role === 'doctor') {
            await Doctor.findOneAndDelete({ userId: user._id });
            // Also remove related appointments? (Optional, but good practice)
            // await Appointment.deleteMany({ doctorId: user._id }); 
        } else {
            // If patient, remove related appointments?
            // await Appointment.deleteMany({ patientId: user._id });
        }

        // For now just delete the user
        await User.findByIdAndDelete(req.params.id);

        res.json({ message: 'User removed successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   DELETE /api/admin/appointment/:id
// @desc    Delete an appointment
// @access  Private (Admin)
router.delete('/appointment/:id', protect, authorize('admin'), async (req, res) => {
    try {
        await Appointment.findByIdAndDelete(req.params.id);
        res.json({ message: 'Appointment removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
