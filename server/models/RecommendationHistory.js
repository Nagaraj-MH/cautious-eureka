const mongoose = require('mongoose');

const RecommendationHistorySchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    recommendedDoctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    symptomsProvided: [String],
    scoreDetails: {
        specializationScore: Number,
        experienceScore: Number,
        successRateScore: Number,
        historyScore: Number
    },
    totalScore: Number,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('RecommendationHistory', RecommendationHistorySchema);
