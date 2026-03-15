const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/career-recommendation', authMiddleware, aiController.recommendCareer);
router.post('/generate-roadmap', authMiddleware, aiController.generateRoadmap);
router.post('/chat', authMiddleware, aiController.mentorChat);
router.post('/generate-test', authMiddleware, aiController.generateTest);
router.get('/resources', authMiddleware, aiController.generateResources);

module.exports = router;
