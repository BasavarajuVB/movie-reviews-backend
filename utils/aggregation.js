const Movie = require('../models/Movie');
const Review = require('../models/Review');

const updateMovieAverageRating = async (movieId) => {
  try {
    const result = await Review.aggregate([
      { $match: { movie: movieId } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 }
        }
      }
    ]);

    const averageRating = result.length > 0 ? Math.round(result[0].averageRating * 10) / 10 : 0;
    
    await Movie.findByIdAndUpdate(movieId, { averageRating });
    
    return averageRating;
  } catch (error) {
    console.error('Error updating movie average rating:', error);
    throw error;
  }
};

module.exports = { updateMovieAverageRating };
