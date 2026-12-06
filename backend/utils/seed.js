require('dotenv').config();
const User = require('../models/User');
const Project = require('../models/Project');
const Team = require('../models/Team');
const CollaborationRequest = require('../models/CollaborationRequest');
const Notification = require('../models/Notification');
const { connectDB, disconnectDB } = require('../config/db');

const seedDatabase = async ({ silent = false } = {}) => {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !process.env.FORCE_SEED) {
    if (!silent) console.log('Database already contains data. Skipping seed.');
    return;
  }

  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Team.deleteMany({}),
    CollaborationRequest.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const usersData = [
    {
      name: process.env.ADMIN_NAME || 'Admin User',
      email: (process.env.ADMIN_EMAIL || 'admin@skillconnect.edu').toLowerCase().trim(),
      password: process.env.ADMIN_PASSWORD || 'Password123!',
      college: 'SkillConnect Platform',
      course: 'Administration',
      branch: 'Operations',
      year: 'Staff',
      bio: 'Platform administrator overseeing student safety, moderation, and community guidelines.',
      role: 'admin',
      skills: [{ name: 'Platform Operations', proficiency: 'Advanced' }],
      interests: ['EdTech', 'Community'],
    },
    {
      name: 'Aarav Sharma',
      email: 'aarav@student.edu',
      password: 'Password123!',
      college: 'MIT Institute of Technology',
      course: 'B.Tech',
      branch: 'Computer Science',
      year: '3rd Year',
      bio: 'Full-stack developer passionate about React, Node.js, and scalable cloud apps. Hackathon enthusiast looking for designers and ML engineers.',
      skills: [
        { name: 'React.js', proficiency: 'Advanced' },
        { name: 'Node.js', proficiency: 'Advanced' },
        { name: 'MongoDB', proficiency: 'Intermediate' },
        { name: 'TypeScript', proficiency: 'Intermediate' },
        { name: 'Tailwind CSS', proficiency: 'Advanced' },
      ],
      interests: ['Hackathons', 'SaaS', 'Open Source', 'AI Tools'],
      socialLinks: {
        github: 'https://github.com/aarav-dev',
        linkedin: 'https://linkedin.com/in/aarav-sharma',
        portfolio: 'https://aarav.dev',
      },
      previousProjects: [
        {
          title: 'CampusSync',
          description: 'Real-time lecture note sharing web app used by 300+ students.',
          link: 'https://github.com/aarav-dev/campussync',
          techStack: ['React.js', 'Express.js', 'MongoDB'],
        },
      ],
    },
    {
      name: 'Maya Patel',
      email: 'maya@student.edu',
      password: 'Password123!',
      college: 'Stanford University',
      course: 'B.S.',
      branch: 'Human-Computer Interaction',
      year: '4th Year',
      bio: 'Product designer and frontend engineer focused on clean SaaS interfaces, accessibility, and interactive design systems.',
      skills: [
        { name: 'UI/UX Design', proficiency: 'Advanced' },
        { name: 'Figma', proficiency: 'Advanced' },
        { name: 'React.js', proficiency: 'Intermediate' },
        { name: 'Tailwind CSS', proficiency: 'Advanced' },
      ],
      interests: ['Design Systems', 'EdTech', 'Startups'],
      socialLinks: {
        github: 'https://github.com/mayapatel-ui',
        linkedin: 'https://linkedin.com/in/maya-patel-ux',
        portfolio: 'https://mayapatel.design',
      },
      previousProjects: [
        {
          title: 'StudyFlow Design Kit',
          description: 'Accessible component library tailored for student productivity apps.',
          link: 'https://mayapatel.design/studyflow',
          techStack: ['Figma', 'Tailwind CSS'],
        },
      ],
    },
    {
      name: 'Rohan Verma',
      email: 'rohan@student.edu',
      password: 'Password123!',
      college: 'Georgia Tech',
      course: 'M.S.',
      branch: 'Machine Learning',
      year: '1st Year',
      bio: 'ML researcher building NLP pipelines, computer vision models, and FastAPI inference services.',
      skills: [
        { name: 'Python', proficiency: 'Advanced' },
        { name: 'PyTorch', proficiency: 'Advanced' },
        { name: 'Machine Learning', proficiency: 'Advanced' },
        { name: 'FastAPI', proficiency: 'Intermediate' },
        { name: 'PostgreSQL', proficiency: 'Intermediate' },
      ],
      interests: ['AI & Machine Learning', 'Healthcare AI', 'Research'],
      socialLinks: {
        github: 'https://github.com/rohan-ml',
        linkedin: 'https://linkedin.com/in/rohan-verma-ml',
      },
    },
    {
      name: 'Elena Rodriguez',
      email: 'elena@student.edu',
      password: 'Password123!',
      college: 'UC Berkeley',
      course: 'B.S.',
      branch: 'Electrical Engineering & CS',
      year: '3rd Year',
      bio: 'Backend & distributed systems developer specializing in Node.js, Go, Docker, and database architecture.',
      skills: [
        { name: 'Node.js', proficiency: 'Advanced' },
        { name: 'MongoDB', proficiency: 'Advanced' },
        { name: 'Docker', proficiency: 'Intermediate' },
        { name: 'PostgreSQL', proficiency: 'Advanced' },
        { name: 'GraphQL', proficiency: 'Intermediate' },
      ],
      interests: ['Cloud Infrastructure', 'DevOps', 'FinTech'],
      socialLinks: {
        github: 'https://github.com/elena-sys',
        linkedin: 'https://linkedin.com/in/elena-rodriguez-cs',
      },
    },
    {
      name: 'Liam Chen',
      email: 'liam@student.edu',
      password: 'Password123!',
      college: 'Carnegie Mellon University',
      course: 'B.S.',
      branch: 'Software Engineering',
      year: '2nd Year',
      bio: 'Mobile developer building cross-platform Flutter and React Native apps with clean state management.',
      skills: [
        { name: 'React Native', proficiency: 'Advanced' },
        { name: 'Flutter', proficiency: 'Intermediate' },
        { name: 'TypeScript', proficiency: 'Intermediate' },
        { name: 'Firebase', proficiency: 'Advanced' },
      ],
      interests: ['Mobile Apps', 'Hackathons', 'Consumer Tech'],
      socialLinks: {
        github: 'https://github.com/liamchen-mobile',
      },
    },
  ];

  const createdUsers = [];
  for (const u of usersData) {
    const doc = await User.create(u);
    createdUsers.push(doc);
  }

  const [, aarav, maya, rohan, elena, liam] = createdUsers;

  const projectsData = [
    {
      title: 'AI Academic Research Copilot',
      description:
        'A collaborative web platform that helps students summarize research papers, extract citations, and build shared literature reviews using semantic search and LLM pipelines.',
      category: 'AI & Machine Learning',
      requiredSkills: ['React.js', 'Node.js', 'Python', 'Machine Learning', 'UI/UX Design'],
      requiredRoles: ['Frontend Developer', 'Backend Developer', 'ML Engineer', 'UI/UX Designer'],
      teamSize: 4,
      creator: rohan._id,
      members: [
        { user: rohan._id, role: 'Team Leader' },
        { user: maya._id, role: 'UI/UX Designer' },
      ],
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: 'open',
      progress: 35,
      milestones: [
        { title: 'Literature ingestion pipeline', completed: true, assignedTo: rohan._id },
        { title: 'Wireframes & design system', completed: true, assignedTo: maya._id },
        { title: 'React frontend dashboard', completed: false },
        { title: 'Beta launch & student testing', completed: false },
      ],
      activities: [
        { user: rohan._id, action: 'Created project "AI Academic Research Copilot"' },
        { user: maya._id, action: 'Joined as UI/UX Designer' },
      ],
      announcements: [
        {
          author: rohan._id,
          message: 'Welcome aboard! Looking for a React/Node developer to help wire up the paper workspace.',
        },
      ],
    },
    {
      title: 'EcoRoute — Smart Campus Carpool',
      description:
        'A student-verified carpooling and bike-share web & mobile app reducing campus commuter emissions with real-time route matching and split fare tracking.',
      category: 'Startup MVP',
      requiredSkills: ['React.js', 'Node.js', 'MongoDB', 'UI/UX Design'],
      requiredRoles: ['Team Leader', 'Frontend Developer', 'Backend Developer', 'UI/UX Designer'],
      teamSize: 4,
      creator: aarav._id,
      members: [
        { user: aarav._id, role: 'Team Leader' },
        { user: elena._id, role: 'Backend Developer' },
      ],
      deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      status: 'open',
      progress: 40,
      milestones: [
        { title: 'Auth & .edu verification', completed: true, assignedTo: elena._id },
        { title: 'Route matching API', completed: true, assignedTo: aarav._id },
        { title: 'Interactive map UI', completed: false },
      ],
      activities: [
        { user: aarav._id, action: 'Created project "EcoRoute — Smart Campus Carpool"' },
        { user: elena._id, action: 'Joined as Backend Developer' },
      ],
    },
    {
      title: 'FinTrack Student Budgeter',
      description:
        'A clean personal finance and roommate expense-splitting application built for college students, featuring automated receipt categorization and savings goals.',
      category: 'Web Development',
      requiredSkills: ['React.js', 'Tailwind CSS', 'Node.js', 'MongoDB'],
      requiredRoles: ['Frontend Developer', 'Backend Developer', 'Database Developer'],
      teamSize: 3,
      creator: maya._id,
      members: [{ user: maya._id, role: 'Team Leader' }],
      deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      status: 'open',
      progress: 15,
      milestones: [
        { title: 'High-fidelity Figma prototype', completed: true, assignedTo: maya._id },
        { title: 'REST API & MongoDB schema', completed: false },
      ],
      activities: [{ user: maya._id, action: 'Created project "FinTrack Student Budgeter"' }],
    },
    {
      title: 'PulseGuard — Wearable Health Monitor',
      description:
        'Mobile companion app and anomaly detection backend for student hackathon health wearables, alerting users to stress and sleep irregularity trends.',
      category: 'Hackathon',
      requiredSkills: ['React Native', 'Python', 'FastAPI', 'Firebase'],
      requiredRoles: ['Mobile Developer', 'Backend Developer', 'ML Engineer'],
      teamSize: 3,
      creator: liam._id,
      members: [{ user: liam._id, role: 'Team Leader' }],
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: 'open',
      progress: 20,
      activities: [{ user: liam._id, action: 'Created project "PulseGuard — Wearable Health Monitor"' }],
    },
  ];

  const createdProjects = await Project.insertMany(projectsData);

  // Create teams for each project
  for (const proj of createdProjects) {
    await Team.create({
      project: proj._id,
      name: `${proj.title} Team`,
      leader: proj.creator,
      members: proj.members.map((m) => m.user),
      memberRoles: proj.members.map((m) => ({
        user: m.user,
        role: m.role,
        responsibilities:
          m.role === 'Team Leader'
            ? 'Architecture, sprint planning, and delivery'
            : `${m.role} implementation and code reviews`,
      })),
      progress: proj.progress,
      status: 'active',
      messages: [
        {
          sender: proj.creator,
          content: `Welcome to the ${proj.title} team workspace! Feel free to share updates here.`,
        },
      ],
    });
  }

  // Create a sample pending collaboration request so users can test accept/reject right away
  await CollaborationRequest.create({
    sender: liam._id,
    receiver: aarav._id,
    project: createdProjects[1]._id,
    type: 'join_project',
    roleRequested: 'Frontend Developer',
    message: 'Hi Aarav! I have built two React Native & TypeScript apps and would love to help build the EcoRoute client.',
    status: 'pending',
  });

  await Notification.create([
    {
      recipient: aarav._id,
      sender: liam._id,
      message: 'Liam Chen requested to join "EcoRoute — Smart Campus Carpool" as Frontend Developer.',
      type: 'request_received',
      link: '/requests',
    },
    {
      recipient: aarav._id,
      sender: elena._id,
      message: 'Elena Rodriguez completed milestone "Auth & .edu verification" in EcoRoute.',
      type: 'team_update',
      link: `/projects/${createdProjects[1]._id}`,
    },
  ]);

  if (!silent) {
    console.log('Seed complete! Demo accounts (Password: Password123!):');
    console.log('  Student: aarav@student.edu');
    console.log('  Student: maya@student.edu');
    console.log('  Admin:   admin@skillconnect.edu');
  }
};

if (require.main === module) {
  (async () => {
    await connectDB();
    process.env.FORCE_SEED = 'true';
    await seedDatabase();
    await disconnectDB();
    process.exit(0);
  })();
}

module.exports = { seedDatabase };
