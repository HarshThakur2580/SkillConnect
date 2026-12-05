import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  GraduationCap,
  Github,
  Linkedin,
  Globe,
  ExternalLink,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Avatar from '../../components/common/Avatar';
import Spinner from '../../components/common/Spinner';
import MatchBadge from '../../components/common/MatchBadge';
import { useToast } from '../../hooks/useToast';

export default function StudentProfileDetailPage() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    let active = true;
    api
      .get(`/users/${id}`)
      .then(({ data }) => {
        if (active) {
          setStudent(data.user);
          setProjects(data.projects || []);
        }
      })
      .catch((err) => {
        if (active) toast.error(getErrorMessage(err, 'Failed to load student profile.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Spinner label="Loading student profile..." />;
  if (!student) {
    return (
      <div className="card p-8 text-center">
        <p className="text-slate-600">Student profile not found.</p>
        <Link to="/students" className="btn-secondary mt-4">
          Back to Discover Students
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/students"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Students
      </Link>

      <div className="card p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-5">
            <Avatar src={student.profileImage} name={student.name} size="xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-navy-800">{student.name}</h1>
                <MatchBadge percentage={student.matchInfo?.matchPercentage} />
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
                <GraduationCap className="h-4 w-4 text-electric-600" />
                {student.course} in {student.branch} · {student.year}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <Building2 className="h-4 w-4" />
                {student.college}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {student.socialLinks?.github && (
                  <a
                    href={student.socialLinks.github}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Github className="h-3.5 w-3.5" /> GitHub
                  </a>
                )}
                {student.socialLinks?.linkedin && (
                  <a
                    href={student.socialLinks.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                  </a>
                )}
                {student.socialLinks?.portfolio && (
                  <a
                    href={student.socialLinks.portfolio}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Globe className="h-3.5 w-3.5" /> Portfolio
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {student.bio && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h2 className="text-sm font-semibold text-navy-800">About</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{student.bio}</p>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Skills */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-navy-800">Technical Skills</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {(student.skills || []).map((s) => (
              <span
                key={s.name}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-navy-800"
              >
                {s.name}
                <span className="rounded bg-electric-50 px-1.5 py-0.5 text-[10px] font-semibold text-electric-700">
                  {s.proficiency}
                </span>
              </span>
            ))}
          </div>

          {student.interests?.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-sm font-semibold text-navy-800">Interests</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {student.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Projects */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-navy-800">SkillConnect Projects</h2>
          {projects.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No active platform projects yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {projects.map((p) => (
                <Link
                  key={p._id}
                  to={`/projects/${p._id}`}
                  className="block rounded-lg border border-slate-200 p-4 transition hover:border-electric-300 hover:bg-slate-50"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-navy-800">{p.title}</span>
                    <span className="text-xs text-slate-500">{p.category}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {student.previousProjects?.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-sm font-semibold text-navy-800">Previous Portfolio Projects</h3>
              <div className="mt-3 space-y-3">
                {student.previousProjects.map((proj, idx) => (
                  <div key={idx} className="rounded-lg bg-slate-50 p-3.5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-navy-800">{proj.title}</p>
                      {proj.link && (
                        <a
                          href={proj.link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-electric-600 hover:text-electric-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                    {proj.description && (
                      <p className="mt-1 text-xs text-slate-600">{proj.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
