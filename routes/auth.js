const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const passport = require('passport');

router.get('/signup', authController.signup_get);
router.post('/signup', authController.signup_post);

router.get('/login', authController.login_get);
router.post(
  '/login',
  passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/auth/login',
  })
);

router.get('/logout', authController.logout_get);

router.get('/join', authController.join_get);
router.post('/join', authController.join_post);

router.get('/admin', authController.admin_get);
router.post('/admin', authController.admin_post);

module.exports = router;
