import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

const DoctorDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [stats, setStats] = useState({});
    const [diagnosisInputs, setDiagnosisInputs] = useState({});
    const [activeTab, setActiveTab] = useState('appointments');

    // Scheduling State
    const [scheduleData, setScheduleData] = useState({}); // { appId: { date: '', msg: '' } }

    const fetchData = async () => {
        const appRes = await axios.get('/doctor/appointments');
        const statsRes = await axios.get('/doctor/stats');
        setAppointments(appRes.data);
        setStats(statsRes.data);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleUpdateScheduleData = (id, field, value) => {
        setScheduleData(prev => ({
            ...prev,
            [id]: { ...prev[id], [field]: value }
        }));
    };

    const handleAccept = async (id) => {
        const data = scheduleData[id] || {};
        if (!data.date) return alert('Please set a date and time for the appointment');

        try {
            await axios.put(`/doctor/appointment/${id}`, {
                status: 'accepted',
                scheduledDate: data.date,
                doctorMessage: data.msg
            });
            fetchData();
            alert(`Appointment accepted and scheduled!`);
        } catch (error) {
            alert('Error updating status');
        }
    };

    const handleReject = async (id) => {
        if (!window.confirm('Are you sure you want to reject this appointment?')) return;
        try {
            await axios.put(`/doctor/appointment/${id}`, { status: 'rejected' });
            fetchData();
        } catch (error) {
            alert('Error updating status');
        }
    };

    const handleComplete = async (id) => {
        const diagnosis = diagnosisInputs[id];
        if (!diagnosis) return alert('Please enter a diagnosis');

        try {
            await axios.put(`/doctor/appointment/${id}`, {
                status: 'completed',
                diagnosis
            });
            fetchData();
            alert('Consultation Completed');
        } catch (error) {
            alert('Error completing');
        }
    };

    // Filter appointments
    const pendingApps = appointments.filter(a => a.status === 'pending');
    const activeApps = appointments.filter(a => a.status === 'accepted');
    const pastApps = appointments.filter(a => ['completed', 'rejected', 'cancelled'].includes(a.status));

    // Chart Data
    const chartData = {
        labels: ['Total', 'Completed', 'Pending'],
        datasets: [
            {
                label: 'My Appointments Stats',
                data: [stats.totalAppointments, stats.completedAppointments, stats.pendingAppointments],
                backgroundColor: ['rgba(54, 162, 235, 0.5)', 'rgba(75, 192, 192, 0.5)', 'rgba(255, 206, 86, 0.5)'],
            }
        ]
    };

    return (
        <div className="container">
            <div className="flex-between" style={{ marginBottom: '20px' }}>
                <h2>Doctor Dashboard - {user.name}</h2>
                <div>
                    <button
                        className={`btn ${activeTab === 'appointments' ? '' : 'btn-outline'}`}
                        style={{ marginRight: '10px' }}
                        onClick={() => setActiveTab('appointments')}
                    >
                        📋 My Appointments
                    </button>
                    <button
                        className={`btn ${activeTab === 'analytics' ? '' : 'btn-outline'}`}
                        onClick={() => setActiveTab('analytics')}
                    >
                        📊 Analytics & History
                    </button>
                </div>
            </div>

            {activeTab === 'appointments' && (
                <>
                    {/* Action Required: Pending */}
                    {pendingApps.length > 0 && (
                        <div style={{ marginBottom: '30px' }}>
                            <h3 style={{ color: 'var(--warning)' }}>⚠️ Pending Requests</h3>
                            {pendingApps.map(app => (
                                <div key={app._id} className="card" style={{ borderLeft: '5px solid orange' }}>
                                    <div className="flex-between" style={{ alignItems: 'flex-start' }}>
                                        <div>
                                            <h4>
                                                {app.patientId.name}
                                                <button
                                                    className="btn btn-sm btn-outline ml-2"
                                                    style={{ marginLeft: '10px', fontSize: '0.7rem', padding: '2px 8px' }}
                                                    onClick={() => navigate(`/patient-profile/${app.patientId._id}`)}
                                                >
                                                    View Health
                                                </button>
                                            </h4>
                                            <p>Symptoms: {app.symptoms.join(', ')}</p>
                                            <p style={{ fontSize: '0.8rem', color: '#888' }}>Requested: {new Date(app.date).toLocaleString()}</p>
                                        </div>
                                        <div style={{ minWidth: '350px' }}>
                                            <label style={{ fontSize: '0.8rem' }}><strong>Set Appointment Time:</strong></label>
                                            <input
                                                type="datetime-local"
                                                className="form-control"
                                                style={{ marginBottom: '10px' }}
                                                onChange={e => handleUpdateScheduleData(app._id, 'date', e.target.value)}
                                            />

                                            <label style={{ fontSize: '0.8rem' }}><strong>Message to Patient (Dos & Donts):</strong></label>
                                            <textarea
                                                className="form-control"
                                                rows="2"
                                                placeholder="e.g., Fasting required, Bring reports..."
                                                style={{ marginBottom: '10px' }}
                                                onChange={e => handleUpdateScheduleData(app._id, 'msg', e.target.value)}
                                            />

                                            <div style={{ textAlign: 'right' }}>
                                                <button onClick={() => handleAccept(app._id)} className="btn btn-success" style={{ marginRight: '10px' }}>Accept & Schedule</button>
                                                <button onClick={() => handleReject(app._id)} className="btn btn-danger">Reject</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Action Required: Accepted */}
                    <h3 style={{ color: 'var(--primary)' }}>🕑 Upcoming / In-Progress</h3>
                    {activeApps.length === 0 ? <p>No active appointments.</p> : (
                        <div>
                            {activeApps.map(app => (
                                <div key={app._id} className="card" style={{ borderLeft: '5px solid var(--primary)' }}>
                                    <div className="flex-between">
                                        <div>
                                            <h4>
                                                {app.patientId.name} <small>({app.patientId.details?.age} yrs)</small>
                                                <button
                                                    className="btn btn-sm btn-outline ml-2"
                                                    style={{ marginLeft: '10px', fontSize: '0.7rem', padding: '2px 8px' }}
                                                    onClick={() => navigate(`/patient-profile/${app.patientId._id}`)}
                                                >
                                                    View Health
                                                </button>
                                            </h4>
                                            <p><strong>Scheduled:</strong> {app.scheduledDate ? new Date(app.scheduledDate).toLocaleString() : 'Not set'}</p>
                                            <p><strong>Note:</strong> {app.doctorMessage || 'None'}</p>
                                            <p>Symptoms: {app.symptoms.join(', ')}</p>
                                        </div>
                                        <div style={{ minWidth: '350px' }}>
                                            <label style={{ fontSize: '0.9rem', marginBottom: '5px', display: 'block' }}><strong>Final Diagnosis/Prescription:</strong></label>
                                            <textarea
                                                className="form-control"
                                                rows="2"
                                                placeholder="Enter treatment details to close case..."
                                                style={{ marginBottom: '10px' }}
                                                value={diagnosisInputs[app._id] || ''}
                                                onChange={(e) => setDiagnosisInputs({ ...diagnosisInputs, [app._id]: e.target.value })}
                                            />
                                            <button onClick={() => handleComplete(app._id)} className="btn btn-success btn-block">Complete Consultation</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            {activeTab === 'analytics' && (
                <div className="dashboard-layout" style={{ gap: '30px' }}>
                    <div className="card">
                        <h3>My Performance</h3>
                        <Bar data={chartData} />
                    </div>

                    <div className="card">
                        <h3>Patient History Log</h3>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', borderBottom: '2px solid #eee' }}>
                                    <th style={{ padding: '10px' }}>Date</th>
                                    <th style={{ padding: '10px' }}>Patient</th>
                                    <th style={{ padding: '10px' }}>Status</th>
                                    <th style={{ padding: '10px' }}>Outcome</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pastApps.map(app => (
                                    <tr key={app._id} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '10px' }}>{new Date(app.date).toLocaleDateString()}</td>
                                        <td style={{ padding: '10px' }}>{app.patientId.name}</td>
                                        <td style={{ padding: '10px' }}>
                                            <span className={`badge badge-${app.status === 'completed' ? 'success' : 'danger'}`}>
                                                {app.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td style={{ padding: '10px' }}>{app.diagnosis || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

        </div>
    );
};

export default DoctorDashboard;
