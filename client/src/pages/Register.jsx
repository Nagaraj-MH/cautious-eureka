import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Register = () => {
    const [role, setRole] = useState('patient');
    const [formData, setFormData] = useState({
        name: '', email: '', password: '',
        age: '', gender: 'Male', // Patient fields
        specialization: 'General Physician', experienceYears: '', successRate: '', hospital: '', availability: 'Yes' // Doctor fields
    });
    const [error, setError] = useState('');
    const [pendingMsg, setPendingMsg] = useState('');

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setPendingMsg('');

        try {
            // Construct payload based on role
            const payload = {
                ...formData,
                role,
                // Ensure numbers are numbers
                age: role === 'patient' ? Number(formData.age) : undefined,
                experienceYears: role === 'doctor' ? Number(formData.experienceYears) : undefined,
                successRate: role === 'doctor' ? Number(formData.successRate) : undefined,
            };

            const res = await axios.post('/auth/register', payload);

            if (role === 'doctor' || res.data.pendingApproval) {
                // Force pending state for doctors
                setPendingMsg(res.data.message || 'Registration successful. Waiting for Admin Approval.');
            } else {
                // Patient Flow
                localStorage.setItem('token', res.data.token);
                window.location.href = '/patient-dashboard';
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    if (pendingMsg) {
        return (
            <div className="flex-center" style={{ minHeight: '80vh' }}>
                <div className="card" style={{ width: '500px', textAlign: 'center', padding: '40px' }}>
                    <h2 style={{ color: 'var(--success)', marginBottom: '20px' }}>✅ Registration Successful</h2>
                    <p style={{ fontSize: '1.2rem', marginBottom: '30px' }}>{pendingMsg}</p>
                    <div className="badge badge-warning" style={{ fontSize: '1rem', padding: '10px', marginBottom: '20px' }}>
                        Status: Pending Approval
                    </div>
                    <p>Please wait for the administrator to activate your account.</p>
                    <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ marginTop: '20px' }}>Go to Login</button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-center" style={{ minHeight: '80vh', padding: '20px 0' }}>
            <div className="card" style={{ width: '600px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Create Account</h2>

                {/* Role Selection Dropdown */}
                <div className="form-group">
                    <label style={{ fontSize: '1.2rem' }}>Register As:</label>
                    <select
                        className="form-control"
                        style={{ fontSize: '1.1rem', padding: '10px', border: '2px solid var(--primary)' }}
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                    >
                        <option value="patient">👤 Patient</option>
                        <option value="doctor">👨‍⚕️ Doctor</option>
                    </select>
                </div>

                <hr style={{ margin: '20px 0', border: '0', borderTop: '1px solid #eee' }} />

                {error && <div className="badge badge-danger" style={{ display: 'block', marginBottom: '15px' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    {/* Common Fields */}
                    <div className="form-group">
                        <label>Full Name</label>
                        <input
                            type="text" className="form-control" required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email" className="form-control" required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password" className="form-control" required
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>

                    {/* Conditional Fields */}
                    {role === 'patient' ? (
                        <div className="grid-2">
                            <div className="form-group">
                                <label>Age</label>
                                <input
                                    type="number" className="form-control" required
                                    value={formData.age}
                                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Gender</label>
                                <select
                                    className="form-control"
                                    value={formData.gender}
                                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                >
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="badge badge-info" style={{ background: '#e3f2fd', color: '#0d47a1', display: 'block', marginBottom: '15px' }}>
                                ℹ️ Doctor accounts require admin approval before login.
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label>Specialization</label>
                                    <select
                                        className="form-control"
                                        value={formData.specialization}
                                        onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                                    >
                                        <option>General Physician</option>
                                        <option>Cardiologist</option>
                                        <option>Dermatologist</option>
                                        <option>Dentist</option>
                                        <option>Psychiatrist</option>
                                        <option>Ophthalmologist</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Hospital</label>
                                    <input
                                        type="text" className="form-control" required
                                        placeholder="Hospital Name"
                                        value={formData.hospital}
                                        onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label>Experience (Years)</label>
                                    <input
                                        type="number" className="form-control" required
                                        value={formData.experienceYears}
                                        onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Success Rate (%)</label>
                                    <input
                                        type="number" className="form-control"
                                        value={formData.successRate}
                                        onChange={(e) => setFormData({ ...formData, successRate: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Available for Assignments?</label>
                                <select
                                    className="form-control"
                                    value={formData.availability}
                                    onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                                >
                                    <option value="Yes">Yes</option>
                                    <option value="No">No</option>
                                </select>
                            </div>
                        </>
                    )}

                    <button type="submit" className="btn btn-block" style={{ marginTop: '20px' }}>
                        {role === 'patient' ? 'Register and Login' : 'Submit Application'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Register;
