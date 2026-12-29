const express = require('express');
const router = express.Router();
const { getSettings, updateSettings, resetSettings, sendTestEmail } = require('../controllers/settingsController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

router.get('/', getSettings);
router.get('/all', protect, admin, getSettings);
router.put('/', protect, admin, updateSettings);
router.post('/reset', protect, admin, resetSettings);
router.post('/test-email', protect, admin, sendTestEmail);

module.exports = router;
