from app import create_app, db
from app.models import Quiz, Question, Submission, User

app = create_app()

with app.app_context():
    print("DEBUG: Starting reproduction script")
    
    # 1. Create a dummy user if not exists
    user = User.query.filter_by(username='testuser_delete').first()
    if not user:
        user = User(username='testuser_delete', email='test@delete.com', role='User')
        user.set_password('password')
        db.session.add(user)
        db.session.commit()
    print(f"DEBUG: User ID: {user.id}")

    # 2. Create a dummy quiz
    quiz = Quiz(title='Delete Me Quiz', duration_minutes=10)
    db.session.add(quiz)
    db.session.commit()
    print(f"DEBUG: Created Quiz ID: {quiz.id}")

    # 3. Add a question
    q = Question(quiz_id=quiz.id, text='Q1', option_a='a', option_b='b', option_c='c', option_d='d', correct_option='A')
    db.session.add(q)
    db.session.commit()
    print("DEBUG: Added Question")

    # 4. Add a submission
    sub = Submission(user_id=user.id, quiz_id=quiz.id, score=10)
    db.session.add(sub)
    db.session.commit()
    print("DEBUG: Added Submission")

    # 5. Attempt to delete the quiz
    try:
        print("DEBUG: Attempting to delete quiz...")
        db.session.delete(quiz)
        db.session.commit()
        print("SUCCESS: Quiz deleted successfully (Cascade worked!)")
        
        # Verify deletion
        q_check = Question.query.filter_by(quiz_id=quiz.id).first()
        s_check = Submission.query.filter_by(quiz_id=quiz.id).first()
        if q_check or s_check:
            print(f"FAILURE: Orphans remaining! Questions: {q_check}, Submissions: {s_check}")
        else:
            print("SUCCESS: All orphans deleted.")
            
    except Exception as e:
        print(f"ERROR: Deletion failed: {e}")
        db.session.rollback()
