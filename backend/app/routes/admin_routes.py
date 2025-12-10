from flask import Blueprint, request, jsonify
from app.models import db, Quiz, Question, Submission
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt

bp = Blueprint('admin', __name__, url_prefix='/admin')

def is_admin():
    claims = get_jwt()
    return claims['role'] == 'Admin'

@bp.route('/quizzes', methods=['POST'])
@jwt_required()
def create_quiz():
    if not is_admin():
        return jsonify({"msg": "Admins only"}), 403
    data = request.get_json()
    new_quiz = Quiz(
        title=data['title'],
        description=data.get('description', ''),
        duration_minutes=data['duration_minutes']
    )
    db.session.add(new_quiz)
    db.session.commit()
    return jsonify({"msg": "Quiz created", "id": new_quiz.id}), 201

@bp.route('/quizzes/<int:id>', methods=['PUT', 'DELETE'])
@jwt_required()
def manage_quiz(id):
    if not is_admin():
        return jsonify({"msg": "Admins only"}), 403
    quiz = Quiz.query.get_or_404(id)

    if request.method == 'DELETE':
        try:
            print(f"DEBUG: Attempting to delete quiz {id}")
            db.session.delete(quiz)
            db.session.commit()
            print(f"DEBUG: Quiz {id} deleted successfully")
            return jsonify({"msg": "Quiz deleted"}), 200
        except Exception as e:
            db.session.rollback()
            print(f"ERROR: Failed to delete quiz {id}: {str(e)}")
            return jsonify({"msg": f"Failed to delete quiz: {str(e)}"}), 500
    
    data = request.get_json()
    quiz.title = data.get('title', quiz.title)
    quiz.description = data.get('description', quiz.description)
    quiz.duration_minutes = data.get('duration_minutes', quiz.duration_minutes)
    db.session.commit()
    return jsonify({"msg": "Quiz updated"}), 200

@bp.route('/quizzes/<int:id>/questions', methods=['GET', 'POST'])
@jwt_required()
def manage_quiz_questions(id):
    if not is_admin():
        return jsonify({"msg": "Admins only"}), 403
    
    if request.method == 'POST':
        data = request.get_json()
        new_question = Question(
            quiz_id=id,
            text=data['text'],
            option_a=data['option_a'],
            option_b=data['option_b'],
            option_c=data['option_c'],
            option_d=data['option_d'],
            correct_option=data['correct_option']
        )
        db.session.add(new_question)
        db.session.commit()
        return jsonify({"msg": "Question added"}), 201
    
    questions = Question.query.filter_by(quiz_id=id).all()
    return jsonify([{
        'id': q.id,
        'text': q.text,
        'options': {'A': q.option_a, 'B': q.option_b, 'C': q.option_c, 'D': q.option_d},
        'correct_option': q.correct_option
    } for q in questions])

@bp.route('/submissions', methods=['GET'])
@jwt_required()
def view_submissions():
    if not is_admin():
        return jsonify({"msg": "Admins only"}), 403
    submissions = Submission.query.all()
    return jsonify([{
        'id': s.id,
        'user': s.user.username,
        'quiz': s.quiz.title,
        'score': s.score,
        'date': s.completion_time.isoformat()
    } for s in submissions])
