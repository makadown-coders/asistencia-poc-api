// src/app.ts
import express from 'express';
import cors from 'cors';
import attendanceRoutes from './routes/attendance.routes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/attendance', attendanceRoutes);

export default app;