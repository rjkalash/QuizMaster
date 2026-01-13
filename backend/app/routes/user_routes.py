from flask import Blueprint, request, jsonify
from app.models import db, Quiz, Question, Submission, Answer
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
import redis
import json
from flask import current_app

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
    # Try fetching from Redis
    try:
        redis_client = redis.StrictRedis.from_url(current_app.config['REDIS_URL'])
        cache_key = f"quiz:{id}"
        cached_data = redis_client.get(cache_key)
        if cached_data:
            print(f"DEBUG: Redis Cache HIT for quiz {id}")
            return jsonify(json.loads(cached_data))
    except Exception as e:
        print(f"DEBUG: Redis error: {e}")

    # Cache Miss: Fetch from DB
    print(f"DEBUG: Redis Cache MISS for quiz {id}")
    quiz = Quiz.query.get_or_404(id)
    quiz_data = {
        'id': quiz.id,
        'title': quiz.title,
        'description': quiz.description,
        'duration_minutes': quiz.duration_minutes,
        'questions': [{
            'id': q.id,
            'text': q.text,
            'options': {'A': q.option_a, 'B': q.option_b, 'C': q.option_c, 'D': q.option_d}
        } for q in quiz.questions]
    }

    # Store in Redis (1 hour expiry)
    try:
        redis_client.setex(cache_key, 3600, json.dumps(quiz_data))
    except Exception as e:
        print(f"DEBUG: Failed to cache quiz {id}: {e}")

    return jsonify(quiz_data)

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

    # Optimistic Locking Check
    # Check if a submission already exists for this user/quiz
    existing_submission = Submission.query.filter_by(user_id=user_id, quiz_id=id).first()
    
    expected_version = data.get('version') # Client should send this if updating
    
    if existing_submission:
        # If updating, enforce version check
        if expected_version is not None:
             if existing_submission.version != expected_version:
                 return jsonify({'error': 'Conflict: Data has been modified by another process.'}), 409
             submission = existing_submission
             submission.version += 1 # Increment version
             # Clear old answers to replace with new ones (simple strategy)
             Answer.query.filter_by(submission_id=submission.id).delete()
        else:
             # If no version sent, but exists -> potentially assume user wants to restart or update?
             # For strict safety, we'll return Conflict if they didn't provide version but one exists.
             # Or we can just default to allowing "Overwrite" if logic permits.
             # Given "Optimistic Locking" requirement, we should enforce it.
             # But for first-pass MVP compatibility with frontend that might not send version:
             # We'll treat this as a "New Attempt" but since we only have one submission row per user/quiz here:
             return jsonify({'error': 'Submission already exists. Please provide version to update.'}), 409
    else:
        # Create new submission
        submission = Submission(user_id=user_id, quiz_id=id, score=0, version=1)
        db.session.add(submission)
    
    db.session.flush() # Get ID/Ensure attached
    print(f"DEBUG: Processing submission id={submission.id} version={submission.version}")

    questions_map = {q.id: q.correct_option for q in quiz.questions}
    
    score = 0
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
    
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Database error during commit'}), 500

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
