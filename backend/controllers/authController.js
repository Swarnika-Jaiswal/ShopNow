const User = require("../model/User");
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

const generateToken = (id) => {
  return jwt.sign({id}, process.env.JWT_SECRET, {expresIn: '30d'});
};

// Register a new user
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });

      if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
      }

      // TODOS: Hash the password before saving to the database
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await User.create({
       name,
       email,
       password: hashedPassword,
       });
       // TODOS: Implement JWT token generation for authentication
       if (user) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
       // TODOS: OTP Sending and verification for email confirmation
       const message = `
       Welcome to ShopNow, ${name}! Thank you for registering with us. We are excited to have you. Your OTP for ShopNest registration is: ${otp}`;
       // TODO: WELCOME MAIL
       await sendEmail(
        email,'Welcome to ShopNow - Your OTP for Registration',  message);

        res.status(201).json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          token: generateToken(user._id)
        });
      }
      else{
        res.status(400).json({message: 'Invalid user data'});
      }

      } catch (error) {
     res.status(500).json({ message: "Server error" });
    
    }
};

// User Login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, getUsers };