import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DoctorRecommendation = () => {
    const [symptomsList, setSymptomsList] = useState([]);
    const [selectedSymptoms, setSelectedSymptoms] = useState([]);
    const [recommendation, setRecommendation] = useState(null);
    const [loading, setLoading] = useState(false);
    const [bookingStatus, setBookingStatus] = useState('');

    useEffect(() => {
        axios.get('/patient/symptoms-list').then(res => setSymptomsList(res.data));
    }, []);

    const toggleSymptom = (s) => {
        if (selectedSymptoms.includes(s)) {
            setSelectedSymptoms(selectedSymptoms.filter(item => item !== s));
        } else {
            setSelectedSymptoms([...selectedSymptoms, s]);
        }
    };

    const handleAnalyze = async () => {
        if (selectedSymptoms.length === 0) return alert('Select at least one symptom');
        setLoading(true);
        setRecommendation(null);
        try {
            const res = await axios.post('/patient/recommend', { symptoms: selectedSymptoms });
            setRecommendation(res.data);
        } catch (error) {
            alert(error.response?.data?.message || 'Error occurred');
        }
        setLoading(false);
    };

    const handleBook = async (doctorProfileId) => {
        try {
            await axios.post('/patient/book', {
                doctorProfileId,
                symptoms: selectedSymptoms
            });
            setBookingStatus('Appointment Booked Successfully!');
        } catch (error) {
            alert('Booking failed');
        }
    };

    return (
        <div className="card">
            <h2>🤖 Smart Doctor Recommendation</h2>
            <p style={{ marginBottom: '20px', color: '#666' }}>Select your symptoms and let our rule-based engine find the best specialist for you.</p>

            <div style={{ marginBottom: '20px' }}>
                <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>What are you feeling?</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {symptomsList.map(s => (
                        <button
                            key={s}
                            onClick={() => toggleSymptom(s)}
                            className={`btn ${selectedSymptoms.includes(s) ? '' : 'btn-outline'}`}
                            style={{ padding: '5px 15px', fontSize: '0.9rem' }}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            <button onClick={handleAnalyze} className="btn btn-success" disabled={loading}>
                {loading ? 'Analyzing...' : 'Get Recommendation'}
            </button>

            {recommendation && (
                <div style={{ marginTop: '30px', animation: 'fadeIn 0.5s' }}>
                    <h3 style={{ color: 'var(--success)' }}>✅ Top Recommendation</h3>

                    <div className="card" style={{ border: '2px solid var(--success)', background: '#f8fff9' }}>
                        <div className="flex-between">
                            <div>
                                <h4>{recommendation.bestMatch.doctor.userId.name}</h4>
                                <p><strong>{recommendation.bestMatch.doctor.specialization}</strong></p>
                                <p>{recommendation.bestMatch.doctor.hospital}</p>
                                <p>Exp: {recommendation.bestMatch.doctor.experienceYears} Years | Success: {recommendation.bestMatch.doctor.successRate}%</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div className="badge badge-success" style={{ fontSize: '1.2rem', marginBottom: '10px' }}>
                                    Score: {recommendation.bestMatch.score}
                                </div>
                                {bookingStatus ? (
                                    <div className="badge badge-success">{bookingStatus}</div>
                                ) : (
                                    <button onClick={() => handleBook(recommendation.bestMatch.doctor._id)} className="btn btn-primary">Book Now</button>
                                )}
                            </div>
                        </div>

                        <div style={{ marginTop: '15px', padding: '10px', background: 'rgba(0,0,0,0.05)', borderRadius: '5px', fontSize: '0.9rem' }}>
                            <strong>Why this doctor?</strong>
                            <ul style={{ marginLeft: '20px' }}>
                                <li>Specialization Match: +{recommendation.bestMatch.scoreDetails.specializationScore}</li>
                                <li>Experience {'>'} 5 Years: +{recommendation.bestMatch.scoreDetails.experienceScore}</li>
                                <li>High Success Rate: +{recommendation.bestMatch.scoreDetails.successRateScore}</li>
                                <li>History Bonus: +{recommendation.bestMatch.scoreDetails.historyScore}</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorRecommendation;
