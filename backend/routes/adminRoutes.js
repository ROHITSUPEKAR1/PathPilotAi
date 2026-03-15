const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');

// Role check middleware (optional but recommended)
const adminCheck = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
    }
    next();
};

router.post('/resource', authMiddleware, adminCheck, adminController.addResource);
router.delete('/resource/:id', authMiddleware, adminCheck, adminController.deleteResource);
router.post('/test', authMiddleware, adminCheck, adminController.addTest);

module.exports = router;
