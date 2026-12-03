import mongoose from 'mongoose';

import {
    Student,
    createStudent,
    findStudents,
    findOneStudent
} from './StudentSchema.js';

await mongoose.connect('mongodb://127.0.0.1:27017/college');

// Clean and prepare initial state with Kavi
await Student.deleteMany({});
await Student.create({
    name: 'Kavi',
    age: 19,
    email: 'kavi@gmail.com',
    role: 'student'
});

await createStudent();
await findStudents();
await findOneStudent();

await mongoose.disconnect();
