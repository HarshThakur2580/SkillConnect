const Feedback = require('../models/Feedback');

// GET /api/feedback
const getFeedback = async (req, res, next) => {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const [items, agg] = await Promise.all([
      Feedback.find()
        .populate('user', 'name college course branch year profileImage')
        .sort({ createdAt: -1 })
        .limit(limit),
      Feedback.aggregate([
        {
          $group: {
            _id: null,
            averageRating: { $avg: '$rating' },
            totalReviews: { $sum: 1 },
          },
        },
      ]),
    ]);

    const summary = agg[0]
      ? {
          averageRating: Math.round(agg[0].averageRating * 10) / 10,
          totalReviews: agg[0].totalReviews,
        }
      : { averageRating: 0, totalReviews: 0 };

    res.json({
      success: true,
      feedback: items,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/feedback
const submitFeedback = async (req, res, next) => {
  try {
    const rating = Number(req.body.rating);
    const message = String(req.body.message || '').trim();
    const category = req.body.category || 'Platform Experience';

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Please choose a rating between 1 and 5 stars.',
      });
    }

    if (message.length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Please share at least 5 characters of feedback.',
      });
    }

    const entry = await Feedback.create({
      user: req.user._id,
      rating: Math.round(rating),
      category,
      message,
    });

    const populated = await Feedback.findById(entry._id).populate(
      'user',
      'name college course branch year profileImage'
    );

    res.status(201).json({
      success: true,
      message: 'Thank you for your rating and feedback!',
      feedback: populated,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/feedback/:id
const deleteFeedback = async (req, res, next) => {
  try {
    const entry = await Feedback.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Feedback entry not found.' });
    }

    if (entry.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this feedback.',
      });
    }

    await entry.deleteOne();
    res.json({ success: true, message: 'Feedback deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getFeedback, submitFeedback, deleteFeedback };
