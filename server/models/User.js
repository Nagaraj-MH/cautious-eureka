const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['patient', 'doctor', 'admin'],
    default: 'patient'
  },
  status: {
    type: String,
    enum: ['active', 'pending', 'rejected'],
    default: 'active'
  },
  healthProfile: {
    personal: {
      dob: Date,
      bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'] },
      gender: { type: String, enum: ['Male', 'Female', 'Other'] },
      address: String,
      phone: String,
      emergencyContact: {
        name: String,
        relation: String,
        phone: String
      }
    },
    physical: {
      height: Number, // cm
      weight: Number, // kg
      bmi: Number,
      bmr: Number,
      bloodPressure: String, // e.g., "120/80"
      pulseRate: Number,
      bodyTemp: Number,
      spO2: Number
    },
    lifestyle: {
      smoking: { type: String, enum: ['Never', 'Occasional', 'Regular', 'Heavy'] },
      alcohol: { type: String, enum: ['Never', 'Occasional', 'Regular', 'Heavy'] },
      exercise: { type: String, enum: ['Sedentary', 'Light', 'Moderate', 'Active', 'Very Active'] },
      diet: { type: String, enum: ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Other'] },
      sleepHours: Number,
      stressLevel: { type: String, enum: ['Low', 'Moderate', 'High'] }
    },
    medical: {
      allergies: [String],
      chronicConditions: [String],
      currentMedications: [{
        name: String,
        dosage: String,
        frequency: String
      }],
      pastSurgeries: [{
        procedure: String,
        date: Date
      }],
      familyHistory: [{
        condition: String,
        relation: String
      }]
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', UserSchema);
