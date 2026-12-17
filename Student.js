const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    usn: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    branch: {
        type: String,
        required: true
    },
    semester: {
        type: Number,
        required: true
    }
});

module.exports = mongoose.model('Student', studentSchema);
