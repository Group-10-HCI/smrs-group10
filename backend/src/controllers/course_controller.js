const asyncHandler = require('../utils/asyncHandler');
const Course = require('../models/Course');
const StudentProfile = require('../models/StudentProfile');

// Admin only (FR-010)
const createCourse = asyncHandler(async (req, res) => {
    const course = await Course.create(req.body);
    res.status(201).json({ success: true, data: course });
});

// Anyone can search and filter (FR-013, FR-014)
const getCourses = asyncHandler(async (req, res) => {
    const { search, level, semester } = req.query;

    let query = { status: 'active' };

    // If the user is a student, ONLY show courses for their programme
    if (req.user.role === 'student') {
        const profile = await StudentProfile.findOne({ user: req.user._id });

        if (!profile || !profile.programme) {
            // If they have no programme, return an empty list immediately
            return res.json({ success: true, count: 0, data: [], message: 'No programme assigned.' });
        }

        query.programme = profile.programme;
    }

    // Add search filter (if they typed something)
    if (search) {
        query.$or = [
            { code: { $regex: search, $options: 'i' } },
            { name: { $regex: search, $options: 'i' } }
        ];
    }

    if (level) query.level = Number(level);
    if (semester) query.semester = Number(semester);

    const courses = await Course.find(query).populate('programme', 'name code');

    res.json({ success: true, count: courses.length, data: courses });
});

module.exports = { createCourse, getCourses };