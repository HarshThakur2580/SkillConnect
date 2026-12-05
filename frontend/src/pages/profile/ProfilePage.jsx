import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Camera,
  Plus,
  Trash2,
  Save,
  Github,
  Linkedin,
  Globe,
  FolderGit2,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { setUser } from '../../features/auth/authSlice';
import Avatar from '../../components/common/Avatar';
import { SKILL_PROFICIENCIES, YEARS_OF_STUDY } from '../../utils/constants';
import { useToast } from '../../hooks/useToast';

export default function ProfilePage() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const toast = useToast();

  const [form, setForm] = useState({
    name: '',
    college: '',
    course: '',
    branch: '',
    year: '2nd Year',
    bio: '',
    skills: [],
    interests: [],
    socialLinks: { github: '', linkedin: '', portfolio: '' },
    previousProjects: [],
  });

  const [newSkill, setNewSkill] = useState({ name: '', proficiency: 'Intermediate' });
  const [newInterest, setNewInterest] = useState('');
  const [newPrevProject, setNewPrevProject] = useState({
    title: '',
    description: '',
    link: '',
    techStack: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        college: user.college || '',
        course: user.course || '',
        branch: user.branch || '',
        year: user.year || '2nd Year',
        bio: user.bio || '',
        skills: user.skills || [],
        interests: user.interests || [],
        socialLinks: {
          github: user.socialLinks?.github || '',
          linkedin: user.socialLinks?.linkedin || '',
          portfolio: user.socialLinks?.portfolio || '',
        },
        previousProjects: user.previousProjects || [],
      });
    }
  }, [user]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const { data } = await api.post('/users/profile/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      dispatch(setUser(data.user));
      toast.success('Profile picture updated!');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to upload image.'));
    } finally {
      setUploading(false);
    }
  };

  const addSkill = () => {
    const trimmed = newSkill.name.trim();
    if (!trimmed) return;
    if (form.skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      toast.info('Skill already added.');
      return;
    }
    setForm((prev) => ({
      ...prev,
      skills: [...prev.skills, { name: trimmed, proficiency: newSkill.proficiency }],
    }));
    setNewSkill({ name: '', proficiency: 'Intermediate' });
  };

  const removeSkill = (name) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.name !== name),
    }));
  };

  const addInterest = () => {
    const trimmed = newInterest.trim();
    if (!trimmed) return;
    if (!form.interests.includes(trimmed)) {
      setForm((prev) => ({ ...prev, interests: [...prev.interests, trimmed] }));
    }
    setNewInterest('');
  };

  const removeInterest = (interest) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.filter((i) => i !== interest),
    }));
  };

  const addPreviousProject = () => {
    if (!newPrevProject.title.trim()) return;
    const stack = newPrevProject.techStack
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    setForm((prev) => ({
      ...prev,
      previousProjects: [
        ...prev.previousProjects,
        {
          title: newPrevProject.title.trim(),
          description: newPrevProject.description.trim(),
          link: newPrevProject.link.trim(),
          techStack: stack,
        },
      ],
    }));
    setNewPrevProject({ title: '', description: '', link: '', techStack: '' });
  };

  const removePreviousProject = (index) => {
    setForm((prev) => ({
      ...prev,
      previousProjects: prev.previousProjects.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', form);
      dispatch(setUser(data.user));
      toast.success('Profile saved successfully.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-800">Student Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Keep your skills and portfolio up to date for accurate project matching.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="badge bg-teal-50 px-3 py-1 text-teal-700">
            Profile {user?.profileCompletion ?? 0}% Complete
          </span>
        </div>
      </div>

      {/* Avatar & Overview */}
      <div className="card flex flex-col items-center gap-5 p-6 sm:flex-row">
        <div className="relative">
          <Avatar src={user?.profileImage} name={user?.name} size="xl" />
          <label className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-electric-600 text-white shadow transition hover:bg-electric-700">
            <Camera className="h-4 w-4" />
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
        <div className="text-center sm:text-left">
          <h2 className="text-xl font-bold text-navy-800">{user?.name}</h2>
          <p className="text-sm text-slate-600">
            {user?.course} in {user?.branch} · {user?.year}
          </p>
          <p className="text-xs text-slate-500">{user?.college}</p>
          {uploading && (
            <p className="mt-1.5 text-xs font-medium text-electric-600">Uploading photo...</p>
          )}
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic & Academic Details */}
        <div className="card p-6">
          <h3 className="text-base font-semibold text-navy-800">Basic & Academic Details</h3>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label-text">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">College / University</label>
              <input
                type="text"
                required
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Course</label>
              <input
                type="text"
                required
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Branch / Major</label>
              <input
                type="text"
                required
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Year of Study</label>
              <select
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="input-field"
              >
                {YEARS_OF_STUDY.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5">
            <label className="label-text">Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell potential teammates about your strengths, favorite domains, and what you want to build..."
              className="input-field"
            />
          </div>
        </div>

        {/* Technical Skills */}
        <div className="card p-6">
          <h3 className="text-base font-semibold text-navy-800">Technical Skills</h3>
          <p className="mt-1 text-xs text-slate-500">
            These skills directly power your SkillConnect project match percentage.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={newSkill.name}
              onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder="e.g., React.js, Python, UI/UX Design"
              className="input-field flex-1"
            />
            <select
              value={newSkill.proficiency}
              onChange={(e) => setNewSkill({ ...newSkill, proficiency: e.target.value })}
              className="input-field sm:w-44"
            >
              {SKILL_PROFICIENCIES.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
            <button type="button" onClick={addSkill} className="btn-secondary">
              <Plus className="h-4 w-4" />
              Add Skill
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {form.skills.length === 0 ? (
              <p className="text-xs text-slate-400">No skills added yet.</p>
            ) : (
              form.skills.map((skill) => (
                <span
                  key={skill.name}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-navy-800"
                >
                  <span>{skill.name}</span>
                  <span className="rounded bg-electric-50 px-1.5 py-0.5 text-[10px] font-semibold text-electric-700">
                    {skill.proficiency}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeSkill(skill.name)}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>

        {/* Interests */}
        <div className="card p-6">
          <h3 className="text-base font-semibold text-navy-800">Interests & Domains</h3>
          <div className="mt-4 flex gap-3">
            <input
              type="text"
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addInterest();
                }
              }}
              placeholder="e.g., Hackathons, EdTech, AI Tools, Open Source"
              className="input-field flex-1"
            />
            <button type="button" onClick={addInterest} className="btn-secondary">
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {form.interests.map((interest) => (
              <span
                key={interest}
                className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700"
              >
                {interest}
                <button
                  type="button"
                  onClick={() => removeInterest(interest)}
                  className="hover:text-rose-600"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Social & Portfolio Links */}
        <div className="card p-6">
          <h3 className="text-base font-semibold text-navy-800">Social & Portfolio Links</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text flex items-center gap-1.5">
                <Github className="h-4 w-4" /> GitHub URL
              </label>
              <input
                type="url"
                value={form.socialLinks.github}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, github: e.target.value },
                  })
                }
                placeholder="https://github.com/username"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text flex items-center gap-1.5">
                <Linkedin className="h-4 w-4" /> LinkedIn URL
              </label>
              <input
                type="url"
                value={form.socialLinks.linkedin}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, linkedin: e.target.value },
                  })
                }
                placeholder="https://linkedin.com/in/username"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text flex items-center gap-1.5">
                <Globe className="h-4 w-4" /> Portfolio URL
              </label>
              <input
                type="url"
                value={form.socialLinks.portfolio}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, portfolio: e.target.value },
                  })
                }
                placeholder="https://yourportfolio.dev"
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Previous Projects */}
        <div className="card p-6">
          <h3 className="flex items-center gap-2 text-base font-semibold text-navy-800">
            <FolderGit2 className="h-4 w-4 text-electric-600" />
            Previous Projects Showcase
          </h3>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Project title"
              value={newPrevProject.title}
              onChange={(e) => setNewPrevProject({ ...newPrevProject, title: e.target.value })}
              className="input-field"
            />
            <input
              type="url"
              placeholder="Repository or live URL (optional)"
              value={newPrevProject.link}
              onChange={(e) => setNewPrevProject({ ...newPrevProject, link: e.target.value })}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Short description"
              value={newPrevProject.description}
              onChange={(e) =>
                setNewPrevProject({ ...newPrevProject, description: e.target.value })
              }
              className="input-field"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Tech stack (comma-separated)"
                value={newPrevProject.techStack}
                onChange={(e) =>
                  setNewPrevProject({ ...newPrevProject, techStack: e.target.value })
                }
                className="input-field flex-1"
              />
              <button type="button" onClick={addPreviousProject} className="btn-secondary">
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
          </div>

          {form.previousProjects.length > 0 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {form.previousProjects.map((proj, idx) => (
                <div
                  key={`${proj.title}-${idx}`}
                  className="flex items-start justify-between rounded-lg border border-slate-200 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-navy-800">{proj.title}</p>
                    {proj.description && (
                      <p className="mt-1 text-xs text-slate-600">{proj.description}</p>
                    )}
                    {proj.techStack?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {proj.techStack.map((t) => (
                          <span
                            key={t}
                            className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removePreviousProject(idx)}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5">
            <Save className="h-4 w-4" />
            {saving ? 'Saving Profile...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
