const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    specialization: {
        type: String,
        required: true
    },
    experienceYears: {
        type: Number,
        required: true
    },
    successRate: {
        type: Number,
        default: 0
    },
    hospital: {
        type: String,
        required: true
    },
    availability: {
        type: Boolean,
        default: true
    }
});

module.exports = mongoose.model('Doctor', DoctorSchema);
