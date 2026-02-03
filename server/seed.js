const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const seedData = async () => {
    try {
        await User.deleteMany();
        await Doctor.deleteMany();

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('123456', salt);

        // 1. Create Admin
        await User.create({
            name: 'Super Admin',
            email: 'admin@gmail.com',
            password: hashedPassword,
            role: 'admin'
        });

        console.log('Admin Created');

        // 2. Create Doctors
        const doctorsList = [
            {
                name: 'Dr. John Smith',
                email: 'john@gmail.com',
                spec: 'General Physician',
                exp: 10,
                success: 95,
                hospital: 'City Hospital'
            },
            {
                name: 'Dr. Sarah Connor',
                email: 'sarah@gmail.com',
                spec: 'Cardiologist',
                exp: 15,
                success: 98,
                hospital: 'Heart Care Center'
            },
            {
                name: 'Dr. Emily Rose',
                email: 'emily@gmail.com',
                spec: 'Dermatologist',
                exp: 4,
                success: 88,
                hospital: 'Skin & Glo Clinic'
            },
            {
                name: 'Dr. Mike Ross',
                email: 'mike@gmail.com',
                spec: 'General Physician',
                exp: 3,
                success: 85,
                hospital: 'City Hospital'
            }
        ];

        for (const doc of doctorsList) {
            const user = await User.create({
                name: doc.name,
                email: doc.email,
                password: hashedPassword,
                role: 'doctor'
            });

            await Doctor.create({
                userId: user._id,
                specialization: doc.spec,
                experienceYears: doc.exp,
                successRate: doc.success,
                hospital: doc.hospital
            });
        }

        console.log('Doctors Seeded');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedData();
