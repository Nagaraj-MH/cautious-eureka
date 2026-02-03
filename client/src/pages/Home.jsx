import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div>
            <section className="hero">
                <h1>Smart Health Assistance &<br />Doctor Recommendation System</h1>
                <p>Your health is our priority. Find the best specialist for your symptoms instantly.</p>
                <div style={{ marginTop: '20px' }}>
                    <Link to="/register" className="btn btn-outline" style={{ marginRight: '15px', color: 'white', borderColor: 'white', fontWeight: 'bold' }}>Get Started</Link>
                    <Link to="/login" className="btn btn-outline" style={{ color: 'white', borderColor: 'white', fontWeight: 'bold' }}>Login</Link>
                </div>
            </section>

            <section className="container" style={{ marginTop: '50px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '40px' }}>Why Choose Us?</h2>
                <div className="grid-3">
                    <div className="card" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🩺</div>
                        <h3>Smart Logic</h3>
                        <p>Our rule-based system analyzes your symptoms to recommend the perfect specialist.</p>
                    </div>
                    <div className="card" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>👨‍⚕️</div>
                        <h3>Verified Doctors</h3>
                        <p>Book appointments with experienced and highly-rated professionals.</p>
                    </div>
                    <div className="card" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🔒</div>
                        <h3>Secure Health Data</h3>
                        <p>Your medical history is safe with our encrypted system.</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
