const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Refers to the User (Doctor)
        required: true
    },
    doctorProfileId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor', // Explicit reference to Doctor profile if needed
        required: true
    },
    symptoms: {
        type: [String],
        required: true
    },
    diagnosis: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
        default: 'pending'
    },
    doctorMessage: {
        type: String,
        default: ''
    },
    scheduledDate: {
        type: Date
    },
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Appointment', AppointmentSchema);
