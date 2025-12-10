import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

const QuizForm = () => {
    const { id } = useParams();
    const isEdit = !!id;
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ title: '', description: '', duration_minutes: 10 });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEdit) {
            setLoading(true);
            api.get(`/quizzes/${id}`)
                .then(res => {
                    setFormData({
                        title: res.data.title,
                        description: res.data.description,
                        duration_minutes: res.data.duration_minutes
                    });
                    setLoading(false);
                })
                .catch(err => {
                    toast.error("Failed to fetch quiz details");
                    setLoading(false);
                });
        }
    }, [id, isEdit]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                await api.put(`/admin/quizzes/${id}`, formData);
                toast.success("Quiz updated successfully");
                navigate('/admin/dashboard');
            } else {
                const res = await api.post('/admin/quizzes', formData);
                toast.success("Quiz created!");
                if (window.confirm("Do you want to add questions now?")) {
                    navigate(`/admin/quiz/${res.data.id}/questions`);
                } else {
                    navigate('/admin/dashboard');
                }
            }
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Error saving quiz');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-16 h-16 border-4 border-indigo-200 rounded-full animate-spin border-t-indigo-600"></div>
        </div>
    );

    return (
        <div className="flex items-center justify-center min-h-[80vh]">
            <div className="w-full max-w-2xl p-10 glass-panel rounded-3xl">
                <div className="mb-10 text-center">
                    <h2 className="text-3xl font-extrabold text-gray-900">
                        {isEdit ? 'Edit Quiz' : 'Create New Quiz'}
                    </h2>
                    <p className="mt-2 text-gray-600">Configure the basic details for your challenge</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block mb-2 text-sm font-bold text-gray-700">Quiz Title</label>
                        <input
                            type="text"
                            className="w-full px-5 py-4 text-lg font-medium rounded-2xl input-premium"
                            placeholder="e.g., Advanced Python Concepts"
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-bold text-gray-700">Description</label>
                        <textarea
                            className="w-full px-5 py-4 text-lg font-medium rounded-2xl input-premium min-h-[150px]"
                            placeholder="Describe what this quiz is about..."
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-bold text-gray-700">Duration (Minutes)</label>
                        <input
                            type="number"
                            className="w-full px-5 py-4 text-lg font-medium rounded-2xl input-premium"
                            value={formData.duration_minutes}
                            onChange={e => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
                            min="1"
                            required
                        />
                    </div>

                    <div className="pt-4">
                        <button type="submit" className="w-full py-4 text-xl font-bold text-white rounded-2xl btn-primary shadow-xl shadow-indigo-500/20">
                            {isEdit ? 'Save Changes' : 'Create Quiz'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default QuizForm;
