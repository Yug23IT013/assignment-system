import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    // Populated for individual assignments; null for group assignments
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // Populated for group assignments; null for individual assignments
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      default: null,
    },
    // For individual: the student. For group: the group leader who acknowledged.
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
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

// Prevent duplicate individual acknowledgements for the same assignment & student
submissionSchema.index(
  { assignmentId: 1, studentId: 1 },
  {
    unique: true,
    partialFilterExpression: { studentId: { $type: 'objectId' } },
  }
);

// Prevent duplicate group acknowledgements for the same assignment & group
submissionSchema.index(
  { assignmentId: 1, groupId: 1 },
  {
    unique: true,
    partialFilterExpression: { groupId: { $type: 'objectId' } },
  }
);

export const Submission = mongoose.model('Submission', submissionSchema);
