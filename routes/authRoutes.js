const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

const router = express.Router();


// ======================
// REGISTER
// ======================
router.post('/register', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      userEmail,
      phoneNo,
      password,
      idNumber // optional but recommended for KYC
    } = req.body;

    // validation
    if (!firstName || !lastName || !userEmail || !password) {
      return res.status(400).json({
        message: "Missing required fields"
      });
    }

    // check existing user
    const existingUser = await prisma.user.findUnique({
      where: { email: userEmail }
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create user
    const user = await prisma.user.create({
      data: {
        fullName: `${firstName} ${lastName}`,
        email: userEmail,
        password: hashedPassword,
        phone: phoneNo || null,
        idNumber: idNumber || null
      }
    });

    console.log("🟢 USER CREATED:", user.id);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone
      }
    });

  } catch (err) {
    console.error("🔥 REGISTER ERROR:", err);

    // Prisma duplicate error handling
    if (err.code === 'P2002') {
      return res.status(400).json({
        message: "Email or ID Number already exists"
      });
    }

    return res.status(500).json({
      message: err.message,
      code: err.code || null
    });
  }
});


// ======================
// LOGIN
// ======================
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "Username and password required"
      });
    }

    // find user by email OR idNumber
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { idNumber: username },
          { email: username }
        ]
      }
    });

    if (!user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    // compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials"
      });
    }

    // create JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

  console.log("🟢 LOGIN SUCCESS:", {
  userId: user.id,
  email: user.email,
});

    return res.json({
      success: true,
      accessToken: token,
      user: {
        id: user.id,
        name: user.fullName,
        email: user.email
      }
    });

  } catch (err) {
    console.error("🔥 LOGIN ERROR:", err);

    return res.status(500).json({
      message: err.message
    });
  }
});

module.exports = router;