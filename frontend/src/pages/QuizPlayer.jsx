import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const QuizPlayer = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [quiz, setQuiz] = useState(null);
    const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(true);
    const [timeLeft, setTimeLeft] = useState(0);
    const { user } = useAuth();

    useEffect(() => {
        if (user?.role?.toLowerCase() === 'admin') {
            toast.error("Admins cannot play quizzes.");
            navigate('/admin/dashboard');
        }
    }, [user, navigate]);

    useEffect(() => {
        api.get(`/quizzes/${id}`)
            .then(res => {
                setQuiz(res.data);
                setTimeLeft(res.data.duration_minutes * 60);
                setLoading(false);
            })
            .catch(err => {
                toast.error("Failed to load quiz");
                console.error(err);
                setLoading(false);
            });
    }, [id]);

    useEffect(() => {
        if (!timeLeft) return;
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleSubmit(); // Auto-submit when time runs out
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    const handleOptionSelect = (qId, option) => {
        setAnswers(prev => ({ ...prev, [qId]: option }));
    };

    const handleSubmit = async () => {
        const payload = {
            answers: Object.entries(answers).map(([qId, opt]) => ({
                question_id: parseInt(qId),
                selected_option: opt
            }))
        };
        try {
            await api.post(`/quizzes/${id}/submit`, payload);
            toast.success("Quiz submitted successfully!");
            navigate('/history');
        } catch (err) {
            toast.error("Failed to submit quiz");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-16 h-16 border-4 border-indigo-200 rounded-full animate-spin border-t-indigo-600"></div>
        </div>
    );

    if (!quiz) return <div className="text-center mt-20 text-xl font-bold text-red-500">Quiz not found</div>;

    const currentQuestion = quiz.questions[currentQuestionIdx];
    const progress = ((currentQuestionIdx + 1) / quiz.questions.length) * 100;
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900">{quiz.title}</h2>
                    <p className="text-gray-500">
                        Question {currentQuestionIdx + 1} of {quiz.questions.length}
                    </p>
                </div>
                <div className={`px-6 py-3 rounded-2xl font-mono text-xl font-bold glass-panel border shadow-sm ${timeLeft < 60 ? 'text-red-500 border-red-200 bg-red-50' : 'text-indigo-600 border-indigo-100'}`}>
                    {minutes}:{seconds < 10 ? `0${seconds}` : seconds}
                </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-3 mb-10 overflow-hidden bg-gray-200 rounded-full">
                <motion.div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                />
            </div>

            {/* Question Card */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentQuestion.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-10 mb-8 glass-panel rounded-3xl"
                >
                    <h3 className="mb-8 text-2xl font-bold leading-relaxed text-gray-800">
                        {currentQuestion.text}
                    </h3>

                    <div className="grid gap-4">
                        {['A', 'B', 'C', 'D'].map(opt => (
                            <button
                                key={opt}
                                onClick={() => handleOptionSelect(currentQuestion.id, opt)}
                                className={`group relative w-full p-5 text-left transition-all rounded-2xl border-2 flex items-center ${answers[currentQuestion.id] === opt
                                    ? 'border-indigo-500 bg-indigo-50/50 shadow-lg shadow-indigo-500/10'
                                    : 'border-transparent bg-white/50 hover:bg-white hover:shadow-md'
                                    }`}
                            >
                                <span className={`flex items-center justify-center w-10 h-10 mr-5 text-sm font-bold rounded-xl transition-colors ${answers[currentQuestion.id] === opt
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100'
                                    }`}>
                                    {opt}
                                </span>
                                <span className={`text-lg font-medium ${answers[currentQuestion.id] === opt ? 'text-indigo-900' : 'text-gray-700'
                                    }`}>
                                    {currentQuestion.options[opt]}
                                </span>
                            </button>
                        ))}
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-between mt-8">
                <button
                    onClick={() => setCurrentQuestionIdx(prev => Math.max(0, prev - 1))}
                    disabled={currentQuestionIdx === 0}
                    className="px-8 py-3 font-bold text-gray-600 transition bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                >
                    Previous
                </button>

                {currentQuestionIdx < quiz.questions.length - 1 ? (
                    <button
                        onClick={() => setCurrentQuestionIdx(prev => prev + 1)}
                        className="px-8 py-3 font-bold text-white transition rounded-xl btn-primary"
                    >
                        Next Question
                    </button>
                ) : (
                    <button
                        onClick={handleSubmit}
                        className="px-10 py-3 font-bold text-white transition bg-green-500 rounded-xl hover:bg-green-600 shadow-lg shadow-green-500/30"
                    >
                        Submit Quiz
                    </button>
                )}
            </div>
        </div>
    );
};

export default QuizPlayer;
