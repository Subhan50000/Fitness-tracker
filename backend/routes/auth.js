const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// ✅ Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

/* ======================================================
   ✅ REGISTER
====================================================== */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
    });

    res.status(201).json({
      token: generateToken(user._id),
      user,
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/* ======================================================
   ✅ LOGIN
====================================================== */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ message: 'You are blocked by admin.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      token: generateToken(user._id),
      user,
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/* ======================================================
   ✅ FORGOT PASSWORD
====================================================== */
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');

    user.resetOTP = hashedOTP;
    user.resetOTPExpire = Date.now() + 5 * 60 * 1000;
    await user.save();

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Password Reset OTP',
      html: `
        <h2>Password Reset Request</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
        <p>This OTP expires in 5 minutes.</p>
      `,
    });

    res.json({ message: 'OTP sent successfully ✅' });

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/* ======================================================
   ✅ RESET PASSWORD
====================================================== */
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'Invalid request' });
    }

    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');

    if (user.resetOTP !== hashedOTP) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    if (user.resetOTPExpire < Date.now()) {
      return res.status(400).json({ message: 'OTP expired' });
    }

    user.password = newPassword;
    user.resetOTP = undefined;
    user.resetOTPExpire = undefined;

    await user.save();

    res.json({ message: 'Password reset successful ✅' });

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/* ======================================================
   ✅ PROFILE GET
====================================================== */
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});


router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (req.body.name !== undefined) {
      user.name = req.body.name || user.name;
    }

    
    if (req.body.profilePicture !== undefined) {
      user.profilePicture = req.body.profilePicture; 
    }

    
    if (req.body.age !== undefined) {
      user.age = req.body.age;
    }

    if (req.body.weight !== undefined) {
      user.weight = req.body.weight;
    }

    if (req.body.height !== undefined) {
      user.height = req.body.height;
    }

    // ✅ fitnessGoal
    if (req.body.fitnessGoal !== undefined) {
      user.fitnessGoal = req.body.fitnessGoal || user.fitnessGoal;
    }

    // ✅ preferences — deep merge
    if (req.body.preferences !== undefined) {
      user.preferences = {
        ...user.preferences.toObject?.() ?? user.preferences,
        ...req.body.preferences,
      };
    }


    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    const userObj = updatedUser.toObject();
    delete userObj.password;
    delete userObj.resetOTP;
    delete userObj.resetOTPExpire;

    res.json({
      token: generateToken(updatedUser._id),
      user: userObj,
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;