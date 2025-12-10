from app import create_app, db
from app.models import User, Quiz, Question

app = create_app()

def seed_data():
    with app.app_context():
        db.create_all()

        # Check if admin exists
        if User.query.filter_by(username='admin').first():
            print("Data already seeded!")
            return

        # Create Admin
        admin = User(username='admin', email='admin@example.com', role='Admin')
        admin.set_password('adminpass')
        db.session.add(admin)

        # Create User
        user = User(username='user', email='user@example.com', role='User')
        user.set_password('userpass')
        db.session.add(user)

        # Create Quiz 1
        quiz1 = Quiz(title='General Knowledge', description='Test your GK', duration_minutes=10)
        db.session.add(quiz1)
        db.session.flush()

        q1_questions = [
            Question(quiz_id=quiz1.id, text='capital of France?', option_a='Paris', option_b='London', option_c='Berlin', option_d='Madrid', correct_option='A'),
            Question(quiz_id=quiz1.id, text='2+2?', option_a='3', option_b='4', option_c='5', option_d='6', correct_option='B'),
            Question(quiz_id=quiz1.id, text='Color of sky?', option_a='Red', option_b='Blue', option_c='Green', option_d='Yellow', correct_option='B'),
            Question(quiz_id=quiz1.id, text='Python is a?', option_a='Snake', option_b='Language', option_c='Food', option_d='Car', correct_option='B'),
            Question(quiz_id=quiz1.id, text='Boiling point of water?', option_a='90C', option_b='100C', option_c='110C', option_d='120C', correct_option='B')
        ]
        db.session.add_all(q1_questions)

        # Create Quiz 2
        quiz2 = Quiz(title='Science Basics', description='Basic Science', duration_minutes=15)
        db.session.add(quiz2)
        db.session.flush()
        
        q2_questions = [
            Question(quiz_id=quiz2.id, text='H2O is?', option_a='Water', option_b='Air', option_c='Fire', option_d='Earth', correct_option='A'),
            Question(quiz_id=quiz2.id, text='Speed of light?', option_a='3x10^8', option_b='3x10^6', option_c='300', option_d='Infinite', correct_option='A'),
            Question(quiz_id=quiz2.id, text='Planet?', option_a='Sun', option_b='Moon', option_c='Earth', option_d='Star', correct_option='C'),
            Question(quiz_id=quiz2.id, text='Atom has?', option_a='Protons', option_b='Cells', option_c='Tissues', option_d='Organs', correct_option='A'),
            Question(quiz_id=quiz2.id, text='Hardest substance?', option_a='Gold', option_b='Diamond', option_c='Iron', option_d='Silver', correct_option='B')
        ]
        db.session.add_all(q2_questions)

        db.session.commit()
        print("Database seeded successfully!")

if __name__ == '__main__':
    seed_data()
