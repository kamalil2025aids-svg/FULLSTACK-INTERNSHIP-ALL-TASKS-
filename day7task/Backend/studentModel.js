import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Student name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Student email is required'],
        unique: true,
        trim: true,
        lowercase: true
    }
}, { timestamps: true });

const Student = mongoose.model('Student', studentSchema);

export default Student;
