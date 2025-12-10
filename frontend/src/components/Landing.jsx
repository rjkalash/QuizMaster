import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Landing = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="max-w-4xl px-4"
            >
                <h1 className="mb-6 text-6xl font-black leading-tight tracking-tight text-gray-900 md:text-8xl">
                    Master Your <br />
                    <span className="text-gradient">Knowledge</span>
                </h1>
                <p className="max-w-2xl mx-auto mb-10 text-xl font-medium text-gray-600 md:text-2xl">
                    Challenge yourself with our curated quizzes, compete with friends, and climb the global leaderboard.
                </p>

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                    className="flex flex-col justify-center gap-4 sm:flex-row"
                >
                    <Link to="/quizzes" className="px-10 py-4 text-xl font-bold text-white rounded-full shadow-xl btn-primary shadow-indigo-500/30">
                        Start Playing Now
                    </Link>
                    <Link to="/leaderboard" className="px-10 py-4 text-xl font-bold text-gray-700 transition bg-white border border-gray-200 rounded-full shadow-lg hover:bg-gray-50">
                        View Leaderboard
                    </Link>
                </motion.div>

                <div className="grid grid-cols-1 gap-8 mt-24 md:grid-cols-3">
                    {[
                        { title: 'Real-time Scoring', icon: '⚡' },
                        { title: 'Global Competition', icon: '🌍' },
                        { title: 'Diverse Categories', icon: '📚' }
                    ].map((feature, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 * idx }}
                            className="p-8 rounded-2xl glass-panel"
                        >
                            <div className="mb-4 text-4xl">{feature.icon}</div>
                            <h3 className="text-xl font-bold text-gray-800">{feature.title}</h3>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
};

export default Landing;
