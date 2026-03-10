import { Router } from 'express';
import { AttendanceController } from '../controllers/attendance.controller';

const router = Router();
const attendanceController = new AttendanceController();

router.post('/preview', attendanceController.generateAttendance);
router.post('/report', attendanceController.generateAttendanceReport);
router.post('/report/pdf', attendanceController.generateAttendanceReportPdf);

export default router;
