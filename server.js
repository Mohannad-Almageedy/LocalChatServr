const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const ip = require('ip');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./routes/authRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Routes
app.use('/api', authRoutes);
app.use('/api', uploadRoutes);

app.get('/', (req, res) => {
    res.send('Local Chat Server is running');
});

// Socket.io Setup
const io = new Server(server, {
    cors: {
        origin: "*", // Allow all origins for local network access
        methods: ["GET", "POST"]
    }
});

// Store connected users
let users = {};

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('join', (username) => {
        users[socket.id] = { username, id: socket.id };
        io.emit('userList', Object.values(users));
        socket.broadcast.emit('message', {
            user: 'System',
            text: `${username} has joined the chat`,
            timestamp: new Date()
        });
    });

    socket.on('sendMessage', (message) => {
        io.emit('message', message);
    });

    socket.on('typing', (isTyping) => {
        const user = users[socket.id];
        if (user) {
            socket.broadcast.emit('typing', { user: user.username, isTyping });
        }
    });

    socket.on('disconnect', () => {
        const user = users[socket.id];
        if (user) {
            delete users[socket.id];
            io.emit('userList', Object.values(users));
            socket.broadcast.emit('message', {
                user: 'System',
                text: `${user.username} has left the chat`,
                timestamp: new Date()
            });
        }
        console.log('User disconnected:', socket.id);
    });
});

// Start Server
const PORT = process.env.PORT || 5000;
const HOST_IP = ip.address();

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://${HOST_IP}:${PORT}`);
});
