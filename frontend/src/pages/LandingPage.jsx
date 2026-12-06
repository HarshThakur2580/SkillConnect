import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Globe,
  Layers,
  Quote,
  Rocket,
  Sparkles,
  Terminal,
  Users,
} from 'lucide-react';
import api from '../services/api';
import FloatingNavbar from '../components/common/FloatingNavbar';
import StarRating from '../components/common/StarRating';

const FALLBACK_CARDS = [
  {
    _id: 'track-ai',
    category: 'AI & DATA',
    title: 'AI Academic Research Copilot',
    description:
      'Collaborate on LLM pipelines, semantic paper search, and intelligent study tools built with Python, PyTorch, and React.',
    requiredSkills: ['React.js', 'Python', 'Machine Learning', 'UI/UX Design'],
    members: [{}, {}],
    teamSize: 4,
    isTrack: true,
  },
  {
    _id: 'track-startup',
    category: 'STARTUP MVP',
    title: 'EcoRoute — Smart Campus Carpool',
    description:
      'Build a student-verified commuter platform with real-time route matching, split fare tracking, and clean mobile-first UX.',
    requiredSkills: ['React.js', 'Node.js', 'MongoDB', 'UI/UX Design'],
    members: [{}, {}],
    teamSize: 4,
    isTrack: true,
  },
  {
    _id: 'track-web',
    category: 'WEB DEVELOPMENT',
    title: 'FinTrack Student Budgeter',
    description:
      'Design and ship a fast full-stack expense splitter and personal finance tracker tailored for college roommates.',
    requiredSkills: ['React.js', 'Tailwind CSS', 'Node.js', 'MongoDB'],
    members: [{}],
    teamSize: 3,
    isTrack: true,
  },
  {
    _id: 'track-hack',
    category: 'HACKATHON',
    title: 'PulseGuard Health Monitor',
    description:
      'Rapidly prototype a wearable anomaly detection backend and cross-platform mobile companion app for 48-hour hackathons.',
    requiredSkills: ['React Native', 'FastAPI', 'Python', 'Firebase'],
    members: [{}],
    teamSize: 3,
    isTrack: true,
  },
  {
    _id: 'track-cloud',
    category: 'CLOUD & DEVOPS',
    title: 'Campus Cloud Sandbox',
    description:
      'Engineer resilient containerized deployment labs, CI/CD pipelines, and automated testing workflows for student clubs.',
    requiredSkills: ['Docker', 'Node.js', 'PostgreSQL', 'TypeScript'],
    members: [{}, {}],
    teamSize: 4,
    isTrack: true,
  },
];

const ACCORDION_PILLARS = [
  {
    num: '01',
    tag: 'SKILL-FIRST MATCHING',
    headline: "We don't just list projects.",
    description:
      'We calculate exact skill match percentages, highlight matching and missing capabilities, and connect you with teammates who complement your stack.',
    accent: 'from-amber-500/35 via-orange-400/20 to-black',
    glow: 'radial-gradient(circle at 68% 42%, rgba(253,224,71,0.42), rgba(245,158,11,0.18) 38%, rgba(15,23,42,0.85) 75%)',
  },
  {
    num: '02',
    tag: 'REAL OWNERSHIP',
    headline: 'Every member owns a clear role.',
    description:
      'Assign Team Leaders, Frontend & Backend Engineers, UI/UX Designers, and Researchers with explicit responsibilities from day one.',
    accent: 'from-indigo-500/35 via-violet-500/20 to-black',
    glow: 'radial-gradient(circle at 65% 38%, rgba(129,140,248,0.42), rgba(99,102,241,0.18) 40%, rgba(9,9,15,0.9) 75%)',
  },
  {
    num: '03',
    tag: 'BUILT TO SHIP',
    headline: 'Track milestones, not chaos.',
    description:
      'Replace messy group chats with structured project dashboards, live completion percentages, announcements, and milestone checklists.',
    accent: 'from-teal-500/35 via-cyan-500/15 to-black',
    glow: 'radial-gradient(circle at 62% 45%, rgba(45,212,191,0.38), rgba(14,116,144,0.18) 40%, rgba(9,9,15,0.9) 75%)',
  },
  {
    num: '04',
    tag: 'DIRECT COLLABORATION',
    headline: 'Real-time team workspaces.',
    description:
      'Send collaboration requests, review applicants, form teams automatically upon acceptance, and coordinate over live Socket.IO team chat.',
    accent: 'from-amber-400/30 via-rose-500/15 to-black',
    glow: 'radial-gradient(circle at 68% 42%, rgba(251,191,36,0.38), rgba(244,63,94,0.16) 42%, rgba(9,9,15,0.9) 75%)',
  },
];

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

