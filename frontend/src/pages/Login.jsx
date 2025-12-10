import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/login', { username, password });
            login(res.data.access_token, res.data.username, res.data.role);
            toast.success(`Welcome back, ${res.data.username}!`);
            navigate(res.data.role === 'Admin' ? '/admin/dashboard' : '/quizzes');
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Invalid credentials');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[80vh]">
            <div className="w-full max-w-md p-8 glass-panel rounded-2xl">
                <div className="mb-8 text-center">
                    <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
                    <p className="mt-2 text-gray-600">Please sign in to continue</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">Username</label>
                        <input
                            type="text"
                            className="w-full px-4 py-3 rounded-xl input-premium"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">Password</label>
                        <input
                            type="password"
                            className="w-full px-4 py-3 rounded-xl input-premium"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="w-full py-3.5 text-lg font-bold text-white rounded-xl btn-primary">
                        Sign In
                    </button>
                    <p className="text-center text-gray-500 text-sm">
                        Don't have an account? <Link to="/signup" className="text-indigo-600 hover:text-indigo-700 font-bold">Sign up</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Login;
