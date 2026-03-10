// src/routes/attendance.routes.ts
import { Router } from 'express';
import { AttendanceController } from '../controllers/attendance.controller';

const router = Router();
const attendanceController = new AttendanceController();

router.post('/generate-attendance', attendanceController.generateAttendance);

export default router;