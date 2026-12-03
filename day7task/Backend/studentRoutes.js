import express from 'express';
import Student from './studentModel.js';

const router = express.Router();

// GET - Get all students
router.get('/', async (req, res) => {
    try {
        const students = await Student.find();
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST - Add student
router.post('/', async (req, res) => {
    try {
        const { name, email } = req.body;
        const newStudent = await Student.create({ name, email });
        res.status(201).json({
            message: "Student added successfully",
            student: newStudent
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET - Get student by ID
router.get('/:id', async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }
        res.status(200).json(student);
    } catch (error) {
        res.status(400).json({ error: "Invalid student ID or error retrieving student" });
    }
});

// PUT - Update student
router.put('/:id', async (req, res) => {
    try {
        const { name, email } = req.body;
        const updatedStudent = await Student.findByIdAndUpdate(
            req.params.id,
            { name, email },
            { new: true, runValidators: true }
        );

        if (!updatedStudent) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student updated successfully",
            student: updatedStudent
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// DELETE - Delete student
router.delete('/:id', async (req, res) => {
    try {
        const deletedStudent = await Student.findByIdAndDelete(req.params.id);
        if (!deletedStudent) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted successfully"
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
