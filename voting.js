const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const cors = require('cors');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});
const prisma = new PrismaClient();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Add this line to serve static files

// Root route handler
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Polling API',
    endpoints: {
      users: {
        create: 'POST /api/users',
        getById: 'GET /api/users/:id'
      },
      polls: {
        create: 'POST /api/polls',
        getById: 'GET /api/polls/:id'
      },
      votes: {
        submit: 'POST /api/votes'
      }
    }
  });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected');
  
  socket.on('join-poll', (pollId) => {
    socket.join(pollId);
  });
  
  socket.on('leave-poll', (pollId) => {
    socket.leave(pollId);
  });
});

// User Routes
app.post('/api/users', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);
    
    const user = await prisma.user.create({
      data: { name, email, passwordHash }
    });
    
    res.json({ id: user.id, name: user.name, email: user.email });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: { id: true, name: true, email: true }
    });
    res.json(user);
  } catch (error) {
    res.status(404).json({ error: 'User not found' });
  }
});

// Poll Routes
app.post('/api/polls', async (req, res) => {
  try {
    const { question, options, creatorId } = req.body;
    
    const poll = await prisma.poll.create({
      data: {
        question,
        creator: { connect: { id: creatorId } },
        options: {
          create: options.map(text => ({ text }))
        }
      },
      include: { options: true }
    });
    
    res.json(poll);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/polls/:id', async (req, res) => {
  try {
    const poll = await prisma.poll.findUnique({
      where: { id: req.params.id },
      include: {
        options: {
          include: {
            _count: {
              select: { voters: true }
            }
          }
        }
      }
    });
    res.json(poll);
  } catch (error) {
    res.status(404).json({ error: 'Poll not found' });
  }
});

// Vote Route
app.post('/api/votes', async (req, res) => {
  try {
    const { userId, optionId } = req.body;
    
    const option = await prisma.pollOption.update({
      where: { id: optionId },
      data: {
        voters: {
          connect: { id: userId }
        }
      },
      include: {
        poll: {
          include: {
            options: {
              include: {
                _count: {
                  select: { voters: true }
                }
              }
            }
          }
        }
      }
    });

    // Broadcast updated results to all clients viewing this poll
    io.to(option.poll.id).emit('vote-update', {
      pollId: option.poll.id,
      options: option.poll.options.map(opt => ({
        id: opt.id,
        text: opt.text,
        votes: opt._count.voters
      }))
    });
    
    res.json(option);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

httpServer.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
