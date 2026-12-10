StudyTrack ReadME:
---------------------------------
# What the app is

StudyTrack is a full-stack productivity application designed to help college students organize assignments, manage deadlines, and track academic progress.

## Setup Instructions

1. Clone the repository.
2. Run 'npm install'.
3. Create a PostgreSQL database using Neon.
4. Create a .env file using .env.example as a template.
5. Configure DATABASE_URL, SESSION_SECRET, and PORT.
6. Run 'npm start'.
7. Open 'http://localhost:port'

### Deployed App
https://studytrack-bs7s.onrender.com/

#### Features

- Able to create, view, update, and delete assignments.
- User registration, login, and logout.
- Modified PostgreSQL data storage.
- Motivational quotes with and through the DummyJSON API.


##### Database Schema

| Method | Endpoint | Description |
|---|---|---|
| GET | '/api/tasks' | See assignments |
| POST | '/api/tasks' | Create an assignment |
| PUT | '/api/tasks/:id' | Update an assignment |
| DELETE | '/api/tasks/:id' | Delete an assignment |
| POST | '/api/auth/register' | Register account |
| POST | '/api/auth/login' | Log in |
| POST | '/api/auth/logout' | Log out |
| GET | '/api/quote' | Get a motivational quote |
----------------------------------------------------------------
# Reflection

## Design Choices
For my frontend, I used vanilla javascript for it's familiarity and flexibility. 
For my backend, I used Express because of it's flexibility and it's handling of my login-logout user authentication.


### Challenges

My main challenges were including database configuration, directory errors and session authentication.

#### Learning Outcomes
Completing this project was hard. However, my understanding and practical application of CRUD operations and frontend-backend communication increased.

##### Future Improvement
In the future, I would like to add a calendar to my web app. Maybe under the quote of the day, and add the assignments inside the calendar.


### Future Work

Future improvements include assignment priorities, calendar integration, deadline notifications, and productivity analytics.
