const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// Rule 1: Specialization Mapping (Hardcoded as requested)
const SYMPTOM_MAP = {
    'Fever': 'General Physician',
    'Cough': 'General Physician',
    'Headache': 'General Physician',
    'Weakness': 'General Physician',
    'Startling Pain': 'General Physician',

    'Chest Pain': 'Cardiologist',
    'Palpitations': 'Cardiologist',
    'Breathlessness': 'Cardiologist',

    'Skin Rash': 'Dermatologist',
    'Itching': 'Dermatologist',
    'Acne': 'Dermatologist',

    'Blurred Vision': 'Ophthalmologist',
    'Eye Redness': 'Ophthalmologist',

    'Toothache': 'Dentist',
    'Bleeding Gums': 'Dentist',

    'Anxiety': 'Psychiatrist',
    'Depression': 'Psychiatrist'
};

const getSpecializationFromSymptoms = (symptoms) => {
    // Simple logic: Find the most frequent specialization in the symptom list
    const counts = {};
    symptoms.forEach(s => {
        const spec = SYMPTOM_MAP[s];
        if (spec) {
            counts[spec] = (counts[spec] || 0) + 1;
        }
    });

    // Return the one with max occurrence, or default to General Physician
    let maxSpec = 'General Physician';
    let maxCount = 0;
    for (const [spec, count] of Object.entries(counts)) {
        if (count > maxCount) {
            maxCount = count;
            maxSpec = spec;
        }
    }
    return maxSpec;
};

const calculateScore = async (doctor, patientId) => {
    let score = 0;
    let breakdown = {
        specializationScore: 0,
        experienceScore: 0,
        successRateScore: 0,
        historyScore: 0
    };

    // 1. Specialization is already filtered, so this is implicit, but we add it for scoring display
    score += 3;
    breakdown.specializationScore = 3;

    // 2. Experience > 5 years (+2)
    if (doctor.experienceYears > 5) {
        score += 2;
        breakdown.experienceScore = 2;
    }

    // 3. Success Rate > 90% (+2)
    if (doctor.successRate > 90) {
        score += 2;
        breakdown.successRateScore = 2;
    }

    // 4. Patient History (+1)
    // Check if patient has a completed appointment with this doctor
    const history = await Appointment.findOne({
        patientId: patientId,
        doctorId: doctor.userId,
        status: 'completed'
    });

    if (history) {
        score += 1;
        breakdown.historyScore = 1;
    }

    return { total: score, details: breakdown };
};

const recommendDoctor = async (patientId, symptoms) => {
    const targetSpec = getSpecializationFromSymptoms(symptoms);

    // Find candidates
    const candidates = await Doctor.find({
        specialization: targetSpec,
        availability: true
    }).populate('userId', 'name email'); // Populate user details

    if (candidates.length === 0) {
        return null; // No doctor found
    }

    // Score each candidate
    const scoredCandidates = await Promise.all(candidates.map(async (doc) => {
        const { total, details } = await calculateScore(doc, patientId);
        return {
            doctor: doc,
            score: total,
            scoreDetails: details
        };
    }));

    // Sort by Score (Desc), then by Experience (Desc) as tie breaker
    scoredCandidates.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return b.doctor.experienceYears - a.doctor.experienceYears;
    });

    return {
        bestMatch: scoredCandidates[0],
        others: scoredCandidates.slice(1),
        specializationIdentified: targetSpec
    };
};

module.exports = { recommendDoctor, SYMPTOM_MAP };
