// src/app.ts
import express from 'express';
import cors from 'cors';
import path from 'path';
import attendanceRoutes from './routes/attendance.routes';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/assets', express.static(path.resolve(process.cwd(), 'assets')));

app.use('/api/attendance', attendanceRoutes);

export default app;
