const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');

exports.signup_get = (req, res) => {
  res.render('signup_form', { title: 'Sign Up' });
};

exports.signup_post = [
  body('first_name').trim().notEmpty().withMessage('First name required').escape(),
  body('last_name').trim().notEmpty().withMessage('Last name required').escape(),
  body('username')
    .trim()
    .isEmail()
    .withMessage('Valid email required')
    .custom(async (value) => {
      const result = await pool.query('SELECT * FROM "user" WHERE username = $1', [value]);
      if (result.rows.length > 0) {
        throw new Error('Email already in use');
      }
      return true;
    })
    .normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),

  async (req, res, next) => {
    const errors = validationResult(req);
    const { first_name, last_name, username, password } = req.body;

    if (!errors.isEmpty()) {
      return res.render('signup_form', {
        title: 'Sign Up',
        errors: errors.array(),
        user: { first_name, last_name, username },
      });
    }

    try {
      const hash = await bcrypt.hash(password, 10);
      await pool.query(
        `INSERT INTO "user" (first_name, last_name, username, password_hash)
         VALUES ($1, $2, $3, $4)`,
        [first_name, last_name, username, hash]
      );
      res.redirect('/auth/login');
    } catch (err) {
      next(err);
    }
  },
];

exports.login_get = (req, res) => {
  res.render('login_form', { title: 'Log In' });
};

exports.logout_get = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/');
  });
};

exports.join_get = (req, res) => {
  if (!req.user) return res.redirect('/auth/login');
  res.render('join_form', { title: 'Join the Club' });
};

exports.join_post = [
  body('passcode').trim().notEmpty().withMessage('Passcode required'),

  async (req, res, next) => {
    if (!req.user) return res.redirect('/auth/login');

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('join_form', {
        title: 'Join the Club',
        errors: errors.array(),
      });
    }

    const { passcode } = req.body;

    if (passcode !== process.env.CLUB_PASSCODE) {
      return res.render('join_form', {
        title: 'Join the Club',
        errors: [{ msg: 'Incorrect passcode' }],
      });
    }

    try {
      await pool.query('UPDATE "user" SET is_member = true WHERE id = $1', [req.user.id]);
      req.user.is_member = true;
      res.redirect('/');
    } catch (err) {
      next(err);
    }
  },
];

exports.admin_get = (req, res) => {
  if (!req.user) return res.redirect('/auth/login');
  res.render('admin_form', { title: 'Become Admin' });
};

exports.admin_post = [
  body('passcode').trim().notEmpty().withMessage('Passcode required'),

  async (req, res, next) => {
    if (!req.user) return res.redirect('/auth/login');

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('admin_form', {
        title: 'Become Admin',
        errors: errors.array(),
      });
    }

    const { passcode } = req.body;

    if (passcode !== process.env.ADMIN_PASSCODE) {
      return res.render('admin_form', {
        title: 'Become Admin',
        errors: [{ msg: 'Incorrect admin passcode' }],
      });
    }

    try {
      await pool.query('UPDATE "user" SET is_admin = true WHERE id = $1', [req.user.id]);
      req.user.is_admin = true;
      res.redirect('/');
    } catch (err) {
      next(err);
    }
  },
];
