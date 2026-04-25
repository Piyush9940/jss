import db from "../config/db.js";
import { createError, validateId } from "../utils/helper.js";

export const createPatientProfile = (userId, age, gender, history, allergies, medications) => {
    try {
        const validUserId = validateId(userId, "User ID");
        const validAge = Number(age);
        const normalizedGender = typeof gender === "string" ? gender.trim() : "";
        const normalizedHistory = typeof history === "string" ? history.trim() : "";
        const normalizedAllergies = typeof allergies === "string" ? allergies.trim() : "";
        const normalizedMedications = typeof medications === "string" ? medications.trim() : "";

        if (!Number.isInteger(validAge) || validAge <= 0) {
            throw createError("Valid age is required", 400);
        }

        if (!normalizedGender) {
            throw createError("Gender is required", 400);
        }

        const stmt = db.prepare(`
            INSERT INTO patients (
                user_id,
                age,
                gender,
                history,
                allergies,
                medications,
                created_at,
                updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `);

        return stmt.run(
            validUserId,
            validAge,
            normalizedGender,
            normalizedHistory || null,
            normalizedAllergies || null,
            normalizedMedications || null
        );
    } catch (error) {
        throw createError(error.message || "Failed to create patient profile", error.statusCode || 500);
    }
};

export const getPatientByUserId = (userId) => {
    try {
        const validUserId = validateId(userId, "User ID");

        const stmt = db.prepare(`
            SELECT *
            FROM patients
            WHERE user_id = ?
        `);

        return stmt.get(validUserId);
    } catch (error) {
        throw createError(error.message || "Failed to fetch patient profile", error.statusCode || 500);
    }
};

export const getAllPatients = () => {
    try {
        const stmt = db.prepare(`
            SELECT p.*, u.name, u.email
            FROM patients p
            JOIN users u ON p.user_id = u.id
            ORDER BY p.created_at DESC
        `);

        return stmt.all();
    } catch (error) {
        throw createError(error.message || "Failed to fetch patients", error.statusCode || 500);
    }
};