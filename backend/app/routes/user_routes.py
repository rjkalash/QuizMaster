from flask import Blueprint, request, jsonify
from app.models import db, Quiz, Question, Submission, Answer
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime

bp = Blueprint('user', __name__)

@bp.route('/quizzes', methods=['GET'])
@jwt_required()
def list_quizzes():
    quizzes = Quiz.query.all()
    return jsonify([{
        'id': q.id,
        'title': q.title,
        'description': q.description,
        'duration_minutes': q.duration_minutes,
        'question_count': len(q.questions)
    } for q in quizzes])

@bp.route('/quizzes/<int:id>', methods=['GET'])
@jwt_required()
def get_quiz(id):
    quiz = Quiz.query.get_or_404(id)
    return jsonify({
        'id': quiz.id,
        'title': quiz.title,
        'description': quiz.description,
        'duration_minutes': quiz.duration_minutes,
        'questions': [{
            'id': q.id, # Consider removing correct_option for playing interface?
            'text': q.text,
            'options': {'A': q.option_a, 'B': q.option_b, 'C': q.option_c, 'D': q.option_d}
        } for q in quiz.questions]
    })

@bp.route('/quizzes/<int:id>/submit', methods=['POST'])
@jwt_required()
def submit_quiz(id):
    # Prompt: "Save selected answers locally... before submission" implies backend receives all answers at once?
    # Yes.
    user_id = int(get_jwt_identity())
    print(f"DEBUG: Submitting quiz for user_id={user_id}, quiz_id={id}")
    data = request.get_json()
    answers_data = data.get('answers', []) # List of {question_id: 1, selected_option: 'A'}

    quiz = Quiz.query.get_or_404(id)
    score = 0
    
    # Create submission first
    submission = Submission(user_id=user_id, quiz_id=id, score=0)
    db.session.add(submission)
    db.session.flush() # Get ID
    print(f"DEBUG: Created submission id={submission.id}")

    questions_map = {q.id: q.correct_option for q in quiz.questions}
    
    for ans in answers_data:
        q_id = ans.get('question_id')
        selected = ans.get('selected_option')
        
        # Calculate score
        if questions_map.get(q_id) == selected:
            score += 1
            
        answer_record = Answer(
            submission_id=submission.id,
            question_id=q_id,
            selected_option=selected
        )
        db.session.add(answer_record)

    submission.score = score
    db.session.commit()
    print(f"DEBUG: Submission committed with score={score}")
    
    return jsonify({'msg': 'Quiz submitted', 'score': score, 'total': len(quiz.questions)})

@bp.route('/leaderboard', methods=['GET'])
def leaderboard():
    # Top 10 scores
    submissions = Submission.query.order_by(Submission.score.desc()).limit(10).all()
    # Filter out orphaned submissions (where quiz or user was deleted)
    return jsonify([{
        'username': s.user.username if s.user else 'Unknown',
        'quiz': s.quiz.title if s.quiz else 'Deleted Quiz',
        'score': s.score
    } for s in submissions if s.quiz])

@bp.route('/history', methods=['GET'])
@jwt_required()
def history():
    user_id = int(get_jwt_identity())
    print(f"DEBUG: Fetching history for user_id={user_id}")
    submissions = Submission.query.filter_by(user_id=user_id).order_by(Submission.completion_time.desc()).all()
    print(f"DEBUG: Found {len(submissions)} submissions")
    return jsonify([{
        'quiz': s.quiz.title if s.quiz else 'Deleted Quiz',
        'score': s.score,
        'max_score': len(s.quiz.questions) if s.quiz else 0,
        'date': s.completion_time.isoformat()
    } for s in submissions if s.quiz])
