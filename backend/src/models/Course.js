import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Course code is required.'],
      trim: true,
      uppercase: true,
      maxlength: [20, 'Course code must be 20 characters or fewer.'],
    },
    title: {
      type: String,
      required: [true, 'Course title is required.'],
      trim: true,
      maxlength: [100, 'Course title must be 100 characters or fewer.'],
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required.'],
      min: [1, 'Semester must be between 1 and 8.'],
      max: [8, 'Semester must be between 1 and 8.'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [400, 'Description must be 400 characters or fewer.'],
    },
    professorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    enrolledStudentIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      default: [],
    },
    accentColor: {
      type: String,
      enum: ['indigo', 'emerald', 'amber', 'sky', 'rose', 'violet'],
      default: 'indigo',
    },
    // Newly registered students are automatically enrolled in default semester courses
    isDefault: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Prevent duplicate course codes inside the same semester
courseSchema.index({ code: 1, semester: 1 }, { unique: true });

export const Course = mongoose.model('Course', courseSchema);
