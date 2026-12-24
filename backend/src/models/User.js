import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [80, 'Name must be 80 characters or fewer.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address.'],
    },
    password: {
      type: String,
      required: [true, 'Password is required.'],
      minlength: [6, 'Password must be at least 6 characters.'],
      // Never include password hashes in queries unless explicitly requested
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ['student', 'professor'],
        message: 'Role must be either student or professor.',
      },
      required: [true, 'Role is required.'],
    },
    // Set once by students via the login popup (1-8) and locked permanently afterward.
    semester: {
      type: Number,
      min: [1, 'Semester must be between 1 and 8.'],
      max: [8, 'Semester must be between 1 and 8.'],
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const User = mongoose.model('User', userSchema);
