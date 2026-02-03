import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { toast } from 'react-hot-toast';
import { FaUser, FaHeartbeat, FaRunning, FaNotesMedical, FaSave, FaMars, FaVenus, FaGenderless } from 'react-icons/fa';

const HealthProfile = () => {
    const { id } = useParams();
    const isReadOnly = !!id;
    const [activeTab, setActiveTab] = useState('personal');
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        personal: {
            dob: '',
            bloodGroup: 'Unknown',
            gender: 'Male',
            address: '',
            phone: '',
            emergencyContact: { name: '', relation: '', phone: '' }
        },
        physical: {
            height: '',
            weight: '',
            bmi: '',
            bmr: '',
            bloodPressure: '',
            pulseRate: '',
            bodyTemp: '',
            spO2: ''
        },
        lifestyle: {
            smoking: 'Never',
            alcohol: 'Never',
            exercise: 'Sedentary',
            diet: 'Non-Vegetarian',
            sleepHours: '',
            stressLevel: 'Low'
        },
        medical: {
            allergies: [],
            chronicConditions: [],
            currentMedications: [],
            pastSurgeries: [],
            familyHistory: []
        }
    });

    // Calculate Completion Percentage
    const calculateCompletion = () => {
        let total = 0;
        let filled = 0;

        const checkFields = (obj) => {
            for (let key in obj) {
                if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
                    checkFields(obj[key]);
                } else if (Array.isArray(obj[key])) {
                    // Arrays don't count towards "required" fields for simple percentage, or count 1 if not empty
                } else {
                    total++;
                    if (obj[key] && obj[key] !== '' && obj[key] !== 'Unknown') filled++;
                }
            }
        };

        checkFields(formData.personal);
        checkFields(formData.physical);
        checkFields(formData.lifestyle);

        return total === 0 ? 0 : Math.round((filled / total) * 100);
    };

    const completionPercentage = calculateCompletion();

    // Helper for List Inputs (Allergies, etc.)
    const [newItem, setNewItem] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const url = id
                ? `http://localhost:5000/api/patient/${id}/profile`
                : 'http://localhost:5000/api/patient/profile';

            const res = await axios.get(url, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.data) {
                // Merge with default to avoid nulls
                setFormData(prev => ({
                    ...prev,
                    personal: { ...prev.personal, ...res.data.personal },
                    physical: { ...prev.physical, ...res.data.physical },
                    lifestyle: { ...prev.lifestyle, ...res.data.lifestyle },
                    medical: { ...prev.medical, ...res.data.medical }
                }));
            }
            setLoading(false);
        } catch (err) {
            console.error(err);
            toast.error('Failed to load profile');
            setLoading(false);
        }
    };

    const handleChange = (section, field, value) => {
        setFormData(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value
            }
        }));
    };

    const handleNestedChange = (section, parentField, field, value) => {
        setFormData(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [parentField]: {
                    ...prev[section][parentField],
                    [field]: value
                }
            }
        }));
    };

    const handleListAdd = (field, value) => {
        if (!value) return;
        setFormData(prev => ({
            ...prev,
            medical: {
                ...prev.medical,
                [field]: [...prev.medical[field], value]
            }
        }));
        setNewItem('');
    };

    const handleListRemove = (field, index) => {
        setFormData(prev => ({
            ...prev,
            medical: {
                ...prev.medical,
                [field]: prev.medical[field].filter((_, i) => i !== index)
            }
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.put('http://localhost:5000/api/patient/profile', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Profile Updated Successfully');
            fetchProfile(); // Refresh to get calculated values like BMI
        } catch (err) {
            console.error(err);
            toast.error('Failed to update profile');
        }
    };

    if (loading) return <div className="p-8 text-center text-xl">Loading Profile...</div>;

    const tabs = [
        { id: 'personal', label: 'Personal Info', icon: <FaUser /> },
        { id: 'physical', label: 'Physical Stats', icon: <FaHeartbeat /> },
        { id: 'lifestyle', label: 'Lifestyle', icon: <FaRunning /> },
        { id: 'medical', label: 'Medical History', icon: <FaNotesMedical /> }
    ];

    return (
        <div className="container" style={{ marginTop: '2rem', paddingBottom: '2rem' }}>
            <div className="health-profile-layout flex gap-8">
                {/* Main Form Area */}
                <div className="health-profile-container flex-1">
                    <h2 className="profile-header">
                        {isReadOnly ? 'Patient Health Profile (View Only)' : 'My Health Profile'}
                    </h2>

                    {/* Tabs */}
                    <div className="tabs-container">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                            >
                                <span style={{ fontSize: '1.2rem' }}>{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} className="relative">
                        <fieldset disabled={isReadOnly} className="contents disabled:opacity-75">
                            {/* Personal Info Tab */}
                            {activeTab === 'personal' && (
                                <div className="form-section">
                                    <div className="form-grid">
                                        <div className="input-group">
                                            <label>Date of Birth</label>
                                            <input type="date" value={formData.personal.dob ? formData.personal.dob.split('T')[0] : ''} onChange={(e) => handleChange('personal', 'dob', e.target.value)} />
                                        </div>
                                        <div className="input-group">
                                            <label>Blood Group</label>
                                            <select value={formData.personal.bloodGroup} onChange={(e) => handleChange('personal', 'bloodGroup', e.target.value)}>
                                                {['Unknown', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label>Gender</label>
                                            <select value={formData.personal.gender} onChange={(e) => handleChange('personal', 'gender', e.target.value)}>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label>Phone</label>
                                            <input type="text" value={formData.personal.phone} onChange={(e) => handleChange('personal', 'phone', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="input-group" style={{ marginBottom: '20px' }}>
                                        <label>Address</label>
                                        <textarea value={formData.personal.address} onChange={(e) => handleChange('personal', 'address', e.target.value)} rows="3"></textarea>
                                    </div>

                                    <h3 style={{ fontSize: '1.2rem', marginBottom: '15px', fontWeight: 'bold' }}>Emergency Contact</h3>
                                    <div className="form-grid">
                                        <div className="input-group">
                                            <label>Name</label>
                                            <input type="text" value={formData.personal.emergencyContact.name} onChange={(e) => handleNestedChange('personal', 'emergencyContact', 'name', e.target.value)} />
                                        </div>
                                        <div className="input-group">
                                            <label>Relation</label>
                                            <input type="text" value={formData.personal.emergencyContact.relation} onChange={(e) => handleNestedChange('personal', 'emergencyContact', 'relation', e.target.value)} />
                                        </div>
                                        <div className="input-group">
                                            <label>Phone</label>
                                            <input type="text" value={formData.personal.emergencyContact.phone} onChange={(e) => handleNestedChange('personal', 'emergencyContact', 'phone', e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Physical Stats Tab */}
                            {activeTab === 'physical' && (
                                <div className="form-section">
                                    <div className="form-grid">
                                        <div className="input-group">
                                            <label>Height (cm)</label>
                                            <input type="number" value={formData.physical.height} onChange={(e) => handleChange('physical', 'height', e.target.value)} />
                                        </div>
                                        <div className="input-group">
                                            <label>Weight (kg)</label>
                                            <input type="number" value={formData.physical.weight} onChange={(e) => handleChange('physical', 'weight', e.target.value)} />
                                        </div>
                                        <div className="input-group">
                                            <label>Blood Pressure</label>
                                            <input type="text" placeholder="120/80" value={formData.physical.bloodPressure} onChange={(e) => handleChange('physical', 'bloodPressure', e.target.value)} />
                                        </div>
                                        <div className="input-group">
                                            <label>Pulse Rate (bpm)</label>
                                            <input type="number" value={formData.physical.pulseRate} onChange={(e) => handleChange('physical', 'pulseRate', e.target.value)} />
                                        </div>
                                        <div className="input-group">
                                            <label>Body Temp (°C)</label>
                                            <input type="number" value={formData.physical.bodyTemp} onChange={(e) => handleChange('physical', 'bodyTemp', e.target.value)} />
                                        </div>
                                        <div className="input-group">
                                            <label>SpO2 (%)</label>
                                            <input type="number" value={formData.physical.spO2} onChange={(e) => handleChange('physical', 'spO2', e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Lifestyle Tab */}
                            {activeTab === 'lifestyle' && (
                                <div className="form-section">
                                    <div className="form-grid">
                                        <div className="input-group">
                                            <label>Smoking</label>
                                            <select value={formData.lifestyle.smoking} onChange={(e) => handleChange('lifestyle', 'smoking', e.target.value)}>
                                                {['Never', 'Occasional', 'Regular', 'Heavy'].map(o => <option key={o} value={o}>{o}</option>)}
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label>Alcohol</label>
                                            <select value={formData.lifestyle.alcohol} onChange={(e) => handleChange('lifestyle', 'alcohol', e.target.value)}>
                                                {['Never', 'Occasional', 'Regular', 'Heavy'].map(o => <option key={o} value={o}>{o}</option>)}
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label>Exercise</label>
                                            <select value={formData.lifestyle.exercise} onChange={(e) => handleChange('lifestyle', 'exercise', e.target.value)}>
                                                {['Sedentary', 'Light', 'Moderate', 'Active', 'Very Active'].map(o => <option key={o} value={o}>{o}</option>)}
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label>Diet</label>
                                            <select value={formData.lifestyle.diet} onChange={(e) => handleChange('lifestyle', 'diet', e.target.value)}>
                                                {['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Other'].map(o => <option key={o} value={o}>{o}</option>)}
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label>Sleep Hours (avg/night)</label>
                                            <input type="number" value={formData.lifestyle.sleepHours} onChange={(e) => handleChange('lifestyle', 'sleepHours', e.target.value)} />
                                        </div>
                                        <div className="input-group">
                                            <label>Stress Level</label>
                                            <select value={formData.lifestyle.stressLevel} onChange={(e) => handleChange('lifestyle', 'stressLevel', e.target.value)}>
                                                {['Low', 'Moderate', 'High'].map(o => <option key={o} value={o}>{o}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Medical Tab */}
                            {activeTab === 'medical' && (
                                <div className="form-section">
                                    {/* Allergies */}
                                    <div className="input-group" style={{ marginBottom: '20px' }}>
                                        <label>Allergies</label>
                                        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                            <input type="text" placeholder="Add allergy..." id="allergyInput" onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleListAdd('allergies', e.target.value), e.target.value = '')} />
                                            <button type="button" onClick={() => { const val = document.getElementById('allergyInput').value; handleListAdd('allergies', val); document.getElementById('allergyInput').value = ''; }} className="btn btn-primary" style={{ padding: '8px 16px' }}>Add</button>
                                        </div>
                                        <div className="tag-container">
                                            {formData.medical.allergies.map((item, i) => (
                                                <span key={i} className="tag">
                                                    {item}
                                                    <button type="button" onClick={() => handleListRemove('allergies', i)}>&times;</button>
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Chronic Conditions */}
                                    <div className="input-group">
                                        <label>Chronic Conditions</label>
                                        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                            <input type="text" placeholder="Add condition..." id="conditionInput" onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleListAdd('chronicConditions', e.target.value), e.target.value = '')} />
                                            <button type="button" onClick={() => { const val = document.getElementById('conditionInput').value; handleListAdd('chronicConditions', val); document.getElementById('conditionInput').value = ''; }} className="btn btn-primary" style={{ padding: '8px 16px' }}>Add</button>
                                        </div>
                                        <div className="tag-container">
                                            {formData.medical.chronicConditions.map((item, i) => (
                                                <span key={i} className="tag">
                                                    {item}
                                                    <button type="button" onClick={() => handleListRemove('chronicConditions', i)}>&times;</button>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                        </fieldset>
                        {!isReadOnly && (
                            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                                <button type="submit" className="btn btn-primary" style={{ padding: '12px 30px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <FaSave /> Save Profile
                                </button>
                            </div>
                        )}
                    </form>
                </div>

                {/* Summary Sidebar */}
                <div className="summary-panel" style={{ width: '350px' }}>
                    {/* BMI Card */}
                    <div className="summary-card">
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '15px' }}>Health Summary</h3>
                        <div style={{ marginBottom: '20px' }}>
                            <p style={{ color: '#666', fontSize: '0.9rem' }}>BMI Score</p>
                            <p className="bmi-value">{formData.physical.bmi || '--'}</p>
                            <p style={{ fontSize: '0.8rem', color: '#888' }}>Normal: 18.5 - 24.9</p>
                        </div>
                        <div>
                            <p style={{ color: '#666', fontSize: '0.9rem' }}>Body Type</p>
                            <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                                {formData.physical.bmi ? (
                                    formData.physical.bmi < 18.5 ? 'Underweight' :
                                        formData.physical.bmi < 25 ? 'Healthy' :
                                            formData.physical.bmi < 30 ? 'Overweight' : 'Obese'
                                ) : '--'}
                            </p>
                        </div>
                    </div>

                    {/* Status Card */}
                    <div className="summary-card" style={{ background: 'linear-gradient(135deg, #007bff, #0056b3)', color: 'white', border: 'none' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '10px' }}>Profile Status</h3>
                        <div className="status-bar" style={{ background: 'rgba(255,255,255,0.3)' }}>
                            <div className="status-fill" style={{ width: `${completionPercentage}%`, background: 'white' }}></div>
                        </div>
                        <p style={{ fontSize: '0.9rem', opacity: '0.9' }}>Your profile is {completionPercentage}% complete.</p>
                    </div>
                </div>
            </div>
        </div>

    );
};

export default HealthProfile;
