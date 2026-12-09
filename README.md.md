# HabitForge – Gamified Habit Tracking App

## 1. Project Overview

HabitForge is a full-stack web application designed to help users build and maintain daily habits through gamification.

Users can register, log in, create habits, track their daily progress, earn XP points, level up, and view their habit completion history.

## 2. Technologies Used

**Frontend:**
- HTML
- CSS
- JavaScript

**Backend:**
- Node.js
- Express.js

**Database:**
- MySQL

**Other Tools:**
- MySQL Workbench
- Visual Studio Code

## 3. Main Features

- User Registration and Login
- Secure Password Hashing
- JWT Authentication
- Create and Manage Habits
- Daily Habit Completion Tracking
- XP Points and Level System
- Calendar Completion History
- User Profile
- Dashboard

## 4. Project Structure

- frontend – Frontend HTML, CSS and JavaScript files
- backend – Node.js and Express.js server
- habitforge.sql – Database export file

## 5. Setup Instructions

### Requirements

Install the following software:
- Node.js
- MySQL Server
- MySQL Workbench
- Visual Studio Code

### Database Setup

1. Open MySQL Workbench.
2. Create a database named `habitforge`.
3. Import the `habitforge.sql` file.

### Backend Setup

1. Open the backend folder in VS Code.
2. Open the terminal.
3. Run:

```bash
npm install
```

4. Create a `.env` file inside the backend folder.
5. Add your own database credentials and JWT secret:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=habitforge
JWT_SECRET=YOUR_SECRET_KEY
PORT=5000
```

6. Start the backend:

```bash
node server.js
```

### Frontend Setup

1. Open the frontend folder in VS Code.
2. Open `login.html` using Live Server.
3. Register a new account or log in.

## 6. Project Purpose

HabitForge aims to make habit building more engaging, organized, and motivating through progress tracking and gamification.

---

**Project Name:** HabitForge

**Project Type:** Full Stack Web Application