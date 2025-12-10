import { useState, useEffect } from 'react';
import api from '../api/axios';
import { motion } from 'framer-motion';

const Leaderboard = () => {
    const [scores, setScores] = useState([]);

    useEffect(() => {
        api.get('/leaderboard').then(res => setScores(res.data));
    }, []);

    const getRankStyle = (idx) => {
        if (idx === 0) return 'bg-yellow-100 text-yellow-700 border-yellow-300';
        if (idx === 1) return 'bg-gray-100 text-gray-700 border-gray-300';
        if (idx === 2) return 'bg-orange-100 text-orange-700 border-orange-300';
        return 'bg-white text-gray-600 border-gray-100';
    };

    const getRankIcon = (idx) => {
        if (idx === 0) return '👑';
        if (idx === 1) return '🥈';
        if (idx === 2) return '🥉';
        return `#${idx + 1}`;
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-12 text-center">
                <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
                    Global <span className="text-gradient">Leaderboard</span>
                </h1>
                <p className="mt-4 text-gray-600">See who's topping the charts this week</p>
            </div>

            <div className="overflow-hidden glass-panel rounded-3xl">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px]">
                        <thead>
                            <tr className="border-b border-gray-200/50 bg-gray-50/50">
                                <th className="px-8 py-5 text-sm font-bold tracking-wider text-left text-gray-500 uppercase">Rank</th>
                                <th className="px-8 py-5 text-sm font-bold tracking-wider text-left text-gray-500 uppercase">Player</th>
                                <th className="px-8 py-5 text-sm font-bold tracking-wider text-left text-gray-500 uppercase">Quiz</th>
                                <th className="px-8 py-5 text-sm font-bold tracking-wider text-right text-gray-500 uppercase">Score</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {scores.map((entry, idx) => (
                                <motion.tr
                                    key={idx}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.05 * idx }}
                                    className="transition-colors hover:bg-white/50"
                                >
                                    <td className="px-8 py-6">
                                        <div className={`w-12 h-12 flex items-center justify-center rounded-xl border-2 font-bold text-lg shadow-sm ${getRankStyle(idx)}`}>
                                            {getRankIcon(idx)}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="font-bold text-gray-900">{entry.username}</div>
                                    </td>
                                    <td className="px-8 py-6 text-gray-600">{entry.quiz}</td>
                                    <td className="px-8 py-6 text-right">
                                        <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                                            {entry.score}
                                        </span>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>

                    {scores.length === 0 && (
                        <div className="py-12 text-center text-gray-500">
                            No scores yet. Be the first to play!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;
