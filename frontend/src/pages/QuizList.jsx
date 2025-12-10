import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const QuizList = () => {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                const res = await api.get('/quizzes');
                setQuizzes(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Failed to fetch quizzes");
                setLoading(false);
            }
        };
        fetchQuizzes();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-16 h-16 border-4 border-indigo-200 rounded-full animate-spin border-t-indigo-600"></div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-12 text-center">
                <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
                    Available <span className="text-gradient">Quizzes</span>
                </h2>
                <p className="mt-4 text-xl text-gray-600">Choose a challenge and test your skills</p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {quizzes.map((quiz, idx) => (
                    <motion.div
                        key={quiz.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 * idx }}
                        whileHover={{ y: -5 }}
                        className="flex flex-col h-full p-8 transition-shadow glass-panel rounded-3xl hover:shadow-2xl hover:shadow-indigo-500/10"
                    >
                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-4">
                                <span className="px-3 py-1 text-xs font-bold text-indigo-600 uppercase bg-indigo-50 rounded-full tracking-wide">
                                    {quiz.duration_minutes} Mins
                                </span>
                                <span className="text-sm font-semibold text-gray-400">
                                    {quiz.question_count} Questions
                                </span>
                            </div>
                            <h3 className="mb-3 text-2xl font-bold text-gray-900">{quiz.title}</h3>
                            <p className="mb-6 text-gray-600 line-clamp-3">{quiz.description}</p>
                        </div>
                        {user?.role?.toLowerCase() === 'admin' ? (
                            <Link
                                to={`/admin/quiz/edit/${quiz.id}`}
                                className="w-full py-3.5 text-center text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-xl font-bold text-lg hover:bg-indigo-100 transition"
                            >
                                Edit Quiz
                            </Link>
                        ) : (
                            <Link
                                to={`/quiz/${quiz.id}`}
                                className="w-full py-3.5 text-center text-white rounded-xl btn-primary font-bold text-lg"
                            >
                                Play Quiz
                            </Link>
                        )}
                    </motion.div>
                ))}
            </div>

            {quizzes.length === 0 && (
                <div className="p-12 text-center glass-panel rounded-3xl">
                    <p className="text-2xl text-gray-500">No quizzes available at the moment.</p>
                </div>
            )}
        </div>
    );
};

export default QuizList;
