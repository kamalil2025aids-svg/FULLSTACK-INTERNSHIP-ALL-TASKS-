import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import 'dotenv/config';

import studentRoutes from './studentRoutes.js';

const app = express();
const port = process.env.PORT || 3000;
const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_db';

// Middleware
app.use(cors());
app.use(express.json());
app.use(helmet());

// Home route
app.get('/', (req, res) => {
    res.send('Hello World!');
});

// Student routes
app.use('/students', studentRoutes);

// Connect to MongoDB and start server
mongoose.connect(mongoURI)
    .then(() => {
        console.log('Connected to MongoDB successfully');
        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err);
    });
