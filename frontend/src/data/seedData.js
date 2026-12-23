// Helper to build a YYYY-MM-DD date string relative to today
// so seed data always shows a mix of overdue and upcoming deadlines.
function daysFromToday(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function submittedDaysAgo(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
}

export const seedUsers = [
  {
    id: 'prof-1',
    name: 'Dr. Priya Sharma',
    email: 'priya.sharma@university.edu',
    role: 'professor',
  },
  {
    id: 'prof-2',
    name: 'Prof. Arjun Mehta',
    email: 'arjun.mehta@university.edu',
    role: 'professor',
  },
  {
    id: 'stu-1',
    name: 'Aarav Patel',
    email: 'aarav.patel@university.edu',
    role: 'student',
  },
  {
    id: 'stu-2',
    name: 'Diya Nair',
    email: 'diya.nair@university.edu',
    role: 'student',
  },
  {
    id: 'stu-3',
    name: 'Kabir Verma',
    email: 'kabir.verma@university.edu',
    role: 'student',
  },
  {
    id: 'stu-4',
    name: 'Meera Iyer',
    email: 'meera.iyer@university.edu',
    role: 'student',
  },
  {
    id: 'stu-5',
    name: 'Rohan Kulkarni',
    email: 'rohan.kulkarni@university.edu',
    role: 'student',
  },
];

export const ALL_STUDENT_IDS = seedUsers
  .filter((user) => user.role === 'student')
  .map((user) => user.id);

export const seedAssignments = [
  {
    id: 'asg-1',
    title: 'React State & Props Worksheet',
    description:
      'Build a small counter and greeting card app demonstrating props, lifted state, and conditional rendering. Upload your ZIP or link inside the shared folder.',
    dueDate: daysFromToday(-2),
    driveLink: 'https://drive.google.com/drive/folders/demo-react-worksheet',
    createdBy: 'prof-1',
    assignedTo: [...ALL_STUDENT_IDS],
  },
  {
    id: 'asg-2',
    title: 'CSS Flexbox & Grid Layout Lab',
    description:
      'Recreate a responsive 3-column card layout that collapses gracefully on mobile screens using only Tailwind utility classes.',
    dueDate: daysFromToday(2),
    driveLink: 'https://drive.google.com/drive/folders/demo-css-layout-lab',
    createdBy: 'prof-1',
    assignedTo: [...ALL_STUDENT_IDS],
  },
  {
    id: 'asg-3',
    title: 'Accessibility Audit Report',
    description:
      'Review any campus web page for label associations, keyboard navigation, and color contrast. Submit a 1-page PDF summary.',
    dueDate: daysFromToday(5),
    driveLink: 'https://drive.google.com/drive/folders/demo-a11y-audit',
    createdBy: 'prof-1',
    assignedTo: ['stu-1', 'stu-2', 'stu-3'],
  },
  {
    id: 'asg-4',
    title: 'SQL Joins Practice Set',
    description:
      'Solve the 10 query exercises covering INNER JOIN, LEFT JOIN, GROUP BY, and basic subqueries. Export your query log as a text file.',
    dueDate: daysFromToday(-4),
    driveLink: 'https://drive.google.com/drive/folders/demo-sql-joins',
    createdBy: 'prof-2',
    assignedTo: [...ALL_STUDENT_IDS],
  },
  {
    id: 'asg-5',
    title: 'REST API Design Document',
    description:
      'Draft endpoints, request payloads, and HTTP status codes for a simple library management backend.',
    dueDate: daysFromToday(7),
    driveLink: 'https://drive.google.com/drive/folders/demo-rest-api-doc',
    createdBy: 'prof-2',
    assignedTo: [...ALL_STUDENT_IDS],
  },
  {
    id: 'asg-6',
    title: 'Database Normalization Case Study',
    description:
      'Normalize the sample student enrollment table from 1NF through 3NF and include a short ER diagram.',
    dueDate: daysFromToday(10),
    driveLink: 'https://drive.google.com/drive/folders/demo-db-normalization',
    createdBy: 'prof-2',
    assignedTo: ['stu-2', 'stu-4', 'stu-5'],
  },
];

// Aarav (stu-1) starts with 3 of 5 submitted:
// 1 overdue (asg-1), 1 pending (asg-5), and 3 submitted (asg-2, asg-3, asg-4).
export const seedSubmissions = [
  {
    assignmentId: 'asg-1',
    studentId: 'stu-2',
    submittedAt: submittedDaysAgo(3),
  },
  {
    assignmentId: 'asg-1',
    studentId: 'stu-4',
    submittedAt: submittedDaysAgo(2),
  },
  {
    assignmentId: 'asg-2',
    studentId: 'stu-1',
    submittedAt: submittedDaysAgo(1),
  },
  {
    assignmentId: 'asg-2',
    studentId: 'stu-3',
    submittedAt: submittedDaysAgo(1),
  },
  {
    assignmentId: 'asg-3',
    studentId: 'stu-1',
    submittedAt: submittedDaysAgo(0),
  },
  {
    assignmentId: 'asg-3',
    studentId: 'stu-2',
    submittedAt: submittedDaysAgo(1),
  },
  {
    assignmentId: 'asg-4',
    studentId: 'stu-1',
    submittedAt: submittedDaysAgo(5),
  },
  {
    assignmentId: 'asg-4',
    studentId: 'stu-2',
    submittedAt: submittedDaysAgo(5),
  },
  {
    assignmentId: 'asg-4',
    studentId: 'stu-5',
    submittedAt: submittedDaysAgo(4),
  },
  {
    assignmentId: 'asg-5',
    studentId: 'stu-4',
    submittedAt: submittedDaysAgo(0),
  },
];
