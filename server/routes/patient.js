const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { protect } = require('../middleware/auth');

// @desc    Get current patient profile
// @route   GET /api/patient/profile
// @access  Private (Patient only)
router.get('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user.healthProfile || {});
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @desc    Get specific patient profile by ID
// @route   GET /api/patient/:id/profile
// @access  Private (Doctor/Admin)
router.get('/:id/profile', protect, async (req, res) => {
    try {
        // Check permissions: Must be doctor, admin, or the patient themselves
        if (req.user.role === 'patient' && req.user.id !== req.params.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).json({ message: 'Patient not found' });

        res.json(user.healthProfile || {});
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @desc    Update patient profile
// @route   PUT /api/patient/profile
// @access  Private (Patient only)
router.put('/profile', protect, async (req, res) => {
    const { personal, physical, lifestyle, medical } = req.body;

    try {
        const user = await User.findById(req.user.id);

        if (user) {
            // Initialize healthProfile if it doesn't exist (though schema default should handle this, safer to be sure)
            if (!user.healthProfile) user.healthProfile = {};
            if (!user.healthProfile.personal) user.healthProfile.personal = {};
            if (!user.healthProfile.physical) user.healthProfile.physical = {};
            if (!user.healthProfile.lifestyle) user.healthProfile.lifestyle = {};
            if (!user.healthProfile.medical) user.healthProfile.medical = {};

            // Merge existing data with updates
            if (personal) user.healthProfile.personal = { ...user.healthProfile.personal, ...personal };
            if (physical) user.healthProfile.physical = { ...user.healthProfile.physical, ...physical };
            if (lifestyle) user.healthProfile.lifestyle = { ...user.healthProfile.lifestyle, ...lifestyle };
            if (medical) user.healthProfile.medical = { ...user.healthProfile.medical, ...medical };

            user.healthProfile.lastUpdated = Date.now();

            // Recalculate BMI if height and weight are present
            if (user.healthProfile.physical.height && user.healthProfile.physical.weight) {
                const heightM = user.healthProfile.physical.height / 100;
                user.healthProfile.physical.bmi = (user.healthProfile.physical.weight / (heightM * heightM)).toFixed(1);
            }

            await user.save();
            res.json(user.healthProfile);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @desc    Get list of symptoms
// @route   GET /api/patient/symptoms-list
// @access  Public
router.get('/symptoms-list', async (req, res) => {
    // Hardcoded list for now, ideally could come from DB or analysis service
    const symptoms = [
        'Fever', 'Cough', 'Headache', 'Fatigue', 'Sore Throat',
        'Body Ache', 'Chest Pain', 'Shortness of Breath', 'Nausea',
        'Stomach Pain', 'Skin Rash', 'Blurry Vision', 'Anxiety', 'Depression'
    ];
    res.json(symptoms);
});

// @desc    Get doctor recommendation based on symptoms
// @route   POST /api/patient/recommend
// @access  Private
router.post('/recommend', protect, async (req, res) => {
    const { symptoms } = req.body;

    if (!symptoms || symptoms.length === 0) {
        return res.status(400).json({ message: 'No symptoms provided' });
    }

    try {
        // Fetch all doctors with their profiles
        const doctors = await Doctor.find().populate('userId', 'name email');

        if (doctors.length === 0) {
            return res.status(404).json({ message: 'No doctors found' });
        }

        // Simple Rule-Based Scoring Engine
        // In a real app, this would be more complex or AI-driven
        const scoredDoctors = doctors.map(doc => {
            let score = 0;
            const details = { specializationScore: 0, experienceScore: 0, successRateScore: 0, historyScore: 0 };

            // 1. Specialization Matching (Basic keyword mapping)
            const specMap = {
                'Cardiologist': ['Chest Pain', 'Shortness of Breath', 'Palpitations'],
                'Dermatologist': ['Skin Rash', 'Itching', 'Hair Loss'],
                'General Physician': ['Fever', 'Cough', 'Headache', 'Fatigue', 'Body Ache'],
                'Neurologist': ['Headache', 'Migraine', 'Seizures'],
                'Psychiatrist': ['Anxiety', 'Depression', 'Insomnia'],
                'Gastroenterologist': ['Stomach Pain', 'Nausea', 'Vomiting'],
                'Orthopedic': ['Joint Pain', 'Back Pain']
            };

            const relevantSymptoms = specMap[doc.specialization] || [];
            const matchCount = symptoms.filter(s => relevantSymptoms.includes(s)).length;

            if (matchCount > 0) {
                // High weight for specialization match
                const points = matchCount * 10;
                score += points;
                details.specializationScore = points;
            } else if (doc.specialization === 'General Physician') {
                // Fallback score for GP
                score += 5;
                details.specializationScore = 5;
            }

            // 2. Experience Score (1 point per 2 years, capped at 10)
            const expPoints = Math.min(Math.floor(doc.experienceYears / 2), 10);
            score += expPoints;
            details.experienceScore = expPoints;

            // 3. Success Rate Score (Scale 0-10)
            const successPoints = Math.round(doc.successRate / 10);
            score += successPoints;
            details.successRateScore = successPoints;

            return { doctor: doc, score, details };
        });

        // Sort by score descending
        scoredDoctors.sort((a, b) => b.score - a.score);

        const bestMatch = scoredDoctors[0];

        res.json({
            bestMatch: {
                doctor: bestMatch.doctor,
                score: bestMatch.score,
                scoreDetails: bestMatch.details
            },
            alternatives: scoredDoctors.slice(1, 4).map(d => d.doctor)
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @desc    Book appointment from recommendation
// @route   POST /api/patient/book
// @access  Private
router.post('/book', protect, async (req, res) => {
    const { doctorProfileId, symptoms } = req.body;

    try {
        const doctorProfile = await Doctor.findById(doctorProfileId);
        if (!doctorProfile) {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        const newAppointment = new Appointment({
            patientId: req.user.id,
            doctorId: doctorProfile.userId, // User ID of the doctor
            doctorProfileId: doctorProfile._id,
            symptoms: symptoms,
            date: Date.now(),
            status: 'pending'
        });

        const appointment = await newAppointment.save();
        res.json(appointment);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @desc    Get patient appointments
// @route   GET /api/patient/appointments
// @access  Private
router.get('/appointments', protect, async (req, res) => {
    try {
        const appointments = await Appointment.find({ patientId: req.user.id })
            .populate('doctorProfileId')
            .populate('doctorId', 'name email') // Populate doctor user details
            .sort({ date: -1 });

        res.json(appointments);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @desc    Search doctors
// @route   GET /api/patient/search
// @access  Public
router.get('/search', async (req, res) => {
    try {
        const { specialization } = req.query;
        let query = {};

        if (specialization) {
            query.specialization = specialization;
        }

        const doctors = await Doctor.find(query).populate('userId', 'name email');
        res.json(doctors);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