const CARD_VISUALS = [
  {
    bg: 'radial-gradient(circle at 50% 65%, rgba(99,102,241,0.45), rgba(30,27,75,0.55) 48%, rgba(0,0,0,0.95) 85%)',
    Icon: Cpu,
  },
  {
    bg: 'radial-gradient(circle at 55% 60%, rgba(59,130,246,0.42), rgba(23,37,84,0.55) 48%, rgba(0,0,0,0.95) 85%)',
    Icon: Rocket,
  },
  {
    bg: 'radial-gradient(circle at 45% 65%, rgba(168,85,247,0.42), rgba(59,7,100,0.5) 48%, rgba(0,0,0,0.95) 85%)',
    Icon: Code2,
  },
  {
    bg: 'radial-gradient(circle at 50% 62%, rgba(20,184,166,0.38), rgba(19,78,74,0.5) 48%, rgba(0,0,0,0.95) 85%)',
    Icon: Terminal,
  },
  {
    bg: 'radial-gradient(circle at 50% 62%, rgba(245,158,11,0.35), rgba(69,26,3,0.5) 48%, rgba(0,0,0,0.95) 85%)',
    Icon: Globe,
  },
];

function CountUpNumber({ target, suffix = '' }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          const duration = 900;
          const start = performance.now();
          const endVal = Math.max(1, Number(target) || 0);
          const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setVal(Math.round(eased * endVal));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  );
}

