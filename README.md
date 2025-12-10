# BrainBlast - Premium Quiz Platform

A full-stack, premium-designed quiz application built with Flask and React. Features a glassmorphic UI, real-time feedback, role-based access control (Admin/User), and responsive design.

## 🚀 Features

-   **Premium UI/UX**: Modern Glassmorphism design with `Framer Motion` animations and `React Hot Toast` notifications.
-   **Role-Based Access**:
    -   **Admins**: Create, Edit, Delete Quizzes and Questions. View global submissions.
    -   **Users**: Play quizzes, view persistent history, and check the global leaderboard.
-   **Real-time Features**: Live timer during quizzes, instinctual feedback on answers.
-   **Responsive**: Optimized for Desktop, Tablet, and Mobile.
-   **Secure**: JWT Authentication and Password Hashing.

## 🛠️ Tech Stack

-   **Backend**: Python, Flask, SQLAlchemy (SQLite), Flask-Migrate, JWT-Extended.
-   **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Axios.

## 📋 Prerequisites

-   **Node.js** (v18+)
-   **Python** (v3.8+)

## ⚡ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd quiz-platform
```

### 2. Backend Setup
Navigate to the backend directory and set up the Python environment.

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Initialize Database
flask db init
flask db migrate -m "Initial migration"
flask db upgrade

# Seed Database (Optional - Creates Admin user and sample quiz)
python seed.py

# Run Server
python run.py
```
*The backend will start at `http://127.0.0.1:5000`*

### 3. Frontend Setup
Open a new terminal, navigate to the frontend directory.

```bash
cd frontend

# Install dependencies
npm install

# Run Development Server
npm run dev
```
*The application should automatically open at `http://localhost:5173`*

## 🔑 Default Credentials (from seed.py)

-   **Admin User**:
    -   Username: `admin`
    -   Password: `password`
-   **Regular User**:
    -   Username: `student`
    -   Password: `password`

## 📱 Usage Guide

### For Admins
1.  Log in using admin credentials.
2.  Click **Admin Panel** in the Navbar.
3.  Use the **"+ Create New Quiz"** button to start a new quiz.
4.  Add questions to your quiz via the "Questions" action button.
5.  **Note**: Admins are restricted from playing quizzes to ensure fair competition. Use the "Edit" button to preview content.

### For Users
1.  Sign up or Log in.
2.  Browse available challenges on the **Home** page.
3.  Click **"Play Quiz"** to start.
4.  Complete the quiz before the timer runs out!
5.  Check your rank on the **Leaderboard** or review past attempts in **History**.

## 🔧 Troubleshooting

-   **500 Internal Server Error**: Ensure your virtual environment is activated and `flask db upgrade` was run successfully.
-   **CORS Error**: Verify the backend is running on port 5000 and frontend on 5173. Check `backend/app/__init__.py` for CORS settings.
-   **"Token has expired"**: Log out and log back in to refresh your JWT token.

---
*Built with ❤️ by BrainBlast Team*
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/04cf07b5-d490-4760-8637-34e651a79628" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/a53d3dff-2180-4d18-981a-69d5c8ac247b" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/f5f944df-46a3-40a8-a5ff-fd5956ed9cd1" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/b285f5bb-fcf8-48ea-a320-243a47ca320f" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/80d1f2ae-bd77-4b67-8d81-9e9b0721319f" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/281b4832-8776-48df-9dad-51ff7568ee8f" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/5fc2dd07-fbfd-462e-a443-7a8ad2573eaf" />

