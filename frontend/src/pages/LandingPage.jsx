import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Layers,
  ArrowRight,
  Compass,
  UserPlus,
  Sparkles,
  Users,
  Rocket,
  CheckCircle2,
  Code2,
  Building2,
  FolderKanban,
  Quote,
} from 'lucide-react';
import api from '../services/api';
import { formatStatusLabel, getStatusBadgeClass } from '../utils/constants';

const SAMPLE_TESTIMONIALS = [
  {
    name: 'Priya N.',
    role: 'CS Junior · Sample Student Story',
    quote:
      'SkillConnect helped me find a UI/UX designer and an ML engineer in 48 hours. Our team won 2nd place at our regional university hackathon.',
  },
  {
    name: 'Marcus T.',
    role: 'Software Engineering Senior · Sample Student Story',
    quote:
      'Seeing the exact skill match percentage and missing skills made it effortless to pick a capstone project where my Node.js skills made an impact.',
  },
  {
    name: 'Ananya K.',
    role: 'Data Science Graduate · Sample Student Story',
    quote:
      'Instead of posting in messy group chats, we managed applications, assigned team roles, and tracked milestones all in one clean workspace.',
  },
];

const FALLBACK_SKILLS = [
  'React.js',
  'Node.js',
  'Python',
  'TypeScript',
  'MongoDB',
  'UI/UX Design',
  'Machine Learning',
  'Tailwind CSS',
  'PostgreSQL',
  'Docker',
  'Flutter',
  'Figma',
];

