const express = require('express');
const router = express.Router();
const onboardingController = require('../controllers/onboardingController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/submit', authMiddleware, onboardingController.submitOnboarding);
router.post('/select-career', authMiddleware, onboardingController.selectCareer);
router.post('/select-duration', authMiddleware, onboardingController.selectDuration);
router.get('/status', authMiddleware, onboardingController.getOnboardingStatus);
router.get('/roadmap', authMiddleware, onboardingController.getRoadmap);
router.get('/consistency', authMiddleware, onboardingController.getConsistency);
router.post('/log-activity', authMiddleware, onboardingController.logActivity);

module.exports = router;
