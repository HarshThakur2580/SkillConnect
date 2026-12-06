import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Minus, Upload, Save } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import { PROJECT_CATEGORIES, PROJECT_STATUSES, TEAM_ROLES } from '../../utils/constants';
import { useToast } from '../../hooks/useToast';

export default function ProjectFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [skillInput, setSkillInput] = useState('');
  const [roleInput, setRoleInput] = useState('');
  const [minTeamSize, setMinTeamSize] = useState(2);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Web Development',
    requiredSkills: [],
    requiredRoles: ['Frontend Developer', 'Backend Developer'],
    teamSize: 4,
    deadline: '',
    status: 'open',
  });

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/projects/${id}`)
      .then(({ data }) => {
        const p = data.project;
        const memberCount = Array.isArray(p.members) ? p.members.length : 1;
        setMinTeamSize(Math.max(2, memberCount));
        setForm({
          title: p.title || '',
          description: p.description || '',
          category: p.category || 'Web Development',
          requiredSkills: p.requiredSkills || [],
          requiredRoles: p.requiredRoles || [],
          teamSize: Math.max(2, Number(p.teamSize) || 4),
          deadline: p.deadline ? new Date(p.deadline).toISOString().split('T')[0] : '',
          status: p.status || 'open',
        });
      })
      .catch((err) => {
        toast.error(getErrorMessage(err, 'Failed to load project.'));
        navigate('/my-projects');
      })
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const addSkill = () => {
    const val = skillInput.trim();
    if (!val) return;
    if (!form.requiredSkills.includes(val)) {
      setForm((prev) => ({ ...prev, requiredSkills: [...prev.requiredSkills, val] }));
    }
    setSkillInput('');
  };

  const addRole = (val) => {
    const trimmed = (val || roleInput).trim();
    if (!trimmed) return;
    if (!form.requiredRoles.includes(trimmed)) {
      setForm((prev) => ({ ...prev, requiredRoles: [...prev.requiredRoles, trimmed] }));
    }
    setRoleInput('');
  };

  const clampTeamSize = (val) => {
    const parsed = parseInt(val, 10);
    if (!Number.isFinite(parsed)) return minTeamSize;
    return Math.min(20, Math.max(minTeamSize, parsed));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.requiredSkills.length === 0) {
      toast.error('Please add at least one required technical skill.');
      return;
    }

    const validTeamSize = clampTeamSize(form.teamSize);
    const payload = { ...form, teamSize: validTeamSize };

    setSaving(true);
    try {
      let projectId = id;
      if (isEdit) {
        await api.put(`/projects/${id}`, payload);
        toast.success('Project updated successfully.');
      } else {
        const { data } = await api.post('/projects', payload);
        projectId = data.project._id;
        toast.success('Project published successfully!');
      }

      if (imageFile && projectId) {
        const fd = new FormData();
        fd.append('image', imageFile);
        await api.post(`/projects/${projectId}/image`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      navigate(`/projects/${projectId}`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to save project.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading project details..." />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to={isEdit ? `/projects/${id}` : '/my-projects'}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-800">
          {isEdit ? 'Edit Project' : 'Publish a New Project'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Define your project scope, required skills, and team roles to attract the right teammates.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-6 p-6 sm:p-8">
        <div>
          <label className="label-text">Project Title</label>
          <input
            type="text"
            required
            minLength={3}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., AI Study Planner for Engineering Students"
            className="input-field"
          />
        </div>

        <div>
          <label className="label-text">Project Description</label>
          <textarea
            rows={4}
            required
            minLength={15}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the problem you are solving, key features, goals, and expected timeline..."
            className="input-field"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="label-text">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-field"
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Team Size ({minTeamSize}–20)</label>
            <div className="flex items-center overflow-hidden rounded-xl border border-white/15 bg-obsidian-900 focus-within:border-sunlight-400/80 focus-within:ring-2 focus-within:ring-sunlight-400/20">
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    teamSize: Math.max(minTeamSize, (parseInt(prev.teamSize, 10) || minTeamSize) - 1),
                  }))
                }
                disabled={(parseInt(form.teamSize, 10) || minTeamSize) <= minTeamSize}
                aria-label="Decrease team size"
                className="flex h-10 w-10 shrink-0 items-center justify-center text-zinc-300 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="text"
                inputMode="numeric"
                value={form.teamSize}
                onChange={(e) => {
                  const digits = e.target.value.replace(/[^0-9]/g, '');
                  if (digits === '') {
                    setForm({ ...form, teamSize: '' });
                  } else {
                    const num = Math.min(20, parseInt(digits, 10));
                    setForm({ ...form, teamSize: num });
                  }
                }}
                onBlur={() =>
                  setForm((prev) => ({ ...prev, teamSize: clampTeamSize(prev.teamSize) }))
                }
                aria-label="Team size"
                className="w-full bg-transparent py-2 text-center text-sm font-semibold text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    teamSize: Math.min(20, (parseInt(prev.teamSize, 10) || minTeamSize) + 1),
                  }))
                }
                disabled={(parseInt(form.teamSize, 10) || minTeamSize) >= 20}
                aria-label="Increase team size"
                className="flex h-10 w-10 shrink-0 items-center justify-center text-zinc-300 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-[11px] text-zinc-500">Includes you as Team Leader</p>
          </div>
          <div>
            <label className="label-text">Application Deadline</label>
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        {isEdit && (
          <div>
            <label className="label-text">Project Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="input-field sm:w-56"
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Required Skills */}
        <div>
          <label className="label-text">Required Technical Skills</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder="Type a skill (e.g., React.js, Node.js, MongoDB) and click Add"
              className="input-field flex-1"
            />
            <button type="button" onClick={addSkill} className="btn-secondary">
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {form.requiredSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-full bg-electric-50 px-3 py-1 text-xs font-medium text-electric-700"
              >
                {skill}
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      requiredSkills: prev.requiredSkills.filter((s) => s !== skill),
                    }))
                  }
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Required Roles */}
        <div>
          <label className="label-text">Required Team Roles</label>
          <div className="flex gap-2">
            <select
              value={roleInput}
              onChange={(e) => {
                if (e.target.value) addRole(e.target.value);
              }}
              className="input-field flex-1"
            >
              <option value="">Quick-add a standard role...</option>
              {TEAM_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {form.requiredRoles.map((role) => (
              <span
                key={role}
                className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700"
              >
                {role}
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      requiredRoles: prev.requiredRoles.filter((r) => r !== role),
                    }))
                  }
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Project Cover Image */}
        <div>
          <label className="label-text">Project Cover Image (Optional)</label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm text-slate-600 transition hover:border-electric-400 hover:bg-electric-50/30">
            <Upload className="h-4 w-4 text-electric-600" />
            <span>{imageFile ? imageFile.name : 'Click to select PNG, JPG, or WEBP (max 5MB)'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <Link to="/my-projects" className="btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : isEdit ? 'Update Project' : 'Publish Project'}
          </button>
        </div>
      </form>
    </div>
  );
}
