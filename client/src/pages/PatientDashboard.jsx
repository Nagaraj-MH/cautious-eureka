import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import DoctorRecommendation from '../components/DoctorRecommendation';
import DoctorSearch from '../components/DoctorSearch';

const PatientDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('recommend');
    const [appointments, setAppointments] = useState([]);

    useEffect(() => {
        if (activeTab === 'history') {
            axios.get('/patient/appointments').then(res => setAppointments(res.data));
        }
    }, [activeTab]);

    return (
        <div className="dashboard-layout">
            <aside className="sidebar">
                <h3 style={{ marginBottom: '20px' }}>Patient Menu</h3>
                <button
                    className={`btn btn-block ${activeTab === 'recommend' ? '' : 'btn-outline'}`}
                    style={{ marginBottom: '10px' }}
                    onClick={() => setActiveTab('recommend')}
                >
                    🤖 AI Recommendation
                </button>
                <button
                    className={`btn btn-block ${activeTab === 'search' ? '' : 'btn-outline'}`}
                    style={{ marginBottom: '10px' }}
                    onClick={() => setActiveTab('search')}
                >
                    🔍 Find Doctor
                </button>
                <button
                    className={`btn btn-block ${activeTab === 'history' ? '' : 'btn-outline'}`}
                    onClick={() => setActiveTab('history')}
                >
                    📅 My Appointments
                </button>
                <button
                    className="btn btn-block btn-outline"
                    style={{ marginBottom: '10px', marginTop: '10px', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                    onClick={() => navigate('/health-profile')}
                >
                    ❤️ My Health Profile
                </button>

                <div style={{ marginTop: '50px', padding: '15px', background: '#f8f9fa', borderRadius: '5px' }}>
                    <h4>My Profile</h4>
                    <p><strong>{user.name}</strong></p>
                    <p>Age: {user.details?.age}</p>
                </div>
            </aside>

            <main className="main-content">
                {activeTab === 'recommend' && <DoctorRecommendation />}
                {activeTab === 'search' && <DoctorSearch />}

                {activeTab === 'history' && (
                    <div>
                        <h2>My Appointments</h2>
                        {appointments.length === 0 ? <p>No history found.</p> : (
                            <div className="grid-1">
                                {appointments.map(app => (
                                    <div key={app._id} className="card flex-between"
                                        style={{ borderLeft: app.status === 'accepted' ? '5px solid var(--primary)' : 'none' }}>
                                        <div>
                                            <h4>{app.doctorProfileId.userId.name}</h4>
                                            <span className="badge">{app.doctorProfileId.specialization}</span>
                                            <p>Symptoms: {app.symptoms.join(', ')}</p>
                                            <p style={{ fontSize: '0.8rem', color: '#888' }}>Requested: {new Date(app.date).toLocaleDateString()}</p>

                                            {/* New Info */}
                                            {app.scheduledDate && (
                                                <div style={{ marginTop: '10px', padding: '10px', background: '#eef', borderRadius: '5px' }}>
                                                    <p style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
                                                        📅 Scheduled: {new Date(app.scheduledDate).toLocaleString()}
                                                    </p>
                                                    {app.doctorMessage && (
                                                        <p style={{ fontStyle: 'italic', marginTop: '5px' }}>
                                                            "⚠️ {app.doctorMessage}"
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <span className={`badge badge-${app.status === 'completed' ? 'success' :
                                                app.status === 'accepted' ? 'primary' :
                                                    app.status === 'rejected' ? 'danger' : 'warning'
                                                }`}>
                                                {app.status.toUpperCase()}
                                            </span>
                                            {app.diagnosis && (
                                                <p style={{ marginTop: '5px', color: 'green' }}><strong>Dx:</strong> {app.diagnosis}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default PatientDashboard;
