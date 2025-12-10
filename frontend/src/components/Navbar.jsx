import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 mb-8 glass-panel">
            <div className="container px-6 py-4 mx-auto">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <Link to="/" className="text-3xl font-extrabold tracking-tight text-gradient">
                        BrainBlast
                    </Link>

                    <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
                        <Link to="/leaderboard" className="font-medium text-gray-700 transition hover:text-indigo-600">
                            Leaderboard
                        </Link>

                        {user ? (
                            <>
                                <Link to="/quizzes" className="font-medium text-gray-700 transition hover:text-indigo-600">
                                    Quizzes
                                </Link>
                                {user.role?.toLowerCase() === 'admin' && (
                                    <Link to="/admin/dashboard" className="font-medium text-amber-600 hover:text-amber-700">
                                        Admin Panel
                                    </Link>
                                )}
                                <div className="flex items-center gap-4 pl-4 border-l border-gray-200">
                                    <span className="hidden sm:inline font-semibold text-gray-800">
                                        Hi, {user.username}
                                    </span>
                                    <button
                                        onClick={handleLogout}
                                        className="px-5 py-2 text-sm font-bold text-white transition rounded-full shadow-lg bg-red-500/80 hover:bg-red-600 hover:shadow-red-500/30 backdrop-blur-sm"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center space-x-4">
                                <Link to="/login" className="font-medium text-gray-700 transition hover:text-indigo-600">
                                    Login
                                </Link>
                                <Link to="/signup" className="px-6 py-2.5 text-sm font-bold text-white rounded-full btn-primary">
                                    Get Started
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
