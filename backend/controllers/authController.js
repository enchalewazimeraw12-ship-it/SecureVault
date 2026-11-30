import bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User.js';
import { OtpResetModel } from '../models/OtpReset.js';
import { HistoryLogModel } from '../models/HistoryLog.js';
import { sendOtpEmail } from '../services/emailService.js';

const resetOtpLifetimeMs = 10 * 60 * 1000;
const resetOtpMaxAttempts = 5;
const resetOtpMessage = 'Invalid or expired reset code.';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    if (!/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(name.trim())) {
      return res.status(400).json({ message: 'Name must contain only letters and spaces.' });
    }
    if (!/^[A-Za-z0-9._%+-]+@gmail\.com$/i.test(email.trim())) {
      return res.status(400).json({ message: 'Email must be a valid Gmail address ending in @gmail.com.' });
    }
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/\d/.test(password) ||
      !/[^A-Za-z0-9]/.test(password)
    ) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character.',
      });
    }

    const existing = await UserModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    const totalUsers = await UserModel.countAll();
    const role = totalUsers === 0 ? 'admin' : 'user';
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await UserModel.create({ name, email, password: hashedPassword, role });
    const token = signToken(user.id);

    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await UserModel.findByEmail(email || '');
    if (!user || !(await bcrypt.compare(password || '', user.password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (user.status === 'blocked') {
      return res.status(403).json({ message: 'Your account has been suspended by an administrator.' });
    }

    const token = signToken(user.id);
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const body = req.body || {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email) return res.status(400).json({ message: 'Email is required.' });

    const user = await UserModel.findByEmail(email);
    let delivery = null;
    if (user) {
      const otp = String(randomInt(100000, 1000000));
      const otpHash = await bcrypt.hash(otp, 10);
      await OtpResetModel.save({
        email,
        otpHash,
        expiresAt: Date.now() + resetOtpLifetimeMs,
        attempts: 0,
      });
      delivery = await sendOtpEmail(email, otp);
    }

    return res.status(200).json({
      message: delivery?.sentVia === 'console'
        ? 'If that email is registered, a 6-digit OTP has been sent. Email server unreachable or not configured. Check backend terminal for your 6-digit OTP.'
        : 'If that email is registered, a 6-digit OTP has been sent.',
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const body = req.body || {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const otp = typeof body.otp === 'string' ? body.otp : '';
    const { newPassword } = body;

    if (!email || !/^\d{6}$/.test(otp) || typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({ message: 'Enter an email, a 6-digit OTP, and a password of at least 6 characters.' });
    }

    const record = await OtpResetModel.findByEmail(email);
    if (!record) return res.status(400).json({ message: resetOtpMessage });
    const expiresAt = Number(record.expiresAt);
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now() || Number(record.attempts || 0) >= resetOtpMaxAttempts) {
      await OtpResetModel.deleteByEmail(email);
      return res.status(400).json({ message: resetOtpMessage });
    }

    if (!(await bcrypt.compare(otp, record.otpHash))) {
      const attempts = await OtpResetModel.incrementAttempts(email);
      if (attempts >= resetOtpMaxAttempts) await OtpResetModel.deleteByEmail(email);
      return res.status(400).json({ message: resetOtpMessage });
    }

    const user = await UserModel.findByEmail(email);
    if (!user) {
      await OtpResetModel.deleteByEmail(email);
      return res.status(400).json({ message: resetOtpMessage });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const updated = await UserModel.updatePassword(user.id, hashedPassword);
    if (!updated) {
      await OtpResetModel.deleteByEmail(email);
      return res.status(400).json({ message: resetOtpMessage });
    }

    await OtpResetModel.deleteByEmail(email);
    await HistoryLogModel.add({
      userId: user.id,
      userEmail: user.email,
      action: 'PASSWORD_RESET',
      fileName: 'Password',
      status: 'SUCCESS',
      details: 'Password reset completed.',
    });

    return res.status(200).json({ message: 'Password reset successful! You can now sign in.' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const getMe = (req, res) => {
  res.json({ user: req.user });
};