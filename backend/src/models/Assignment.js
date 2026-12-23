import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Assignment title is required.'],
      trim: true,
      maxlength: [120, 'Title must be 120 characters or fewer.'],
    },
    description: {
      type: String,
      required: [true, 'Description is required.'],
      trim: true,
      maxlength: [2000, 'Description must be 2000 characters or fewer.'],
    },
    // Stores exact deadline date and time
    deadline: {
      type: Date,
      required: [true, 'Deadline date and time is required.'],
    },
    oneDriveLink: {
      type: String,
      required: [true, 'OneDrive link is required.'],
      trim: true,
    },
    submissionType: {
      type: String,
      enum: {
        values: ['individual', 'group'],
        message: 'Submission type must be either individual or group.',
      },
      required: [true, 'Submission type is required.'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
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

export const Assignment = mongoose.model('Assignment', assignmentSchema);
