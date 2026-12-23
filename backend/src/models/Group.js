import mongoose from 'mongoose';

const groupSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Group name is required.'],
      trim: true,
      minlength: [2, 'Group name must be at least 2 characters.'],
      maxlength: [60, 'Group name must be 60 characters or fewer.'],
    },
    // Only the leader can acknowledge group assignments
    leaderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    memberIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      default: [],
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

// Prevent two groups with the same name inside the same course
groupSchema.index({ courseId: 1, name: 1 }, { unique: true });

export const Group = mongoose.model('Group', groupSchema);
