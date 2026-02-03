import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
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

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [pendingDoctors, setPendingDoctors] = useState([]);

    // Data for lists
    const [listData, setListData] = useState([]);
    const [loading, setLoading] = useState(false);

    // Fetch stats and refresh
    const fetchStats = async () => {
        try {
            const res = await axios.get('/admin/system-stats');
            setStats(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchPending = async () => {
        try {
            const res = await axios.get('/admin/pending-doctors');
            setPendingDoctors(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchList = async (type) => {
        setLoading(true);
        setListData([]);
        try {
            let url = '';
            if (type === 'patients') url = '/admin/patients';
            if (type === 'doctors') url = '/admin/doctors';
            if (type === 'appointments') url = '/admin/appointments';

            const res = await axios.get(url);
            setListData(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
        if (activeTab === 'doctors_approval') {
            fetchPending();
        }
        if (activeTab === 'list_patients') fetchList('patients');
        if (activeTab === 'list_doctors') fetchList('doctors');
        if (activeTab === 'list_appointments') fetchList('appointments');
    }, [activeTab]);

    // Actions
    const handleApprove = async (id) => {
        try {
            await axios.put(`/admin/approve-doctor/${id}`);
            alert('Doctor Approved');
            fetchPending();
            fetchStats();
        } catch (error) {
            alert('Error approving');
        }
    };

    const handleReject = async (id) => {
        if (!window.confirm('Are you sure you want to reject/disable this doctor?')) return;
        try {
            await axios.put(`/admin/reject-doctor/${id}`);
            fetchPending();
        } catch (error) {
            alert('Error rejecting');
        }
    };

    const handleDeleteUser = async (id, role) => {
        if (!window.confirm(`Are you sure you want to permanently delete this ${role}?`)) return;
        try {
            await axios.delete(`/admin/user/${id}`);
            // Refresh list
            if (role === 'patient') fetchList('patients');
            if (role === 'doctor') fetchList('doctors');
            fetchStats();
        } catch (error) {
            console.error(error);
            alert('Error deleting user');
        }
    };

    const handleDeleteAppointment = async (id) => {
        if (!window.confirm('Are you sure you want to delete this appointment?')) return;
        try {
            await axios.delete(`/admin/appointment/${id}`);
            fetchList('appointments');
            fetchStats();
        } catch (error) {
            alert('Error deleting appointment');
        }
    };

    const chartData = stats ? {
        labels: stats.symptomStats.map(s => s._id),
        datasets: [
            {
                label: 'Reported Symptoms',
                data: stats.symptomStats.map(s => s.count),
                backgroundColor: 'rgba(53, 162, 235, 0.5)',
            },
        ],
    } : null;

    const cardStyle = { cursor: 'pointer', transition: 'transform 0.2s', borderBottom: '4px solid var(--primary)' };

    return (
        <div className="container">
            <div className="flex-between" style={{ marginBottom: '30px' }}>
                <h2 style={{ margin: 0 }}>Admin Dashboard</h2>
                <div>
                    <button
                        className={`btn ${activeTab === 'overview' ? '' : 'btn-outline'}`}
                        style={{ marginRight: '10px' }}
                        onClick={() => setActiveTab('overview')}
                    >
                        📊 Overview
                    </button>
                    <button
                        className={`btn ${activeTab === 'doctors_approval' ? '' : 'btn-outline'}`}
                        onClick={() => setActiveTab('doctors_approval')}
                    >
                        🧑‍⚕️ Manage Approvals
                    </button>
                </div>
            </div>

            {activeTab === 'overview' && stats && (
                <>
                    <div className="grid-3" style={{ marginBottom: '40px' }}>
                        <div className="card" style={cardStyle} onClick={() => setActiveTab('list_patients')} title="Click to manage patients">
                            <h3>Total Patients</h3>
                            <p style={{ fontSize: '2rem' }}>{stats.totalPatients}</p>
                            <small style={{ color: 'var(--primary)' }}>Manage &rarr;</small>
                        </div>
                        <div className="card" style={{ ...cardStyle, borderBottomColor: 'var(--success)' }} onClick={() => setActiveTab('list_doctors')} title="Click to manage doctors">
                            <h3>Total Doctors</h3>
                            <p style={{ fontSize: '2rem' }}>{stats.totalDoctors}</p>
                            <small style={{ color: 'var(--success)' }}>Manage &rarr;</small>
                        </div>
                        <div className="card" style={{ ...cardStyle, borderBottomColor: 'var(--warning)' }} onClick={() => setActiveTab('list_appointments')} title="Click to manage appointments">
                            <h3>Appointments</h3>
                            <p style={{ fontSize: '2rem' }}>{stats.totalAppointments}</p>
                            <small style={{ color: 'var(--warning)' }}>Manage &rarr;</small>
                        </div>
                    </div>

                    <div className="card">
                        <h3 style={{ marginBottom: '20px' }}>Disease Trends</h3>
                        {chartData ? <Bar data={chartData} /> : <p>Loading charts...</p>}
                    </div>
                </>
            )}

            {/* LIST VIEWS */}
            {activeTab.startsWith('list_') && (
                <div className="card">
                    <div className="flex-between" style={{ marginBottom: '20px' }}>
                        <h3>
                            {activeTab === 'list_patients' && 'Manage Patients'}
                            {activeTab === 'list_doctors' && 'Manage Doctors'}
                            {activeTab === 'list_appointments' && 'Manage Appointments'}
                        </h3>
                        <button className="btn btn-outline" onClick={() => setActiveTab('overview')}>&larr; Back to Overview</button>
                    </div>

                    {loading ? <p>Loading data...</p> : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                            {activeTab === 'list_patients' && (
                                <>
                                    <thead>
                                        <tr style={{ background: '#f8f9fa', textAlign: 'left', borderBottom: '2px solid #ddd' }}>
                                            <th style={{ padding: '12px' }}>Name</th>
                                            <th style={{ padding: '12px' }}>Email</th>
                                            <th style={{ padding: '12px' }}>Age</th>
                                            <th style={{ padding: '12px' }}>Gender</th>
                                            <th style={{ padding: '12px' }}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {listData.map(p => (
                                            <tr key={p._id} style={{ borderBottom: '1px solid #eee' }}>
                                                <td style={{ padding: '12px' }}>{p.name}</td>
                                                <td style={{ padding: '12px' }}>{p.email}</td>
                                                <td style={{ padding: '12px' }}>{p.details?.age || '-'}</td>
                                                <td style={{ padding: '12px' }}>{p.details?.gender || '-'}</td>
                                                <td style={{ padding: '12px' }}>
                                                    <button onClick={() => navigate(`/patient-profile/${p._id}`)} className="btn btn-outline btn-primary" style={{ padding: '5px 10px', fontSize: '0.8rem', marginRight: '5px' }}>View Profile</button>
                                                    <button onClick={() => handleDeleteUser(p._id, 'patient')} className="btn btn-outline btn-danger" style={{ padding: '5px 10px', fontSize: '0.8rem' }}>Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </>
                            )}

                            {activeTab === 'list_doctors' && (
                                <>
                                    <thead>
                                        <tr style={{ background: '#f8f9fa', textAlign: 'left', borderBottom: '2px solid #ddd' }}>
                                            <th style={{ padding: '12px' }}>Name</th>
                                            <th style={{ padding: '12px' }}>Specialization</th>
                                            <th style={{ padding: '12px' }}>Hospital</th>
                                            <th style={{ padding: '12px' }}>Status</th>
                                            <th style={{ padding: '12px' }}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {listData.map(d => (
                                            <tr key={d._id} style={{ borderBottom: '1px solid #eee' }}>
                                                <td style={{ padding: '12px' }}>{d.userId?.name}</td>
                                                <td style={{ padding: '12px' }}>{d.specialization}</td>
                                                <td style={{ padding: '12px' }}>{d.hospital}</td>
                                                <td style={{ padding: '12px' }}>
                                                    <span className={`badge badge-${d.userId?.status === 'active' ? 'success' : 'warning'}`}>
                                                        {d.userId?.status?.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '12px' }}>
                                                    {/* Deleting a doctor needs their USER ID, which is d.userId._id */}
                                                    <button onClick={() => handleDeleteUser(d.userId._id, 'doctor')} className="btn btn-outline btn-danger" style={{ padding: '5px 10px', fontSize: '0.8rem' }}>Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </>
                            )}

                            {activeTab === 'list_appointments' && (
                                <>
                                    <thead>
                                        <tr style={{ background: '#f8f9fa', textAlign: 'left', borderBottom: '2px solid #ddd' }}>
                                            <th style={{ padding: '12px' }}>Date</th>
                                            <th style={{ padding: '12px' }}>Patient Name</th>
                                            <th style={{ padding: '12px' }}>Doctor Name</th>
                                            <th style={{ padding: '12px' }}>Status</th>
                                            <th style={{ padding: '12px' }}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {listData.map(a => (
                                            <tr key={a._id} style={{ borderBottom: '1px solid #eee' }}>
                                                <td style={{ padding: '12px' }}>{new Date(a.date).toLocaleDateString()} {new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                                                <td style={{ padding: '12px' }}>{a.patientId?.name || 'Unknown'}</td>
                                                <td style={{ padding: '12px' }}>{a.doctorId?.name || 'Unknown'}</td>
                                                <td style={{ padding: '12px' }}>
                                                    <span className={`badge badge-${a.status === 'completed' ? 'success' : a.status === 'pending' ? 'warning' : 'danger'}`}>
                                                        {a.status.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '12px' }}>
                                                    <button onClick={() => handleDeleteAppointment(a._id)} className="btn btn-outline btn-danger" style={{ padding: '5px 10px', fontSize: '0.8rem' }}>Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </>
                            )}
                        </table>
                    )}
                </div>
            )}

            {activeTab === 'doctors_approval' && (
                <div className="card">
                    <h3 style={{ marginBottom: '20px' }}>Pending Doctor Requests</h3>
                    {pendingDoctors.length === 0 ? <p>No pending approvals.</p> : (
                        <div className="grid-2">
                            {pendingDoctors.map(doc => (
                                <div key={doc._id} className="card" style={{ border: '1px solid #eee', boxShadow: 'none' }}>
                                    <div className="flex-between">
                                        <div>
                                            <h4>{doc.userId?.name}</h4>
                                            <span className="badge badge-warning">Pending</span>
                                            <p style={{ marginTop: '5px' }}><strong>{doc.specialization}</strong> ({doc.experienceYears} Yrs)</p>
                                            <p>{doc.hospital}</p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <button onClick={() => handleApprove(doc._id)} className="btn btn-success" style={{ display: 'block', width: '100%', marginBottom: '5px' }}>Approve</button>
                                            <button onClick={() => handleReject(doc._id)} className="btn btn-outline btn-danger" style={{ display: 'block', width: '100%' }}>Reject</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

        </div>
    );
};

export default AdminDashboard;
