const User = require('../models/User');
const generateToken = require('../utils/generateToken');

function toPublicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const allowedRole = ['customer', 'seller'].includes(role) ? role : 'customer';
    const user = await User.create({ name, email, password, role: allowedRole });

    res.status(201).json({
      user: toPublicUser(user),
      token: generateToken(user._id)
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      user: toPublicUser(user),
      token: generateToken(user._id)
    });
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res) {
  res.json({ user: toPublicUser(req.user) });
}

module.exports = { register, login, getMe };
