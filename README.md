# Real-Time Polling Application API

A real-time polling application backend service built with Node.js, Express, PostgreSQL, Prisma, and Socket.IO.

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure the database:
   - Create a PostgreSQL database named `polling_app`
   - Update `.env` file with your database credentials if needed

3. Initialize the database:
   ```bash
   npx prisma migrate dev
   ```

4. Start the server:
   ```bash
   node voting.js
   ```

## API Endpoints

### Users
- POST `/api/users` - Create a new user
- GET `/api/users/:id` - Get user details

### Polls
- POST `/api/polls` - Create a new poll
- GET `/api/polls/:id` - Get poll details with options and vote counts

### Votes
- POST `/api/votes` - Submit a vote for a poll option

## WebSocket Events

### Client -> Server
- `join-poll` - Join a specific poll room (param: pollId)
- `leave-poll` - Leave a poll room (param: pollId)

### Server -> Client
- `vote-update` - Receive real-time vote updates for a poll

## Example Usage

1. Create a user:
```bash
curl -X POST http://localhost:3000/api/users -H "Content-Type: application/json" -d '{"name": "John Doe", "email": "john@example.com", "password": "password123"}'
```

2. Create a poll:
```bash
curl -X POST http://localhost:3000/api/polls -H "Content-Type: application/json" -d '{"question": "Favorite color?", "options": ["Red", "Blue", "Green"], "creatorId": "user-id-here"}'
```

3. Submit a vote:
```bash
curl -X POST http://localhost:3000/api/votes -H "Content-Type: application/json" -d '{"userId": "user-id-here", "optionId": "option-id-here"}'
```