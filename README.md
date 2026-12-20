# Full Stack To-Do List Application

A full-stack To-Do List application built using React, Node.js, Express.js, and MongoDB. It allows users to create an account, log in, and manage their personal tasks.

## Features

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected dashboard
- Create, view, update, and delete tasks
- Mark tasks as completed or pending
- View task progress and statistics
- Each user can access only their own tasks
- MongoDB database integration

## Technologies Used

**Frontend**
- React.js
- Vite
- React Router
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

## Project Structure

```text
todo-list-fullstack/
│
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── db.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── index.html
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Yusufali63/todo-list-fullstack.git
```

### 2. Set Up the Backend

```bash
cd todo-list-fullstack/backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend server:

```bash
npm run dev
```

The backend will run at `http://localhost:5000`.

### 3. Set Up the Frontend

Open another terminal:

```bash
cd todo-list-fullstack/frontend
npm install
npm run dev
```

The frontend will run at `http://localhost:5173`.

## How to Use

1. Open the application in your browser.
2. Create a new account using the signup page.
3. Log in with your email and password.
4. Add new tasks to your dashboard.
5. Edit, complete, or delete your tasks.
6. Log out when finished.

## Authentication and Security

- Passwords are hashed before being stored in the database.
- JWT tokens are used to authenticate users.
- Protected routes prevent unauthenticated access.
- Tasks are associated with individual user accounts.

## Database

The application uses MongoDB to store user accounts and tasks.

## Author

**Yusuf Ali**

GitHub: [Yusufali63](https://github.com/Yusufali63)
