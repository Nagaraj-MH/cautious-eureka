import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const user = await login(formData.email, formData.password);
            if (user.role === 'patient') navigate('/patient-dashboard');
            else if (user.role === 'doctor') navigate('/doctor-dashboard');
            else if (user.role === 'admin') navigate('/admin-dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="flex-center" style={{ height: '70vh' }}>
            <div className="card" style={{ width: '400px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Login</h2>
                {error && <div className="badge badge-danger" style={{ display: 'block', marginBottom: '15px' }}>{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            className="form-control"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            className="form-control"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-block">Login</button>
                </form>
            </div>

            <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', fontSize: '0.85rem', borderRadius: '5px' }}>
                <p style={{ fontWeight: 'bold', marginBottom: '5px' }}>🧪 Demo Credentials:</p>
                <div style={{ marginBottom: '5px' }}>
                    <span className="badge badge-danger">Admin</span>
                    <span style={{ marginLeft: '5px' }}>admin@gmail.com / 123456</span>
                </div>
                <div style={{ marginBottom: '5px' }}>
                    <span className="badge badge-warning">Doctor</span>
                    <span style={{ marginLeft: '5px' }}>john@gmail.com / 123456</span>
                </div>
            </div>
        </div>
    );
};

export default Login;