export default function LandingPage() {
  const { user } = useSelector((state) => state.auth);
  const [publicData, setPublicData] = useState({
    stats: { totalStudents: 0, totalProjects: 0, totalTeams: 0, totalColleges: 0 },
    featuredProjects: [],
    popularSkills: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/stats/public')
      .then(({ data }) => {
        if (active && data.success) {
          setPublicData({
            stats: data.stats,
            featuredProjects: data.featuredProjects || [],
            popularSkills: data.popularSkills || [],
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const skillsToShow =
    publicData.popularSkills.length > 0
      ? publicData.popularSkills
      : FALLBACK_SKILLS.map((name) => ({ name, count: null }));

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-800 text-white">
              <Layers className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-navy-800">
              Skill<span className="text-electric-600">Connect</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#how-it-works" className="transition hover:text-navy-800">
              How It Works
            </a>
            <a href="#featured-projects" className="transition hover:text-navy-800">
              Featured Projects
            </a>
            <a href="#popular-skills" className="transition hover:text-navy-800">
              Skills
            </a>
            <a href="#testimonials" className="transition hover:text-navy-800">
              Stories
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/dashboard" className="btn-primary">
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-700 transition hover:text-navy-800"
                >
                  Log in
                </Link>
                <Link to="/register" className="btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-electric-200 bg-electric-50 px-3.5 py-1 text-xs font-semibold text-electric-700">
              <Sparkles className="h-3.5 w-3.5" />
              Skill-Based Student Collaboration Platform
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-navy-800 sm:text-5xl lg:text-6xl">
              Find Your Perfect Project Teammates.
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-600">
              Connect with college developers, designers, and researchers who complement your
              technical stack. Build academic projects, win hackathons, and launch startup MVPs
              with structured teams.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="btn-primary px-6 py-3 text-base"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/projects"
                className="btn-secondary px-6 py-3 text-base"
              >
                <Compass className="h-4 w-4 text-electric-600" />
                Explore Projects
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Smart Skill Matching Score
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Structured Team Roles & Milestones
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Real-Time Team Collaboration
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Statistics */}
      <section className="border-b border-slate-200 bg-navy-800 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            {
              label: 'Registered Students',
              value: publicData.stats.totalStudents,
              icon: Users,
            },
            {
              label: 'Active Projects',
              value: publicData.stats.totalProjects,
              icon: FolderKanban,
            },
            {
              label: 'Collaborative Teams',
              value: publicData.stats.totalTeams,
              icon: Rocket,
            },
            {
              label: 'Universities & Colleges',
              value: publicData.stats.totalColleges,
              icon: Building2,
            },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-4 rounded-xl bg-navy-700/60 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-electric-600/20 text-teal-400">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight">
                  {loading ? '—' : value}
                </p>
                <p className="text-xs font-medium text-slate-300">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-electric-600">
            Workflow
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-800">
            How SkillConnect Works
          </h2>
          <p className="mt-3 text-slate-600">
            From profile setup to shipping a completed project in three straightforward steps.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Showcase Your Skills',
              desc: 'Create your student profile with technical skills, proficiency levels, academic background, and portfolio links.',
              icon: UserPlus,
            },
            {
              step: '02',
              title: 'Match With Projects & Peers',
              desc: 'Our skill matching algorithm scores projects and complementary teammates so you see exact matching and missing skills.',
              icon: Sparkles,
            },
            {
              step: '03',
              title: 'Form Teams & Ship Together',
              desc: 'Send collaboration requests, assign clear roles, track milestones, and coordinate in real-time team workspaces.',
              icon: Rocket,
            },
          ].map(({ step, title, desc, icon: Icon }) => (
            <div key={step} className="card-hover p-7">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric-50 text-electric-600">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-bold text-slate-300">{step}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-navy-800">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Projects */}
      <section id="featured-projects" className="border-y border-slate-200 bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">
                Live Listings
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-800">
                Featured Student Projects
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:text-electric-700"
            >
              Browse all projects
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {publicData.featuredProjects.length === 0 ? (
            <div className="card mt-10 p-10 text-center">
              <p className="text-sm text-slate-600">
                Projects will appear here once published. Sign up to post the first project!
              </p>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {publicData.featuredProjects.slice(0, 6).map((project) => (
                <div key={project._id} className="card-hover flex flex-col p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="badge bg-navy-50 text-navy-700">{project.category}</span>
                    <span className={`badge ${getStatusBadgeClass(project.status)}`}>
                      {formatStatusLabel(project.status)}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-navy-800 line-clamp-1">
                    {project.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-600 line-clamp-3">
                    {project.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(project.requiredSkills || []).slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span>
                      {project.members?.length || 1}/{project.teamSize} members
                    </span>
                    <Link
                      to={user ? `/projects/${project._id}` : '/register'}
                      className="font-semibold text-electric-600 hover:text-electric-700"
                    >
                      View details →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Skills */}
      <section id="popular-skills" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-electric-600">
            In-Demand Stack
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-800">
            Popular Technical Skills
          </h2>
          <p className="mt-3 text-slate-600">
            Filter projects and teammates by the technologies you build with.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {skillsToShow.map((skill) => (
            <Link
              key={skill.name}
              to={`/projects?skill=${encodeURIComponent(skill.name)}`}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-navy-800 shadow-sm transition hover:border-electric-300 hover:bg-electric-50 hover:text-electric-700"
            >
              <Code2 className="h-3.5 w-3.5 text-teal-600" />
              {skill.name}
              {skill.count ? (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                  {skill.count}
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      </section>

      {/* Testimonials (Clearly Identified Sample/Demo Content) */}
      <section id="testimonials" className="border-t border-slate-200 bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20">
              Sample / Demo Testimonials
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy-800">
              Built for Ambitious Student Teams
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Illustrative sample feedback demonstrating how student teams collaborate on SkillConnect.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <div key={item.name} className="card flex flex-col p-6">
                <Quote className="h-6 w-6 text-electric-500/40" />
                <p className="mt-4 flex-1 text-sm leading-6 text-slate-700">"{item.quote}"</p>
                <div className="mt-6 border-t border-slate-100 pt-4">
                  <p className="text-sm font-semibold text-navy-800">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-navy-700 bg-navy-800 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-electric-600 text-white">
                <Layers className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold text-white">
                Skill<span className="text-teal-400">Connect</span>
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm text-slate-400">
              The skill-based collaboration platform helping college students discover complementary
              teammates and deliver real-world projects together.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/projects" className="hover:text-white">
                  Explore Projects
                </Link>
              </li>
              <li>
                <Link to="/students" className="hover:text-white">
                  Discover Students
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Account</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/login" className="hover:text-white">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-white">
                  Reset Password
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-navy-700 py-5 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} SkillConnect. Built for student innovators.
        </div>
      </footer>
    </div>
  );
}
