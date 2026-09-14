
const { sendOtpEmail } = require('../utils/mailer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const pool = require('../utils/db');

const generateToken = (user) => jwt.sign(
  { id: user.id, email: user.email, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

exports.register = async (req, res) => {
  try {
    const { full_name, password } = req.body;
    const email = req.body.email.trim().toLowerCase();

    const exists = await pool.query('SELECT id, is_verified FROM users WHERE email = $1', [email]);

    if (exists.rows[0] && exists.rows[0].is_verified) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const code = generateCode();
    const expires = new Date(Date.now() + 10 * 60 * 1000);

    let result;
    if (exists.rows[0]) {
      result = await pool.query(
        `UPDATE users SET full_name = $1, password = $2, verification_code = $3, verification_expires = $4
         WHERE email = $5 RETURNING id, full_name, email, role`,
        [full_name, hashed, code, expires, email]
      );
    } else {
      result = await pool.query(
        `INSERT INTO users (full_name, email, password, verification_code, verification_expires)
         VALUES ($1, $2, $3, $4, $5) RETURNING id, full_name, email, role`,
        [full_name, email, hashed, code, expires]
      );
    }

    console.log(`Verification code for ${email}: ${code}`);
    try {
      await sendOtpEmail(email, code);
    } catch (mailErr) {
      console.error('Failed to send OTP email:', mailErr.message);
    }

    res.json({
      success: true,
      message: 'Account created. Please verify your email.',
      data: { user: result.rows[0], verificationCode: process.env.NODE_ENV === 'development' ? code : undefined }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const { code } = req.body;
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1 AND verification_code = $2 AND verification_expires > NOW()',
      [email, code]
    );
    if (!result.rows[0]) return res.status(400).json({ success: false, message: 'Invalid or expired code' });

    await pool.query(
      'UPDATE users SET is_verified = true, verification_code = NULL, verification_expires = NULL WHERE id = $1',
      [result.rows[0].id]
    );

    const token = generateToken(result.rows[0]);
    res.json({ success: true, message: 'Email verified!', data: { token, user: result.rows[0] } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.resendCode = async (req, res) => {
  try {
    const { email } = req.body;
    const code = generateCode();
    const expires = new Date(Date.now() + 10 * 60 * 1000);
    await pool.query(
      'UPDATE users SET verification_code = $1, verification_expires = $2 WHERE email = $3',
      [code, expires, email]
    );
    console.log(`New verification code for ${email}: ${code}`);
    try {
      await sendOtpEmail(email, code);
    } catch (mailErr) {
      console.error('Failed to send OTP email:', mailErr.message);
    }
    res.json({ success: true, message: 'Code resent', data: { verificationCode: process.env.NODE_ENV === 'development' ? code : undefined } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user) return res.status(400).json({ success: false, message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password || '');
    if (!valid) return res.status(400).json({ success: false, message: 'Invalid credentials' });

    if (!user.is_verified) return res.status(400).json({ success: false, message: 'Please verify your email first' });

    // Admins must verify OTP before getting a token
  if (user.role === 'admin') {
  const code = generateCode();
  const expires = new Date(Date.now() + 10 * 60 * 1000);
  await pool.query('UPDATE users SET verification_code=$1, verification_expires=$2 WHERE id=$3', [code, expires, user.id]);

  console.log(`Admin login OTP for ${email}: ${code}`);
  try { await sendOtpEmail(email, code); } catch (e) { console.error(e.message); }

  return res.json({
    success: true,
    data: {
      otpRequired: true,
      email,
      otpCode: process.env.NODE_ENV === 'development' ? code : undefined
    }
  });
}
    const token = generateToken(user);
    const { password: _, ...userData } = user;
    res.json({ success: true, data: { token, user: userData } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.registerAdmin = async (req, res) => {
  try {
    const { full_name, password, secretKey } = req.body;
    const email = req.body.email.trim().toLowerCase();

    if (secretKey !== process.env.ADMIN_SIGNUP_KEY) {
      return res.status(403).json({ success: false, message: 'Invalid admin signup key' });
    }

    const exists = await pool.query('SELECT id, is_verified FROM users WHERE email = $1', [email]);
    if (exists.rows[0] && exists.rows[0].is_verified) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const code = generateCode();
    const expires = new Date(Date.now() + 10 * 60 * 1000);

    let result;
    if (exists.rows[0]) {
      result = await pool.query(
        `UPDATE users SET full_name=$1, password=$2, role='admin', verification_code=$3, verification_expires=$4
         WHERE email=$5 RETURNING id, full_name, email, role`,
        [full_name, hashed, code, expires, email]
      );
    } else {
      result = await pool.query(
        `INSERT INTO users (full_name, email, password, role, verification_code, verification_expires)
         VALUES ($1, $2, $3, 'admin', $4, $5) RETURNING id, full_name, email, role`,
        [full_name, email, hashed, code, expires]
      );
    }

    console.log(`Admin registration OTP for ${email}: ${code}`);
    try { await sendOtpEmail(email, code); } catch (e) { console.error(e.message); }

    res.json({
      success: true,
      message: 'Admin account created. Please verify your email.',
      data: { user: result.rows[0], otpCode: process.env.NODE_ENV === 'development' ? code : undefined }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.verifyLoginOtp = async (req, res) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const { code } = req.body;
    const result = await pool.query(
      'SELECT * FROM users WHERE email=$1 AND verification_code=$2 AND verification_expires > NOW()',
      [email, code]
    );
    if (!result.rows[0]) return res.status(400).json({ success: false, message: 'Invalid or expired code' });

    await pool.query('UPDATE users SET verification_code=NULL, verification_expires=NULL WHERE id=$1', [result.rows[0].id]);

    const token = generateToken(result.rows[0]);
    const { password: _, ...userData } = result.rows[0];
    res.json({ success: true, data: { token, user: userData } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
exports.forgotPassword = async (req, res) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const result = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (!result.rows[0]) return res.json({ success: true, message: 'If email exists, reset code sent' });

    const code = generateCode();
    const expires = new Date(Date.now() + 15 * 60 * 1000);
    await pool.query('UPDATE users SET reset_token = $1, reset_expires = $2 WHERE email = $3', [code, expires, email]);

    console.log(`Password reset code for ${email}: ${code}`);
    try { await sendOtpEmail(email, code); } catch (e) { console.error(e.message); }

    res.json({ success: true, message: 'Reset code sent to email', data: { resetCode: process.env.NODE_ENV === 'development' ? code : undefined } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const { code, password } = req.body;
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1 AND reset_token = $2 AND reset_expires > NOW()',
      [email, code]
    );
    if (!result.rows[0]) return res.status(400).json({ success: false, message: 'Invalid or expired code' });

    const hashed = await bcrypt.hash(password, 10);
    await pool.query('UPDATE users SET password = $1, reset_token = NULL, reset_expires = NULL WHERE id = $2', [hashed, result.rows[0].id]);
    res.json({ success: true, message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const result = await pool.query(
  `SELECT u.*, 
    (SELECT COUNT(*) FROM favourites WHERE user_id = u.id) as favourites_count,
    (SELECT COUNT(*) FROM orders WHERE user_id = u.id) as orders_count
   FROM users u WHERE u.id = $1`,
  [req.user.id]
);
    const { password: _, ...userData } = result.rows[0];
    res.json({ success: true, data: userData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
