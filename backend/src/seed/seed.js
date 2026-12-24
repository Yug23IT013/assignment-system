import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Assignment } from '../models/Assignment.js';
import { Course } from '../models/Course.js';
import { Group } from '../models/Group.js';
import { Submission } from '../models/Submission.js';
import { User } from '../models/User.js';

function deadlineFromNow(daysOffset, hour = 23, minute = 59) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function submittedDaysAgo(daysAgo, hour = 16, minute = 30) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date;
}

async function seed() {
  await connectDB();

  console.log('Clearing existing collections...');
  await Promise.all([
    Submission.deleteMany({}),
    Group.deleteMany({}),
    Assignment.deleteMany({}),
    Course.deleteMany({}),
    User.deleteMany({}),
  ]);

  const profPassword = await bcrypt.hash('prof123', 10);
  const studentPassword = await bcrypt.hash('student123', 10);

  const [prof1, prof2, stu1, stu2, stu3, stu4, stu5] = await User.insertMany([
    {
      name: 'Dr. Priya Sharma',
      email: 'priya.sharma@university.edu',
      password: profPassword,
      role: 'professor',
      semester: null,
    },
    {
      name: 'Prof. Arjun Mehta',
      email: 'arjun.mehta@university.edu',
      password: profPassword,
      role: 'professor',
      semester: null,
    },
    {
      name: 'Aarav Patel',
      email: 'aarav.patel@university.edu',
      password: studentPassword,
      role: 'student',
      semester: 5,
    },
    {
      name: 'Diya Nair',
      email: 'diya.nair@university.edu',
      password: studentPassword,
      role: 'student',
      semester: 5,
    },
    {
      name: 'Kabir Verma',
      email: 'kabir.verma@university.edu',
      password: studentPassword,
      role: 'student',
      semester: 5,
    },
    {
      name: 'Meera Iyer',
      email: 'meera.iyer@university.edu',
      password: studentPassword,
      role: 'student',
      semester: 5,
    },
    {
      name: 'Rohan Kulkarni',
      email: 'rohan.kulkarni@university.edu',
      password: studentPassword,
      role: 'student',
      semester: 5,
    },
  ]);

  const allStudentIds = [stu1._id, stu2._id, stu3._id, stu4._id, stu5._id];

  const [cs301, cs305, cs302, cs308] = await Course.insertMany([
    {
      code: 'CS301',
      title: 'Frontend Engineering',
      semester: 5,
      description:
        'Modern React architecture, reusable components, state management, and responsive layouts with Tailwind CSS.',
      professorId: prof1._id,
      enrolledStudentIds: allStudentIds,
      accentColor: 'indigo',
      isDefault: true,
    },
    {
      code: 'CS305',
      title: 'UI/UX & Accessibility',
      semester: 5,
      description:
        'Semantic HTML, WCAG accessibility audits, keyboard navigation, and usability testing.',
      professorId: prof1._id,
      enrolledStudentIds: allStudentIds,
      accentColor: 'emerald',
      isDefault: true,
    },
    {
      code: 'CS302',
      title: 'Database Systems',
      semester: 5,
      description:
        'Schema modeling, indexing, normalization, queries, and real-world document/relational tradeoffs.',
      professorId: prof2._id,
      enrolledStudentIds: allStudentIds,
      accentColor: 'amber',
      isDefault: true,
    },
    {
      code: 'CS308',
      title: 'Backend Architecture',
      semester: 5,
      description:
        'REST API design, JWT authentication, role-based access control, validation, and error handling.',
      professorId: prof2._id,
      enrolledStudentIds: allStudentIds,
      accentColor: 'sky',
      isDefault: true,
    },
  ]);

  // Seed groups so the demo clearly shows all 3 group states:
  // CS301: Aarav leads Team Alpha (not yet submitted on asg-3),
  //        Kabir leads Team Beta (already submitted on asg-3),
  //        Rohan has NO GROUP in CS301!
  const [alpha301, beta301, squad302, builders302] = await Group.insertMany([
    {
      courseId: cs301._id,
      name: 'Team Alpha',
      leaderId: stu1._id,
      memberIds: [stu1._id, stu2._id],
    },
    {
      courseId: cs301._id,
      name: 'Team Beta',
      leaderId: stu3._id,
      memberIds: [stu3._id, stu4._id],
    },
    {
      courseId: cs302._id,
      name: 'Query Squad',
      leaderId: stu2._id,
      memberIds: [stu1._id, stu2._id, stu5._id],
    },
    {
      courseId: cs302._id,
      name: 'Schema Builders',
      leaderId: stu4._id,
      memberIds: [stu3._id, stu4._id],
    },
  ]);

  const [asg1, asg2, asg3, asg4, asg5, asg6, asg7, asg8] =
    await Assignment.insertMany([
      // CS301 — Frontend Engineering (Dr. Priya Sharma)
      {
        courseId: cs301._id,
        title: 'React State & Props Worksheet',
        description:
          'Build a reusable card and filter bar demonstrating lifted state and conditional rendering. Upload your ZIP or repo link to OneDrive.',
        deadline: deadlineFromNow(-2, 18, 0),
        oneDriveLink: 'https://onedrive.live.com/?id=demo-react-worksheet',
        submissionType: 'individual',
        createdBy: prof1._id,
      },
      {
        courseId: cs301._id,
        title: 'Responsive Dashboard Layout Lab',
        description:
          'Create a mobile-first dashboard grid using Tailwind CSS that adapts smoothly across mobile, tablet, and desktop breakpoints.',
        deadline: deadlineFromNow(3, 23, 59),
        oneDriveLink: 'https://onedrive.live.com/?id=demo-responsive-lab',
        submissionType: 'individual',
        createdBy: prof1._id,
      },
      {
        courseId: cs301._id,
        title: 'Mini Capstone: Team Component Library',
        description:
          'Collaborate with your group to build and document 4 accessible UI components (Modal, Toast, Badge, ProgressBar). Only the group leader acknowledges after uploading.',
        deadline: deadlineFromNow(5, 17, 0),
        oneDriveLink: 'https://onedrive.live.com/?id=demo-team-component-lib',
        submissionType: 'group',
        createdBy: prof1._id,
      },

      // CS305 — UI/UX & Accessibility (Dr. Priya Sharma)
      {
        courseId: cs305._id,
        title: 'Keyboard Navigation & ARIA Audit',
        description:
          'Audit a live web app for focus management, label associations, and contrast issues. Upload your 2-page PDF report.',
        deadline: deadlineFromNow(4, 20, 0),
        oneDriveLink: 'https://onedrive.live.com/?id=demo-a11y-audit',
        submissionType: 'individual',
        createdBy: prof1._id,
      },
      {
        courseId: cs305._id,
        title: 'Heuristic Usability Critique',
        description:
          'Pick one campus portal flow and evaluate it against Nielsen heuristics with annotated screenshots.',
        deadline: deadlineFromNow(-1, 23, 59),
        oneDriveLink: 'https://onedrive.live.com/?id=demo-usability-critique',
        submissionType: 'individual',
        createdBy: prof1._id,
      },

      // CS302 — Database Systems (Prof. Arjun Mehta)
      {
        courseId: cs302._id,
        title: 'MongoDB Indexing & Aggregation Set',
        description:
          'Design compound and partial unique indexes and write 5 aggregation pipelines. Upload your exported query script.',
        deadline: deadlineFromNow(-3, 23, 59),
        oneDriveLink: 'https://onedrive.live.com/?id=demo-mongo-indexing',
        submissionType: 'individual',
        createdBy: prof2._id,
      },
      {
        courseId: cs302._id,
        title: 'Group ER & Schema Normalization Project',
        description:
          'Submit your group schema diagram and sample documents justifying embedded vs referenced collections.',
        deadline: deadlineFromNow(6, 18, 30),
        oneDriveLink: 'https://onedrive.live.com/?id=demo-group-schema',
        submissionType: 'group',
        createdBy: prof2._id,
      },

      // CS308 — Backend Architecture (Prof. Arjun Mehta)
      {
        courseId: cs308._id,
        title: 'REST API Specification Document',
        description:
          'Document endpoints, HTTP status codes, auth headers, and error payload shapes for a multi-role dashboard.',
        deadline: deadlineFromNow(8, 23, 59),
        oneDriveLink: 'https://onedrive.live.com/?id=demo-rest-api-spec',
        submissionType: 'individual',
        createdBy: prof2._id,
      },
    ]);

  await Submission.insertMany([
    // asg1 (overdue individual): Diya submitted on time, Meera submitted LATE; Aarav, Kabir, Rohan overdue
    {
      assignmentId: asg1._id,
      courseId: cs301._id,
      studentId: stu2._id,
      groupId: null,
      submittedBy: stu2._id,
      submittedAt: submittedDaysAgo(3, 14, 15),
    },
    {
      assignmentId: asg1._id,
      courseId: cs301._id,
      studentId: stu4._id,
      groupId: null,
      submittedBy: stu4._id,
      submittedAt: submittedDaysAgo(1, 11, 45),
    },

    // asg2 (upcoming individual): Aarav & Kabir submitted
    {
      assignmentId: asg2._id,
      courseId: cs301._id,
      studentId: stu1._id,
      groupId: null,
      submittedBy: stu1._id,
      submittedAt: submittedDaysAgo(1, 19, 20),
    },
    {
      assignmentId: asg2._id,
      courseId: cs301._id,
      studentId: stu3._id,
      groupId: null,
      submittedBy: stu3._id,
      submittedAt: submittedDaysAgo(1, 10, 5),
    },

    // asg3 (upcoming GROUP in CS301): Team Beta submitted by Kabir; Team Alpha pending so Aarav can demo leader submit!
    {
      assignmentId: asg3._id,
      courseId: cs301._id,
      studentId: null,
      groupId: beta301._id,
      submittedBy: stu3._id,
      submittedAt: submittedDaysAgo(0, 11, 10),
    },

    // asg4 (CS305): Aarav & Diya submitted
    {
      assignmentId: asg4._id,
      courseId: cs305._id,
      studentId: stu1._id,
      groupId: null,
      submittedBy: stu1._id,
      submittedAt: submittedDaysAgo(1, 15, 0),
    },
    {
      assignmentId: asg4._id,
      courseId: cs305._id,
      studentId: stu2._id,
      groupId: null,
      submittedBy: stu2._id,
      submittedAt: submittedDaysAgo(0, 9, 40),
    },

    // asg5 (CS305 overdue): Meera submitted
    {
      assignmentId: asg5._id,
      courseId: cs305._id,
      studentId: stu4._id,
      groupId: null,
      submittedBy: stu4._id,
      submittedAt: submittedDaysAgo(2, 21, 5),
    },

    // asg6 (CS302 overdue): Aarav, Diya, Rohan submitted
    {
      assignmentId: asg6._id,
      courseId: cs302._id,
      studentId: stu1._id,
      groupId: null,
      submittedBy: stu1._id,
      submittedAt: submittedDaysAgo(4, 17, 30),
    },
    {
      assignmentId: asg6._id,
      courseId: cs302._id,
      studentId: stu2._id,
      groupId: null,
      submittedBy: stu2._id,
      submittedAt: submittedDaysAgo(4, 20, 12),
    },
    {
      assignmentId: asg6._id,
      courseId: cs302._id,
      studentId: stu5._id,
      groupId: null,
      submittedBy: stu5._id,
      submittedAt: submittedDaysAgo(3, 12, 48),
    },

    // asg7 (CS302 GROUP): Query Squad already acknowledged by leader Diya Nair
    // -> Aarav & Rohan see "Acknowledged by Diya Nair on ..."
    {
      assignmentId: asg7._id,
      courseId: cs302._id,
      studentId: null,
      groupId: squad302._id,
      submittedBy: stu2._id,
      submittedAt: submittedDaysAgo(1, 16, 45),
    },

    // asg8 (CS308): Meera submitted
    {
      assignmentId: asg8._id,
      courseId: cs308._id,
      studentId: stu4._id,
      groupId: null,
      submittedBy: stu4._id,
      submittedAt: submittedDaysAgo(0, 13, 15),
    },
  ]);

  console.log('Seed completed successfully:');
  console.log('  Users:       7 (2 professors, 5 students)');
  console.log(`  Courses:     4 (${[cs301, cs305, cs302, cs308].map((c) => c.code).join(', ')})`);
  console.log(`  Groups:      4 (${[alpha301, beta301, squad302, builders302].map((g) => g.name).join(', ')})`);
  console.log('  Assignments: 8 (6 individual, 2 group)');
  console.log('  Submissions: 13');
  console.log('Demo logins: priya.sharma@university.edu / prof123 | aarav.patel@university.edu / student123');
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
