import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DoctorSearch = () => {
    const [doctors, setDoctors] = useState([]);
    const [filter, setFilter] = useState('');
    const [symptomsInput, setSymptomsInput] = useState('');

    const fetchDoctors = async () => {
        const res = await axios.get(`/patient/search?specialization=${filter}`);
        setDoctors(res.data);
    };

    useEffect(() => {
        fetchDoctors();
    }, [filter]);

    const handleBook = async (doctorProfileId) => {
        if (!symptomsInput) return alert('Please enter brief symptoms before booking');
        try {
            await axios.post('/patient/book', {
                doctorProfileId,
                symptoms: [symptomsInput]
            });
            alert('Booked successfully!');
        } catch (error) {
            alert('Error booking');
        }
    };

    return (
        <div>
            <div className="flex-between" style={{ marginBottom: '20px' }}>
                <h2 style={{ margin: 0 }}>Find a Doctor</h2>
                <select
                    className="form-control"
                    style={{ width: '250px' }}
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="">All Specializations</option>
                    <option value="General Physician">General Physician</option>
                    <option value="Cardiologist">Cardiologist</option>
                    <option value="Dermatologist">Dermatologist</option>
                    <option value="Dentist">Dentist</option>
                    <option value="Psychiatrist">Psychiatrist</option>
                </select>
            </div>

            <div className="grid-2">
                {doctors.map(doc => (
                    <div key={doc._id} className="card">
                        <div className="flex-between">
                            <h3>{doc.userId.name}</h3>
                            <span className="badge badge-warning">{doc.specialization}</span>
                        </div>
                        <p>{doc.hospital}</p>
                        <p style={{ color: '#666', fontSize: '0.9rem' }}>
                            {doc.experienceYears} Years Exp • {doc.successRate}% Success
                        </p>

                        <div style={{ marginTop: '15px' }}>
                            <input
                                type="text"
                                placeholder="Reason for visit..."
                                className="form-control"
                                style={{ marginBottom: '10px', fontSize: '0.9rem' }}
                                onChange={(e) => setSymptomsInput(e.target.value)}
                            />
                            <button onClick={() => handleBook(doc._id)} className="btn btn-outline btn-block">Book Appointment</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DoctorSearch;
