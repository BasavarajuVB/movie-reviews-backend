const express = require('express');
const { body, validationResult } = require('express-validator');
const Movie = require('../models/Movie');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all movies with optional genre filter
router.get('/', async (req, res) => {
  try {
    const { genre, page = 1, limit = 10 } = req.query;
    const filter = genre ? { genre: new RegExp(genre, 'i') } : {};
    
    const movies = await Movie.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('reviews', 'rating comment user')
      .exec();

    const total = await Movie.countDocuments(filter);

    res.json({
      movies,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get movies error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get movie by ID with reviews
router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id)
      .populate({
        path: 'reviews',
        populate: {
          path: 'user',
          select: 'name email'
        }
      });

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.json(movie);
  } catch (error) {
    console.error('Get movie error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new movie (admin only)
router.post('/', [
  auth,
  adminAuth,
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('genre').trim().notEmpty().withMessage('Genre is required'),
  body('releaseYear').isInt({ min: 1900, max: new Date().getFullYear() + 5 }).withMessage('Invalid release year'),
  body('director').trim().notEmpty().withMessage('Director is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, genre, releaseYear, director } = req.body;

    // Check if movie already exists
    const existingMovie = await Movie.findOne({ title });
    if (existingMovie) {
      return res.status(400).json({ message: 'Movie with this title already exists' });
    }

    const movie = new Movie({ title, genre, releaseYear, director });
    await movie.save();

    res.status(201).json({
      message: 'Movie added successfully',
      movie
    });
  } catch (error) {
    console.error('Add movie error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Movie with this title already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// Update movie (admin only)
router.put('/:id', [
  auth,
  adminAuth,
  body('title').optional().trim().notEmpty(),
  body('genre').optional().trim().notEmpty(),
  body('releaseYear').optional().isInt({ min: 1900, max: new Date().getFullYear() + 5 }),
  body('director').optional().trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.json({
      message: 'Movie updated successfully',
      movie
    });
  } catch (error) {
    console.error('Update movie error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete movie (admin only)
router.delete('/:id', [auth, adminAuth], async (req, res) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.json({ message: 'Movie deleted successfully' });
  } catch (error) {
    console.error('Delete movie error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
