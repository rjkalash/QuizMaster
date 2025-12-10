import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            const res = await api.get('/quizzes');
            setQuizzes(res.data);
            setLoading(false);
        } catch (err) {
            toast.error("Failed to fetch quizzes");
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure? This action cannot be undone.")) return;
        try {
            await api.delete(`/admin/quizzes/${id}`);
            setQuizzes(quizzes.filter(q => q.id !== id));
            toast.success("Quiz deleted successfully");
        } catch (err) {
            toast.error("Failed to delete quiz");
        }
    };

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900">Admin Dashboard</h1>
                    <p className="mt-1 text-gray-500">Manage your quizzes and questions</p>
                </div>
                <Link
                    to="/admin/quiz/new"
                    className="px-6 py-3 font-bold text-white transition rounded-xl btn-primary shadow-lg shadow-indigo-500/30 w-full md:w-auto text-center"
                >
                    + Create New Quiz
                </Link>
            </div>

            <div className="overflow-hidden glass-panel rounded-3xl">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px]">
                        <thead>
                            <tr className="border-b border-gray-200/50 bg-gray-50/50">
                                <th className="px-8 py-5 text-sm font-bold tracking-wider text-left text-gray-500 uppercase">Title</th>
                                <th className="px-8 py-5 text-sm font-bold tracking-wider text-left text-gray-500 uppercase">Details</th>
                                <th className="px-8 py-5 text-sm font-bold tracking-wider text-right text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {quizzes.map((quiz, idx) => (
                                <motion.tr
                                    key={quiz.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.05 * idx }}
                                    className="transition-colors hover:bg-white/50"
                                >
                                    <td className="px-8 py-6">
                                        <div className="font-bold text-gray-900 text-lg">{quiz.title}</div>
                                        <div className="text-gray-500 text-sm line-clamp-1 mt-1">{quiz.description}</div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <span className="px-3 py-1 text-xs font-bold text-indigo-600 bg-indigo-50 rounded-full">
                                                {quiz.duration_minutes}m
                                            </span>
                                            <span className="text-sm font-medium text-gray-500">
                                                {quiz.question_count} Questions
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex items-center justify-end gap-3">
                                            <Link
                                                to={`/admin/quiz/${quiz.id}/questions`}
                                                className="px-4 py-2 text-sm font-bold text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition"
                                            >
                                                Questions
                                            </Link>
                                            <Link
                                                to={`/admin/quiz/edit/${quiz.id}`}
                                                className="px-4 py-2 text-sm font-bold text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition"
                                            >
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(quiz.id)}
                                                className="px-4 py-2 text-sm font-bold text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                    {quizzes.length === 0 && !loading && (
                        <div className="py-12 text-center text-gray-500">
                            No quizzes found. Create one to get started!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
