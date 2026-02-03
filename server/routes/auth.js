const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { protect } = require('../middleware/auth');

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @route   POST /api/auth/register
// @desc    Register a new user (Patient or Doctor)
// @access  Public
router.post('/register', async (req, res) => {
    // Common fields + Doctor specific fields
    const {
        name, email, password, role, // Common
        age, gender, // Patient
        specialization, experienceYears, successRate, hospital // Doctor
    } = req.body;

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const userRole = role === 'doctor' ? 'doctor' : 'patient';
        // Doctors are pending by default, Patients are active
        const userStatus = userRole === 'doctor' ? 'pending' : 'active';

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: userRole,
            status: userStatus,
            details: userRole === 'patient' ? { age, gender } : {}
        });

        if (userRole === 'doctor') {
            await Doctor.create({
                userId: user._id,
                specialization,
                experienceYears,
                successRate: successRate || 0, // Default 0 if new
                hospital,
                availability: false // Not available until approved
            });

            res.status(201).json({
                message: 'Registration successful. Your account is pending admin approval.',
                pendingApproval: true
            });
        } else {
            // Patient - Login immediately
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                details: user.details,
                token: generateToken(user._id),
            });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/auth/login
// @desc    Auth user & get token
// @access  Public
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await bcrypt.compare(password, user.password))) {
            if (user.status === 'pending') {
                return res.status(403).json({ message: 'Account is pending approval. Please contact Admin.' });
            }
            if (user.status === 'rejected') {
                return res.status(403).json({ message: 'Account request was rejected.' });
            }

            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                details: user.details,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', protect, async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            details: user.details
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
});

module.exports = router;
