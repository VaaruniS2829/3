//npm install express mongoose passport passport-local express-session bcrypt
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('passport');
const bcrypt = require('bcrypt');

const User = require('./models/User');
const Student = require('./models/Student');
const authorize = require('./middleware/authorize');

const app = express();

mongoose.connect('mongodb://127.0.0.1:27017/CollegeDB')
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || 'collegeSecret123',
    resave: false,
    saveUninitialized: false
}));

require('./config/passport')(passport);

app.use(passport.initialize());
app.use(passport.session());

app.post('/register', async (req, res) => {
    try {
        const hashedPassword = await bcrypt.hash(req.body.password, 10);

        const user = new User({
            username: req.body.username,
            password: hashedPassword,
            role: 'user'
        });

        await user.save();

        res.status(201).json({
            message: "User registered successfully"
        });

    } catch (err) {
        res.status(400).json({
            message: "Registration failed"
        });
    }
});

app.post('/login', passport.authenticate('local'), (req, res) => {
    res.json({
        message: "Login successful",
        username: req.user.username,
        role: req.user.role
    });
});

app.get('/', (req, res) => {
    res.send("Welcome to College Management System");
});

app.get('/admin', authorize('admin'), (req, res) => {
    res.json({
        message: "Welcome Admin. You can manage student records."
    });
});

app.post('/students', authorize('admin'), async (req, res) => {
    try {
        const student = new Student({
            usn: req.body.usn,
            name: req.body.name,
            branch: req.body.branch,
            semester: req.body.semester
        });

        await student.save();

        res.json({
            message: "Student added successfully",
            student: student
        });

    } catch (err) {
        res.status(400).json({
            message: "Student insertion failed"
        });
    }
});

app.get('/students', authorize('admin', 'user'), async (req, res) => {
    try {
        const students = await Student.find();

        res.json({
            message: "Student records retrieved successfully",
            students: students
        });

    } catch (err) {
        res.status(500).json({
            message: "Error retrieving student records"
        });
    }
});

app.delete('/students/:id', authorize('admin'), async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student record deleted successfully",
            deletedStudent: student
        });

    } catch (err) {
        res.status(500).json({
            message: "Error deleting student record"
        });
    }
});

app.post('/logout', (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }

        req.session.destroy(() => {
            res.json({
                message: "Logged out successfully"
            });
        });
    });
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});

module.exports = app;
