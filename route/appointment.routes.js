import express from "express";
import { body } from "express-validator";

import {
    createAppointment,
    getAppointmentById,
    getAppointmentsForPatient,
    getAppointmentsForDoctor,
    confirmAppointment,
    cancelAppointment,
    completeAppointment,
    updateAppointmentPaymentStatus,
    updateAppointmentVideoStatus,
    updateAppointmentFaceVerification,
    verifyVideoAccess,
    getDoctorTodayAppointments,
    sendAppointmentReminderController,
} from "../controller/appointment.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import roleMiddleware from "../middleware/role.middleware.js";
import validateMiddleware from "../middleware/validate.middleware.js";
import { uploadSingle } from "../middleware/upload.middleware.js";

const router = express.Router();

router.post(
    "/",
    authMiddleware,
    [
        body("patientId").notEmpty().withMessage("patientId is required"),
        body("doctorId").notEmpty().withMessage("doctorId is required"),
        body("appointmentDate").notEmpty().withMessage("appointmentDate is required"),
        body("appointmentTime").notEmpty().withMessage("appointmentTime is required"),
        body("fee").notEmpty().withMessage("fee is required"),
    ],
    validateMiddleware,
    createAppointment
);

router.get("/:appointmentId", authMiddleware, getAppointmentById);

router.get("/patient/:patientId", authMiddleware, getAppointmentsForPatient);
router.get("/doctor/:doctorId", authMiddleware, getAppointmentsForDoctor);

router.put("/:appointmentId/confirm", authMiddleware, confirmAppointment);
router.put("/:appointmentId/cancel", authMiddleware, cancelAppointment);
router.put("/:appointmentId/complete", authMiddleware, completeAppointment);

router.put("/:appointmentId/payment-status", authMiddleware, updateAppointmentPaymentStatus);
router.put("/:appointmentId/video-status", authMiddleware, updateAppointmentVideoStatus);

router.put(
    "/:appointmentId/face-verification",
    authMiddleware,
    uploadSingle("image"),
    updateAppointmentFaceVerification
);

router.get("/:appointmentId/video-access", authMiddleware, verifyVideoAccess);

router.get("/doctor/:doctorId/today", authMiddleware, getDoctorTodayAppointments);

router.post("/:appointmentId/send-reminder", authMiddleware, sendAppointmentReminderController);

export default router;