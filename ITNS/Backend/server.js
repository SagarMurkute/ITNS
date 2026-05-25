import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import { createClient } from 'redis';
import cors from 'cors';
import dotenv from 'dotenv';
import Match from './models/Match.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

const redisClient = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6367' });
redisClient.on('error', (err) => console.error('Redis Server Error', err));
await redisClient.connect();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/itns')
  .then(() => console.log('MongoDB Engine Online'))
  .catch(err => console.error('MongoDB Initialization Failed:', err));

io.on('connection', (socket) => {
  socket.on('joinMatch', async (matchId) => {
    socket.join(matchId);
    const cachedData = await redisClient.get(`match:${matchId}`);
    if (cachedData) {
      socket.emit('scoreUpdate', JSON.parse(cachedData));
    } else {
      const dbMatch = await Match.findById(matchId);
      if (dbMatch) {
        await redisClient.setEx(`match:${matchId}`, 5, JSON.stringify(dbMatch));
        socket.emit('scoreUpdate', dbMatch);
      }
    }
  });
});

app.post('/api/match/:id/ball', async (req, res) => {
  try {
    const { id } = req.params;
    const { over, ball, event, scoreText, description, updatedMatchState } = req.body;

    const updatedMatch = await Match.findByIdAndUpdate(
      id,
      { 
        $set: { liveState: updatedMatchState.liveState, innings: updatedMatchState.innings },
        $push: { commentary: { $each: [{ over, ball, event, scoreText, description }], $position: 0 } }
      },
      { new: true }
    );

    if (!updatedMatch) return res.status(404).json({ error: "Match entity target not found." });

    await redisClient.setEx(`match:${id}`, 5, JSON.stringify(updatedMatch));
    io.to(id).emit('scoreUpdate', updatedMatch);

    return res.status(200).json(updatedMatch);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => console.log(`ITNS Operational Engine deployed on port ${PORT}`));