const { body, validationResult } = require('express-validator');
const pool = require('../db/pool');

exports.index = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT message.*, "user".first_name, "user".last_name
       FROM message
       JOIN "user" ON message.author_id = "user".id
       ORDER BY created_at DESC`
    );

    res.render('index', {
      title: 'Clubhouse',
      messages: result.rows,
    });
  } catch (err) {
    next(err);
  }
};

exports.message_create_get = (req, res) => {
  if (!req.user) return res.redirect('/auth/login');
  res.render('message_form', { title: 'New Message' });
};

exports.message_create_post = [
  body('title').trim().notEmpty().withMessage('Title required').escape(),
  body('text').trim().notEmpty().withMessage('Message text required').escape(),

  async (req, res, next) => {
    if (!req.user) return res.redirect('/auth/login');

    const errors = validationResult(req);
    const { title, text } = req.body;

    if (!errors.isEmpty()) {
      return res.render('message_form', {
        title: 'New Message',
        errors: errors.array(),
        message: { title, text },
      });
    }

    try {
      await pool.query(
        `INSERT INTO message (title, text, author_id)
         VALUES ($1, $2, $3)`,
        [title, text, req.user.id]
      );
      res.redirect('/');
    } catch (err) {
      next(err);
    }
  },
];

exports.message_delete_post = async (req, res, next) => {
  if (!req.user || !req.user.is_admin) {
    return res.status(403).send('Forbidden');
  }

  const id = req.params.id;

  try {
    await pool.query('DELETE FROM message WHERE id = $1', [id]);
    res.redirect('/');
  } catch (err) {
    next(err);
  }
};
