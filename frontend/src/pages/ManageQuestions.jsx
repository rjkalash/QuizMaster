import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const ManageQuestions = () => {
    const { id } = useParams();
    const [questions, setQuestions] = useState([]);
    const [newQuestion, setNewQuestion] = useState({
        text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A'
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQuestions();
    }, [id]);

    const fetchQuestions = async () => {
        try {
            const res = await api.get(`/admin/quizzes/${id}/questions`);
            setQuestions(res.data);
            setLoading(false);
        } catch (err) {
            toast.error("Failed to load questions");
            setLoading(false);
        }
    };

    const handleDelete = async (qId) => {
        if (!window.confirm("Delete this question?")) return;
        try {
            await api.delete(`/admin/questions/${qId}`);
            setQuestions(questions.filter(q => q.id !== qId));
            toast.success("Question deleted");
        } catch (err) {
            toast.error("Failed to delete question");
        }
    };

    const handleAddQuestion = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/admin/quizzes/${id}/questions`, newQuestion);
            toast.success("Question added successfully");
            fetchQuestions();
            setNewQuestion({ text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A' });
        } catch (err) {
            toast.error("Failed to add question");
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-10">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900">Manage Questions</h1>
                    <p className="mt-1 text-gray-500">Add or remove questions for this quiz</p>
                </div>
                <Link to="/admin/dashboard" className="px-6 py-3 font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm">
                    ← Back to Dashboard
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Form Column */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24 p-8 glass-panel rounded-3xl">
                        <h2 className="text-xl font-bold mb-6 text-gray-900">Add New Question</h2>
                        <form onSubmit={handleAddQuestion} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Question Text</label>
                                <textarea
                                    className="w-full px-4 py-3 rounded-xl input-premium min-h-[100px]"
                                    placeholder="Enter question..."
                                    value={newQuestion.text}
                                    onChange={e => setNewQuestion({ ...newQuestion, text: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                {['A', 'B', 'C', 'D'].map(opt => (
                                    <div key={opt}>
                                        <label className="block text-xs font-bold text-gray-500 mb-1">Option {opt}</label>
                                        <input
                                            className="w-full px-3 py-2 rounded-lg input-premium text-sm"
                                            placeholder={`Option ${opt}`}
                                            value={newQuestion[`option_${opt.toLowerCase()}`]}
                                            onChange={e => setNewQuestion({ ...newQuestion, [`option_${opt.toLowerCase()}`]: e.target.value })}
                                            required
                                        />
                                    </div>
                                ))}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Correct Answer</label>
                                <select
                                    className="w-full px-4 py-3 rounded-xl input-premium"
                                    value={newQuestion.correct_option}
                                    onChange={e => setNewQuestion({ ...newQuestion, correct_option: e.target.value })}
                                >
                                    <option value="A">Option A</option>
                                    <option value="B">Option B</option>
                                    <option value="C">Option C</option>
                                    <option value="D">Option D</option>
                                </select>
                            </div>

                            <button type="submit" className="w-full py-3 mt-2 font-bold text-white rounded-xl btn-primary">
                                Add Question
                            </button>
                        </form>
                    </div>
                </div>

                {/* List Column */}
                <div className="lg:col-span-2 space-y-4">
                    <AnimatePresence>
                        {questions.map((q, idx) => (
                            <motion.div
                                key={q.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ delay: idx * 0.05 }}
                                className="p-6 glass-panel rounded-2xl group"
                            >
                                <div className="flex justify-between items-start">
                                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex-1">{idx + 1}. {q.text}</h3>
                                    <button
                                        onClick={() => handleDelete(q.id)}
                                        className="text-red-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition opacity-0 group-hover:opacity-100"
                                        title="Delete Question"
                                    >
                                        🗑️
                                    </button>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    {['A', 'B', 'C', 'D'].map(opt => (
                                        <div key={opt} className={`p-2 rounded-lg border ${q.correct_option === opt
                                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-bold'
                                                : 'bg-white/50 border-gray-100 text-gray-600'
                                            }`}>
                                            <span className="mr-2 opacity-50">{opt}.</span>
                                            {q[`option_${opt.toLowerCase()}`]}
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {questions.length === 0 && (
                        <div className="p-12 text-center text-gray-500 glass-panel rounded-3xl">
                            No questions added yet. Use the form to add some!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManageQuestions;