export default function LandingPage() {
  const { user } = useSelector((state) => state.auth);
  const carouselRef = useRef(null);
  const slideVelocityRef = useRef(0);
  const [activePillar, setActivePillar] = useState(0);
  const [isCarouselHovered, setIsCarouselHovered] = useState(false);
  const [publicData, setPublicData] = useState({
    stats: { totalStudents: 0, totalProjects: 0, totalTeams: 0, totalColleges: 0 },
    featuredProjects: [],
    popularSkills: [],
  });
  const [platformFeedback, setPlatformFeedback] = useState({
    items: [],
    summary: { averageRating: 0, totalReviews: 0 },
  });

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
      .catch(() => {});

    api
      .get('/feedback?limit=6')
      .then(({ data }) => {
        if (active && data.success) {
          setPlatformFeedback({
            items: data.feedback || [],
            summary: data.summary || { averageRating: 0, totalReviews: 0 },
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const cardsToShow =
    publicData.featuredProjects.length >= 3
      ? publicData.featuredProjects
      : [...publicData.featuredProjects, ...FALLBACK_CARDS].slice(0, 6);

  // Seamless duplicated track for infinite hover-driven sliding
  const loopCards = [...cardsToShow, ...cardsToShow];

  const skillsToShow =
    publicData.popularSkills.length > 0
      ? publicData.popularSkills
      : FALLBACK_SKILLS.map((name) => ({ name, count: null }));

  // Automatic smooth sliding while hovering over the cards track (no click needed)
  useEffect(() => {
    let rafId;
    const step = () => {
      const el = carouselRef.current;
      if (el && isCarouselHovered) {
        const halfWidth = el.scrollWidth / 2;
        el.scrollLeft += slideVelocityRef.current;
        if (el.scrollLeft >= halfWidth) {
          el.scrollLeft -= halfWidth;
        } else if (el.scrollLeft <= 0 && slideVelocityRef.current < 0) {
          el.scrollLeft += halfWidth;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isCarouselHovered]);

  const handleCarouselMouseMove = (e) => {
    const el = carouselRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const norm = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1 (left) to +1 (right)
    if (norm < -0.25) {
      slideVelocityRef.current = (norm + 0.25) * 4.5; // smooth slide left
    } else if (norm > 0.25) {
      slideVelocityRef.current = (norm - 0.25) * 4.5; // smooth slide right
    } else {
      slideVelocityRef.current = 0.75; // gentle automatic forward glide on card hover
    }
  };

  const scrollCarousel = (direction) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: direction * 360,
      behavior: 'smooth',
    });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <FloatingNavbar mode="public" />

      {/* Hero Section with Volumetric Sunlight Beam (Reference 00:14-00:16) */}
      <section className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden border-b border-white/10 bg-black px-4 pb-16 pt-24 sm:px-6 lg:px-8">
        {/* Ambient Upper-Left Sun Source & Diagonal Sweeping Volumetric Beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-40 h-[520px] w-[520px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,248,220,0.22) 0%, rgba(250,204,21,0.09) 38%, transparent 72%)',
            filter: 'blur(30px)',
          }}
        />
        <div
          aria-hidden="true"
          className="hero-sunbeam pointer-events-none absolute -left-[15%] top-[28%] h-[150px] w-[145%]"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,250,235,0.22) 0%, rgba(253,224,71,0.14) 38%, rgba(255,255,255,0.10) 68%, transparent 100%)',
            filter: 'blur(42px)',
          }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between">
          <div className="max-w-4xl pt-6 sm:pt-12">
            <span className="inline-flex items-center gap-2 rounded-full border border-sunlight-400/30 bg-sunlight-400/10 px-3.5 py-1 text-xs font-medium tracking-wide text-sunlight-200">
              <Sparkles className="h-3.5 w-3.5 text-sunlight-300" />
              SKILL-BASED STUDENT COLLABORATION PLATFORM
            </span>
            <h1 className="mt-7 text-5xl font-bold tracking-tight text-white sm:text-7xl lg:text-[5.25rem] lg:leading-[1.03]">
              Find Your Perfect
              <br />
              <span className="bg-gradient-to-r from-white via-sunlight-100 to-sunlight-300 bg-clip-text text-transparent">
                Project Teammates.
              </span>
            </h1>
          </div>

          {/* Bottom-right editorial description & underlined CTA matching reference 00:16 */}
          <div className="mt-16 flex justify-end">
            <div className="w-full max-w-md border-t border-white/25 pt-5">
              <p className="text-lg font-medium text-white">
                Skill-matched teams for what you build next.
              </p>
              <p className="mt-3 text-sm leading-6 text-zinc-400">
                Connect with college developers, designers, and researchers who complement your
                technical stack. Launch academic projects, hackathons, and startup MVPs with
                structured teams.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-6">
                <Link
                  to={user ? '/projects/create' : '/register'}
                  className="inline-flex items-center gap-2 border-b border-white pb-1 text-sm font-semibold text-white transition hover:border-sunlight-300 hover:text-sunlight-300"
                >
                  Start a Project
                </Link>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1.5 border-b border-white/30 pb-1 text-sm font-medium text-zinc-300 transition hover:border-white hover:text-white"
                >
                  Explore Projects
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Animated Counting KPI Strip (Reference 00:00-00:01) */}
      <section className="border-b border-white/10 bg-black">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-white/15 px-4 py-14 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:divide-x lg:px-8">
          {[
            {
              value: publicData.stats.totalStudents || 120,
              suffix: '+',
              title: 'Registered Students',
              desc: 'Verified developers, designers, and researchers across campuses',
            },
            {
              value: publicData.stats.totalProjects || 45,
              suffix: '+',
              title: 'Active Projects',
              desc: 'Web, mobile, AI/ML, hackathon, and startup MVP builds',
            },
            {
              value: publicData.stats.totalTeams || 28,
              suffix: '+',
              title: 'Collaborative Teams',
              desc: 'Structured roles, milestones, and real-time team chat workspaces',
            },
            {
              value: 100,
              suffix: '%',
              title: 'Match Transparency',
              desc: 'Clear skill match scores with exact matching and missing skills',
            },
          ].map((stat, idx) => (
            <div key={stat.title} className={`py-6 sm:py-4 ${idx > 0 ? 'lg:pl-8' : ''} lg:pr-6`}>
              <p className="text-5xl font-bold tracking-tight text-white lg:text-6xl">
                <CountUpNumber target={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-3 text-sm font-semibold text-white">{stat.title}</p>
              <p className="mt-1.5 text-xs leading-5 text-zinc-400">{stat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Horizontal Flip/Invert Reveal Cards Showcase (Reference 00:02-00:09) */}
      <section id="projects-showcase" className="relative border-b border-white/10 bg-black py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:leading-[1.08]">
                Student projects built
                <br />
                around your skills
              </h2>
              <p className="mt-4 text-sm leading-6 text-zinc-400">
                Hover any card to inspect the project brief, tech stack, and open spots — engineered
                for real-world student collaboration.
              </p>
            </div>
            <div className="flex items-center gap-3 border-b border-white/20 pb-2 text-xs text-zinc-400">
              <span>Hover over cards to auto-slide &amp; zoom details</span>
              <ArrowRight className="h-3.5 w-3.5 text-sunlight-300" />
            </div>
          </div>
        </div>

        {/* Auto-Sliding Curved Carousel Track */}
        <div
          className="relative mx-auto mt-12 max-w-[1440px] px-4 sm:px-6 lg:px-10"
          onMouseEnter={() => {
            slideVelocityRef.current = 0.75;
            setIsCarouselHovered(true);
          }}
          onMouseMove={handleCarouselMouseMove}
          onMouseLeave={() => {
            slideVelocityRef.current = 0;
            setIsCarouselHovered(false);
          }}
        >
          <button
            type="button"
            onMouseEnter={() => {
              slideVelocityRef.current = -4;
              setIsCarouselHovered(true);
            }}
            onClick={() => scrollCarousel(-1)}
            aria-label="Slide projects left"
            className="absolute left-2 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/85 text-white backdrop-blur transition hover:scale-110 hover:border-sunlight-300 hover:bg-sunlight-400 hover:text-black md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onMouseEnter={() => {
              slideVelocityRef.current = 4;
              setIsCarouselHovered(true);
            }}
            onClick={() => scrollCarousel(1)}
            aria-label="Slide projects right"
            className="absolute right-2 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/85 text-white backdrop-blur transition hover:scale-110 hover:border-sunlight-300 hover:bg-sunlight-400 hover:text-black md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div
            ref={carouselRef}
            className="no-scrollbar flex gap-6 overflow-x-auto py-6"
          >
            {loopCards.map((project, idx) => {
              const originalIdx = idx % cardsToShow.length;
              const visual = CARD_VISUALS[originalIdx % CARD_VISUALS.length];
              const VisualIcon = visual.Icon;
              const numLabel = String(originalIdx + 1).padStart(2, '0');
              const targetUrl = project.isTrack
                ? `/projects?category=${encodeURIComponent(project.category)}`
                : user
                ? `/projects/${project._id}`
                : '/register';

              return (
                <Link
                  key={`${project._id}-${idx}`}
                  to={targetUrl}
                  className="group relative flex h-[450px] w-[310px] shrink-0 flex-col justify-between overflow-hidden rounded-[2.75rem] border-2 border-white/25 bg-obsidian-900 p-7 shadow-[0_18px_50px_rgba(0,0,0,0.65)] transition-all duration-500 ease-out hover:-translate-y-2 hover:scale-[1.035] hover:border-sunlight-300 hover:shadow-[0_24px_60px_rgba(250,204,21,0.22)] sm:w-[345px]"
                >
                  {/* Default Dark Curved Atmospheric Layer */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-all duration-500 group-hover:scale-110 group-hover:opacity-0"
                    style={{ background: visual.bg }}
                  />
                  {/* Soft decorative circular aura ring */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full border border-white/10 bg-white/[0.03] transition-opacity duration-500 group-hover:opacity-0"
                  />

                  {/* Default Resting Content (slides gently upward & fades out on hover) */}
                  <div className="relative z-10 flex h-full flex-col justify-between transition-all duration-500 ease-out group-hover:-translate-y-6 group-hover:opacity-0">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-widest text-zinc-300">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-sunlight-300">
                        {numLabel}
                      </span>
                      <span className="rounded-full border border-white/15 bg-black/40 px-3 py-1">
                        {project.category}
                      </span>
                    </div>

                    <div className="my-auto flex flex-col items-center text-center">
                      <div className="flex h-28 w-28 items-center justify-center rounded-full border border-white/20 bg-black/45 shadow-[0_0_40px_rgba(255,255,255,0.08)] backdrop-blur-md">
                        <VisualIcon className="h-12 w-12 text-sunlight-200" />
                      </div>
                      <h3 className="mt-6 text-xl font-bold leading-snug text-white">
                        {project.title}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/15 pt-4">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                        <Users className="h-3.5 w-3.5 text-sunlight-300" />
                        {project.members?.length || 1}/{project.teamSize} members
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>

                  {/* Hover Slide-Up White Sheet with Enlarged High-Visibility Content */}
                  <div className="pointer-events-none absolute inset-0 z-20 flex translate-y-full flex-col justify-between rounded-[2.6rem] bg-white p-7 text-black transition-transform duration-500 ease-out group-hover:translate-y-0">
                    <div className="flex items-center justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-xs font-bold text-sunlight-300">
                        {numLabel}
                      </span>
                      <span className="rounded-full bg-zinc-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-zinc-700">
                        {project.category}
                      </span>
                    </div>

                    {/* Noticeably Larger Typography on Hover */}
                    <div className="my-auto space-y-4 py-2 transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                      <h3 className="text-[1.65rem] font-extrabold leading-tight tracking-tight text-black">
                        {project.title}
                      </h3>
                      <p className="text-[15px] font-medium leading-6 text-zinc-700 line-clamp-4">
                        {project.description}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {(project.requiredSkills || []).slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-900"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-zinc-200 pt-4">
                      <span className="inline-flex items-center gap-2 text-sm font-extrabold text-black">
                        Explore project
                        <ArrowRight className="h-4 w-4" />
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sunlight-400 text-black shadow-sm">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive 4-Panel Hover-Sliding Curved Accordion (Reference 00:17-00:22) */}
      <section id="how-we-build" className="border-b border-white/10 bg-black py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sunlight-400">
                THE WAY WE BUILD
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Built for Real Student Execution
              </h2>
            </div>
            <p className="text-xs text-zinc-400">Hover any card to automatically slide open</p>
          </div>

          <div className="flex flex-col gap-4 lg:h-[470px] lg:flex-row">
            {ACCORDION_PILLARS.map((pillar, index) => {
              const isActive = index === activePillar;
              return (
                <button
                  key={pillar.num}
                  type="button"
                  onMouseEnter={() => setActivePillar(index)}
                  onFocus={() => setActivePillar(index)}
                  onClick={() => setActivePillar(index)}
                  className={`group relative overflow-hidden rounded-[2.5rem] border text-left transition-all duration-500 ease-out ${
                    isActive
                      ? 'flex-[5] border-sunlight-300/50 bg-obsidian-900 p-8 shadow-[0_20px_50px_rgba(250,204,21,0.12)] sm:p-10'
                      : 'flex-[1] border-white/15 bg-black p-6 hover:border-sunlight-400/60 hover:bg-obsidian-900'
                  }`}
                >
                  {/* Active sunlit curved arch backdrop */}
                  {isActive && (
                    <>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-90"
                        style={{ background: pillar.glow }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute right-10 top-6 hidden h-[84%] w-52 rounded-t-full border border-sunlight-200/35 bg-gradient-to-b from-sunlight-200/35 via-amber-400/20 to-transparent shadow-[0_0_90px_rgba(253,224,71,0.35)] sm:block"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-transparent"
                      />
                    </>
                  )}

                  {isActive ? (
                    <div className="relative z-10 flex h-full flex-col justify-between">
                      <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em]">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sunlight-400 font-bold text-black">
                          {pillar.num}
                        </span>
                        <span className="text-zinc-200">{pillar.tag}</span>
                      </div>
                      <div className="mt-16 max-w-lg origin-left transition-transform duration-500 ease-out group-hover:scale-[1.04] lg:mt-0">
                        <h3 className="text-3xl font-extrabold leading-tight text-white sm:text-5xl">
                          {pillar.headline}
                        </h3>
                        <p className="mt-4 text-base leading-7 text-zinc-200">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="relative z-10 flex h-full flex-row items-center justify-between lg:flex-col lg:items-center lg:justify-start lg:gap-12">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-xs font-semibold text-zinc-300">
                        {pillar.num}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-300 lg:[writing-mode:vertical-rl] lg:rotate-180">
                        {pillar.tag}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular Skills & Sample Stories */}
      <section id="popular-skills" className="border-b border-white/10 bg-black py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sunlight-400">
              IN-DEMAND STACK
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Popular Technical Skills
            </h2>
            <p className="mt-3 text-sm text-zinc-400">
              Click any technology to filter matching projects immediately.
            </p>
          </div>

          <div
            className="skills-marquee-viewport relative mt-10 overflow-hidden"
            role="region"
            aria-label="Popular technical skills"
          >
            <div className="skills-marquee-track">
              {[0, 1].map((groupIndex) => (
                <div
                  key={groupIndex}
                  className="skills-marquee-group"
                  aria-hidden={groupIndex === 1}
                >
                  {skillsToShow.map((skill) => (
                    <Link
                      key={skill.name}
                      to={`/projects?skill=${encodeURIComponent(skill.name)}`}
                      tabIndex={groupIndex === 1 ? -1 : undefined}
                      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-obsidian-900 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:-translate-y-0.5 hover:border-sunlight-300/70 hover:bg-white hover:text-black"
                    >
                      <Code2 className="h-3.5 w-3.5 text-sunlight-400" />
                      {skill.name}
                      {skill.count ? (
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">
                          {skill.count}
                        </span>
                      ) : null}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
            <div
              aria-hidden="true"
              className="skills-marquee-fade pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-black to-transparent sm:w-24"
            />
            <div
              aria-hidden="true"
              className="skills-marquee-fade pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-black to-transparent sm:w-24"
            />
          </div>

          {/* Live Student Ratings & Feedback (falls back to labeled sample stories when none submitted yet) */}
          <div id="testimonials" className="mt-24">
            <div className="mx-auto max-w-2xl text-center">
              {platformFeedback.items.length > 0 ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-sunlight-400/35 bg-sunlight-400/10 px-4 py-1.5 text-xs font-semibold text-sunlight-300">
                  <StarRating
                    value={platformFeedback.summary.averageRating}
                    readOnly
                    size="xs"
                    showValue
                  />
                  <span>
                    · {platformFeedback.summary.totalReviews} Verified Student{' '}
                    {platformFeedback.summary.totalReviews === 1 ? 'Review' : 'Reviews'}
                  </span>
                </div>
              ) : (
                <span className="inline-flex items-center rounded-full border border-sunlight-400/30 bg-sunlight-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-sunlight-300">
                  Sample / Demo Testimonials
                </span>
              )}
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-white">
                How Student Teams Ship Faster
              </h2>
              <p className="mt-2 text-sm text-zinc-400">
                {platformFeedback.items.length > 0
                  ? 'Real ratings and feedback shared by students using SkillConnect.'
                  : 'Sign in to leave the first live rating and feedback from your dashboard.'}
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {platformFeedback.items.length > 0
                ? platformFeedback.items.slice(0, 6).map((item) => (
                    <div
                      key={item._id}
                      className="card-hover flex flex-col justify-between p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <StarRating value={item.rating} readOnly size="sm" />
                          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
                            {item.category}
                          </span>
                        </div>
                        <p className="mt-4 text-sm leading-6 text-zinc-300">"{item.message}"</p>
                      </div>
                      <div className="mt-6 border-t border-white/10 pt-4">
                        <p className="text-sm font-semibold text-white">
                          {item.user?.name || 'SkillConnect Student'}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {[item.user?.branch, item.user?.college].filter(Boolean).join(' · ') ||
                            'Verified Member'}
                        </p>
                      </div>
                    </div>
                  ))
                : SAMPLE_TESTIMONIALS.map((item) => (
                    <div
                      key={item.name}
                      className="card-hover flex flex-col justify-between p-6"
                    >
                      <div>
                        <Quote className="h-6 w-6 text-sunlight-400/60" />
                        <p className="mt-4 text-sm leading-6 text-zinc-300">"{item.quote}"</p>
                      </div>
                      <div className="mt-6 border-t border-white/10 pt-4">
                        <p className="text-sm font-semibold text-white">{item.name}</p>
                        <p className="text-xs text-zinc-500">{item.role}</p>
                      </div>
                    </div>
                  ))}
            </div>
          </div>
        </div>
      </section>

      {/* Centered Dramatic CTA Band (Reference 00:19, 00:23-00:24) */}
      <section className="relative overflow-hidden border-b border-white/10 bg-black py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(250,204,21,0.12) 0%, rgba(245,158,11,0.03) 45%, transparent 72%)',
            filter: 'blur(30px)',
          }}
        />
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-400">
            LET&apos;S BUILD TOGETHER
          </p>
          <h2 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-6xl">
            Turn Your Idea
            <br />
            Into <span className="text-sunlight-400">Real Impact</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-zinc-400">
            Tell the community what you&apos;re building. SkillConnect matches you with complementary
            student engineers and designers ready to turn your concept into shipped software.
          </p>

          <div className="mt-9">
            <Link
              to={user ? '/projects/create' : '/register'}
              className="inline-flex items-center gap-3 rounded-sm border border-white/30 bg-black px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-all duration-300 hover:border-sunlight-300 hover:bg-white hover:text-black"
            >
              {user ? 'LAUNCH YOUR PROJECT NOW' : "LET'S BUILD — CREATE YOUR ACCOUNT"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-16 grid gap-6 border-t border-white/15 pt-8 text-left sm:grid-cols-3">
            {[
              { num: '01', text: 'Exact Skill Match Percentage & Gap Insights' },
              { num: '02', text: 'Direct Collaboration Requests & Team Roles' },
              { num: '03', text: 'Real-Time Socket.IO Chat & Milestone Tracking' },
            ].map((item) => (
              <div key={item.num}>
                <p className="text-xs font-bold text-sunlight-400">{item.num}</p>
                <p className="mt-1.5 text-sm font-medium text-zinc-200">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Luxury Dark Minimal Footer (Reference 00:24-00:25) */}
      <footer className="bg-black text-zinc-400">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 via-violet-500 to-sunlight-300 p-[1.5px]">
                <div className="flex h-full w-full items-center justify-center rounded-[6px] bg-black">
                  <Layers className="h-4 w-4 text-white" />
                </div>
              </div>
              <span className="text-lg font-bold text-white">
                Skill<span className="text-sunlight-300">Connect</span>
              </span>
            </div>
            <p className="mt-4 max-w-md text-xs leading-6 text-zinc-400">
              SKILLCONNECT is a skill-based student collaboration platform helping college builders
              discover complementary teammates, manage projects, and ship real software together.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link to="/projects" className="transition hover:text-white">
                  Explore Projects
                </Link>
              </li>
              <li>
                <Link to="/students" className="transition hover:text-white">
                  Discover Students
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="transition hover:text-white">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link to="/teams" className="transition hover:text-white">
                  Team Workspaces
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Account
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link to="/register" className="transition hover:text-white">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-white">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="transition hover:text-white">
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-[11px] text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
            <span>© {new Date().getFullYear()} SkillConnect. All rights reserved.</span>
            <span>Built for ambitious student teams.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
