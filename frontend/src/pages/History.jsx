import { useState, useEffect } from 'react';
import api from '../api/axios';
import { motion } from 'framer-motion';

const History = () => {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        api.get('/history').then(res => setHistory(res.data));
    }, []);

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-12 text-center">
                <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
                    Your <span className="text-gradient">History</span>
                </h1>
                <p className="mt-4 text-gray-600">Track your progress and improvements</p>
            </div>

            <div className="overflow-hidden glass-panel rounded-3xl">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px]">
                        <thead>
                            <tr className="border-b border-gray-200/50 bg-gray-50/50">
                                <th className="px-8 py-5 text-sm font-bold tracking-wider text-left text-gray-500 uppercase">Quiz</th>
                                <th className="px-8 py-5 text-sm font-bold tracking-wider text-left text-gray-500 uppercase">Date</th>
                                <th className="px-8 py-5 text-sm font-bold tracking-wider text-right text-gray-500 uppercase">Score</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {history.map((entry, idx) => (
                                <motion.tr
                                    key={idx}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.05 * idx }}
                                    className="transition-colors hover:bg-white/50"
                                >
                                    <td className="px-8 py-6 font-bold text-gray-900">{entry.quiz}</td>
                                    <td className="px-8 py-6 text-gray-600">
                                        {new Date(entry.date).toLocaleDateString(undefined, {
                                            year: 'numeric', month: 'long', day: 'numeric',
                                            hour: '2-digit', minute: '2-digit'
                                        })}
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <span className="text-xl font-bold text-indigo-600">
                                            {entry.score} <span className="text-sm font-medium text-gray-400">/ {entry.max_score}</span>
                                        </span>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                    {history.length === 0 && (
                        <div className="py-12 text-center text-gray-500">
                            You haven't taken any quizzes yet.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default History;
