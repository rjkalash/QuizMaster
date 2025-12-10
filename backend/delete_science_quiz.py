from app import create_app, db
from app.models import Quiz

app = create_app()

with app.app_context():
    quiz = Quiz.query.filter_by(title='Science').first()
    if quiz:
        print(f"DEBUG: Found Science Quiz ID={quiz.id}")
        try:
            db.session.delete(quiz)
            db.session.commit()
            print("SUCCESS: Quiz 'Science' deleted via script.")
        except Exception as e:
            print(f"ERROR: Failed to delete: {e}")
            db.session.rollback()
    else:
        print("Quiz 'Science' not found.")
