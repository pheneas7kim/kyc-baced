const express = require('express');
const router = express.Router();

const upload = require('../middleware/upload');

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

router.post(
  '/upload-id',
  upload.single('frontId'),
  async (req, res) => {
    try {
      const { userId, idNumber } = req.body;

      const frontIdImage = req.file.path;

      const updatedUser = await prisma.user.update({
        where: {
          id: Number(userId),
        },

        data: {
          idNumber,
          frontIdImage,
        },
      });

      res.json({
        success: true,
        user: updatedUser,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: 'Upload failed',
      });
    }
  }
);

module.exports = router;