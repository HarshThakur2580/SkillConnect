const { app } = require('../server');
const { connectDB } = require('../config/db');

module.exports = async (req, res) => {
  if (req.url === '/' || req.url === '/api/health') {
    return app(req, res);
  }

  try {
    await connectDB();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Database connection error: ${error.message}`,
    });
  }

  return app(req, res);
};
