const express = require('express');
const passport = require('passport');
const router = express.Router();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Helper function to generate JWT token
const generateToken = (user) => {
  return user.getSignedJwtToken();
};

// ==================== GOOGLE ====================

// @route   GET /api/auth/google
// @desc    Auth with Google
// @access  Public
router.get('/google', 
  passport.authenticate('google', { 
    scope: ['profile', 'email'] 
  })
);

// @route   GET /api/auth/google/callback
// @desc    Google auth callback
// @access  Public
router.get('/google/callback',
  passport.authenticate('google', { 
    failureRedirect: `${FRONTEND_URL}/login?error=google_auth_failed`,
    session: false
  }),
  (req, res) => {
    const token = generateToken(req.user);
    res.redirect(`${FRONTEND_URL}/oauth/callback?token=${token}`);
  }
);

// ==================== GITHUB ====================

// @route   GET /api/auth/github
// @desc    Auth with GitHub
// @access  Public
router.get('/github',
  passport.authenticate('github', { 
    scope: ['user:email'] 
  })
);

// @route   GET /api/auth/github/callback
// @desc    GitHub auth callback
// @access  Public
router.get('/github/callback',
  passport.authenticate('github', { 
    failureRedirect: `${FRONTEND_URL}/login?error=github_auth_failed`,
    session: false
  }),
  (req, res) => {
    const token = generateToken(req.user);
    res.redirect(`${FRONTEND_URL}/oauth/callback?token=${token}`);
  }
);

// ==================== TWITTER ====================
// Note: Twitter OAuth requires OAuth 1.0a which needs additional setup
// For now, we'll create a placeholder that shows a message

router.get('/twitter', (req, res) => {
  res.redirect(`${FRONTEND_URL}/login?error=twitter_coming_soon`);
});

module.exports = router;

