from app import create_app, db
from app.models import Quiz, Question, Submission

app = create_app()

with app.app_context():
    quiz = Quiz.query.filter_by(title='Science').first()
    if quiz:
        print(f"FOUND QUIZ: ID={quiz.id}, Title='{quiz.title}'")
        print(f"  Questions: {len(quiz.questions)}")
        for q in quiz.questions:
            print(f"    - QID={q.id}: {q.text}")
            
        print(f"  Submissions: {len(quiz.submissions)}")
        for s in quiz.submissions:
            print(f"    - SID={s.id}: User={s.user_id}, Score={s.score}")
            
        # Check for any submissions that might be linked via raw SQL but not ORM?
        # Unlikely if foreign keys are correct.
    else:
        print("Quiz 'Science' not found in DB.")
