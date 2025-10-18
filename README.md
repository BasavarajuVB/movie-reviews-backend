# Movie Review API

Movie Review API built with Node.js, Express, and MongoDB.

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Update config.env with your MongoDB URI

3. Run the application:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Movies
- `GET /api/movies` - Get all movies
- `GET /api/movies/:id` - Get movie by ID
- `POST /api/movies` - Add movie (admin only)
- `PUT /api/movies/:id` - Update movie (admin only)
- `DELETE /api/movies/:id` - Delete movie (admin only)

### Reviews
- `GET /api/reviews/movie/:movieId` - Get reviews for a movie
- `GET /api/reviews/user` - Get user's reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

## Usage

1. Register a user
2. Login to get JWT token
3. Use token in Authorization header for protected routes
4. Admin users can manage movies
5. All authenticated users can create reviews

## Making a User Admin

To make a user admin, you need to update the user's `isAdmin` field in MongoDB:

### Method 1: Using MongoDB Compass/Shell
```javascript
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { isAdmin: true } }
)
```

### Method 2: Using Node.js Script
Create a file `make-admin.js`:
```javascript
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config({ path: './config.env' });

const makeUserAdmin = async (email) => {
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOne({ email });
  if (user) {
    user.isAdmin = true;
    await user.save();
    console.log(`User ${user.name} is now admin!`);
  }
  await mongoose.disconnect();
};

makeUserAdmin('user@example.com');
```

Run: `node make-admin.js user@example.com`
