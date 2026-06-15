# Real-Time Group Chat Application

## Overview

A full-stack real-time group chat application that allows users to communicate instantly through group conversations. The application supports secure user authentication, live messaging using WebSockets, file sharing, AI-powered reply suggestions, and automated chat archiving.

This project demonstrates backend development, real-time communication, database management, cloud storage integration, and AI feature implementation.

---

## Features

### User Authentication

* User registration and login
* Password hashing using BCrypt
* JWT-based authentication and authorization
* Protected API routes

### Real-Time Messaging

* Instant message delivery using Socket.IO
* Group chat support
* Personal chat support
* Live communication without page refresh

### File Sharing

* Upload files directly to AWS S3
* Secure file storage
* Temporary signed URLs for file access

### AI-Powered Chat Assistance

* Smart reply suggestions using Google Gemini AI
* Message continuation suggestions
* Faster communication experience

### Chat Management

* Store chat history in MySQL database
* Retrieve previous messages
* Automated chat archiving using scheduled cron jobs

### Database Integration

* MySQL database
* Sequelize ORM
* Structured data models and relationships

---

## Tech Stack

### Frontend

* HTML
* CSS
* JavaScript

### Backend

* Node.js
* Express.js

### Real-Time Communication

* Socket.IO

### Database

* MySQL
* Sequelize ORM

### Authentication

* JWT (JSON Web Token)
* BCrypt

### Cloud Storage

* AWS S3

### AI Integration

* Google Gemini API

### Scheduling

* Node-Cron

---

## Project Structure

```text
project/
│
├── frontend_gropuchat/
│   ├── login.html
│   ├── signup.html
│   ├── chat.html
│   ├── login.js
│   ├── signup.js
│   └── chat.js
│
├── gropu_chat_backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routers/
│   ├── socketIo/
│   ├── cron/
│   ├── app.js
│   └── dbconnection.js
│
└── README.md
```

---

## How It Works

1. Users create an account and log in securely.
2. JWT tokens are generated after successful authentication.
3. Users join the chat application.
4. Socket.IO establishes a real-time connection.
5. Messages are delivered instantly to connected users.
6. Files can be uploaded and stored in AWS S3.
7. Gemini AI generates smart reply suggestions.
8. Older chats are archived automatically through scheduled jobs.

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
cd project-folder
```

### Install Backend Dependencies

```bash
cd gropu_chat_backend
npm install
```

### Configure Environment Variables

Create a `.env` file inside the backend folder:

```env
JWT_SECRET=your_secret_key

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password
DB_NAME=chatdb

AWS_REGION=your_region
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_BUCKET_NAME=your_bucket

GEMINI_API_KEY=your_api_key
```

### Start Backend Server

```bash
npm start
```

### Open Frontend

Open:

```text
login.html
```

in your browser.

---

## Key Learning Outcomes

* REST API Development
* Authentication and Authorization
* Real-Time Communication with Socket.IO
* MySQL Database Design
* Cloud Storage Integration (AWS S3)
* AI Integration using Gemini
* Backend Architecture and Middleware
* Scheduled Background Jobs

---

## Future Improvements

* Message reactions
* Read receipts
* Online/offline status
* Voice and video calling
* Group management controls
* End-to-end encryption
* Mobile responsive UI

---

## Author

Jagannath Parida

Backend Developer | Java | Node.js | MySQL | Real-Time Applications
