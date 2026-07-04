import { useState, useEffect } from 'react';
import api from '../api/axios';
import './Profile.css';

interface Resume {
  _id: string;
  originalName: string;
  score: number;
  aiAnalysis: string;
  createdAt: string;
}

interface UserProfile {
  name: string;
  phone: string;
  skills: string[];
  experience: { title: string; company: string; duration: string }[];
  education: { degree: string; institution: string; year: string }[];
  targetRole: string;
  bio: string;
  linkedin: string;
  github: string;
  avatar: string;
}

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    phone: '',
    skills: [],
    experience: [],
    education: [],
    targetRole: '',
    bio: '',
    linkedin: '',
    github: '',
    avatar: '',
  });

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
  
  // Input helpers
  const [skillInput, setSkillInput] = useState<string>('');
  const [newExp, setNewExp] = useState({ title: '', company: '', duration: '' });
  const [newEdu, setNewEdu] = useState({ degree: '', institution: '', year: '' });
  
  // UI states
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'resume'>('profile');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchProfileAndResumes();
  }, []);

  const fetchProfileAndResumes = async () => {
    try {
      setLoading(true);
      setError(null);
      const profRes = await api.get('/profile');
      setProfile({
        name: profRes.data.name || '',
        phone: profRes.data.phone || '',
        skills: profRes.data.skills || [],
        experience: profRes.data.experience || [],
        education: profRes.data.education || [],
        targetRole: profRes.data.targetRole || '',
        bio: profRes.data.bio || '',
        linkedin: profRes.data.linkedin || '',
        github: profRes.data.github || '',
        avatar: profRes.data.avatar || '',
      });

      const resRes = await api.get('/resume');
      setResumes(resRes.data || []);
      if (resRes.data?.length > 0) {
        setSelectedResume(resRes.data[0]);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load profile details.');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await api.put('/profile', profile);
      setSuccess('Profile updated successfully!');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  // Skills
  const handleAddSkill = () => {
    if (!skillInput.trim()) return;
    if (!profile.skills.includes(skillInput.trim())) {
      setProfile({ ...profile, skills: [...profile.skills, skillInput.trim()] });
    }
    setSkillInput('');
  };

  const handleRemoveSkill = (skill: string) => {
    setProfile({ ...profile, skills: profile.skills.filter(s => s !== skill) });
  };

  // Experience
  const handleAddExp = () => {
    if (!newExp.title || !newExp.company) return;
    setProfile({ ...profile, experience: [...profile.experience, newExp] });
    setNewExp({ title: '', company: '', duration: '' });
  };

  const handleRemoveExp = (index: number) => {
    setProfile({ ...profile, experience: profile.experience.filter((_, i) => i !== index) });
  };

  // Education
  const handleAddEdu = () => {
    if (!newEdu.degree || !newEdu.institution) return;
    setProfile({ ...profile, education: [...profile.education, newEdu] });
    setNewEdu({ degree: '', institution: '', year: '' });
  };

  const handleRemoveEdu = (index: number) => {
    setProfile({ ...profile, education: profile.education.filter((_, i) => i !== index) });
  };

  // Resume Upload
  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploading(true);
    setError(null);
    setSuccess(null);
    
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const { data } = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResumes([data, ...resumes]);
      setSelectedResume(data);
      setSuccess('Resume analyzed successfully! View the score report.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to analyze resume.');
    } finally {
      setUploading(false);
    }
  };

  const handleResumeDelete = async (resumeId: string) => {
    if (!confirm('Are you sure you want to delete this resume entry?')) return;
    try {
      await api.delete(`/resume/${resumeId}`);
      const updated = resumes.filter(r => r._id !== resumeId);
      setResumes(updated);
      if (selectedResume?._id === resumeId) {
        setSelectedResume(updated.length > 0 ? updated[0] : null);
      }
    } catch (err: any) {
      alert('Failed to delete resume.');
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <span className="spinner-lg" />
        <p>Retrieving secure profile credentials...</p>
      </div>
    );
  }

  return (
    <div className="profile-page animate-fade-in">
      <div className="page-header">
        <h1>Profile & Credentials</h1>
        <p>Manage your professional background details. Upload your resume for automated ATS analyzer scanning.</p>
      </div>

      {error && <div className="setup-error">{error}</div>}
      {success && <div className="setup-success">{success}</div>}

      <div className="profile-layout-container">
        {/* Left column: Sidebar controls */}
        <div className="profile-nav-sidebar flex-col">
          <div className="glass-card profile-info-card text-center">
            <div className="profile-avatar-circle">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <h3>{profile.name}</h3>
            <p className="user-role-label">{profile.targetRole || 'Software Professional'}</p>
          </div>

          <div className="glass-card profile-menu-card">
            <button
              className={`profile-menu-btn ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              👤 Professional Bio
            </button>
            <button
              className={`profile-menu-btn ${activeTab === 'resume' ? 'active' : ''}`}
              onClick={() => setActiveTab('resume')}
            >
              📄 ATS Resume Analysis
            </button>
          </div>
        </div>

        {/* Right column: Form details */}
        <div className="profile-form-area flex-col">
          {/* Tab 1: Bio Form */}
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSave} className="glass-card profile-settings-form">
              <h3>Bio Configurations</h3>
              <hr className="divider" />
              
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Connection</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. +1 555-0199"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Target Role</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Senior Frontend Developer"
                    value={profile.targetRole}
                    onChange={(e) => setProfile({ ...profile, targetRole: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Avatar Seed</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. developer_avatar"
                    value={profile.avatar}
                    onChange={(e) => setProfile({ ...profile, avatar: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Professional Summary (Bio)</label>
                <textarea
                  className="form-input text-area-summary"
                  placeholder="Tell us about your tech stack, years of experience, and what makes you standout."
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">LinkedIn profile</label>
                  <input
                    type="url"
                    className="form-input"
                    placeholder="https://linkedin.com/in/username"
                    value={profile.linkedin}
                    onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">GitHub profile</label>
                  <input
                    type="url"
                    className="form-input"
                    placeholder="https://github.com/username"
                    value={profile.github}
                    onChange={(e) => setProfile({ ...profile, github: e.target.value })}
                  />
                </div>
              </div>

              {/* Skills Tags Setup */}
              <div className="form-group">
                <label className="form-label">Skills Stack</label>
                <div className="skill-input-row">
                  <input
                    type="text"
                    className="form-input skill-input-box"
                    placeholder="Add a skill, e.g. Kubernetes"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                  />
                  <button type="button" className="btn btn-secondary" onClick={handleAddSkill}>
                    Add
                  </button>
                </div>
                <div className="tags-flex-container">
                  {profile.skills.map((skill) => (
                    <span key={skill} className="skill-tag-item">
                      {skill}
                      <button type="button" className="remove-tag-btn" onClick={() => handleRemoveSkill(skill)}>
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Experience Log */}
              <div className="form-group">
                <label className="form-label">Experience</label>
                <div className="experience-list-box">
                  {profile.experience.map((exp, idx) => (
                    <div className="history-row-item" key={idx}>
                      <div>
                        <strong>{exp.title}</strong> at <span>{exp.company}</span>
                        <p>{exp.duration}</p>
                      </div>
                      <button type="button" className="remove-history-btn" onClick={() => handleRemoveExp(idx)}>
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="history-adder-row">
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Job Title"
                    value={newExp.title}
                    onChange={(e) => setNewExp({ ...newExp, title: e.target.value })}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Company"
                    value={newExp.company}
                    onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Duration"
                    value={newExp.duration}
                    onChange={(e) => setNewExp({ ...newExp, duration: e.target.value })}
                  />
                  <button type="button" className="btn btn-secondary" onClick={handleAddExp}>
                    + Add Experience
                  </button>
                </div>
              </div>

              {/* Education Log */}
              <div className="form-group">
                <label className="form-label">Education</label>
                <div className="experience-list-box">
                  {profile.education.map((edu, idx) => (
                    <div className="history-row-item" key={idx}>
                      <div>
                        <strong>{edu.degree}</strong> from <span>{edu.institution}</span>
                        <p>Class of {edu.year}</p>
                      </div>
                      <button type="button" className="remove-history-btn" onClick={() => handleRemoveEdu(idx)}>
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="history-adder-row">
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Degree"
                    value={newEdu.degree}
                    onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Institution"
                    value={newEdu.institution}
                    onChange={(e) => setNewEdu({ ...newEdu, institution: e.target.value })}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Year"
                    value={newEdu.year}
                    onChange={(e) => setNewEdu({ ...newEdu, year: e.target.value })}
                  />
                  <button type="button" className="btn btn-secondary" onClick={handleAddEdu}>
                    + Add Education
                  </button>
                </div>
              </div>

              <div className="form-actions-align">
                <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
                  {saving ? <span className="spinner-sm" /> : 'Save Profiles & Sync'}
                </button>
              </div>
            </form>
          )}

          {/* Tab 2: Resume Upload & Analysis */}
          {activeTab === 'resume' && (
            <div className="glass-card resume-management-card">
              <h3>Secure Resume Vault</h3>
              <p className="card-subtitle">Upload your CV in PDF/DOCX format to run automated AI scoring evaluations.</p>
              
              <div className="resume-split-view">
                {/* Left Side: Upload & List */}
                <div className="resume-left-col flex-col">
                  {/* File Dropzone */}
                  <div className="file-dropzone-box">
                    <input
                      type="file"
                      id="resume-file-picker"
                      accept=".pdf,.docx,.doc,.txt"
                      onChange={handleResumeUpload}
                      disabled={uploading}
                    />
                    <label htmlFor="resume-file-picker" className="dropzone-label">
                      {uploading ? (
                        <>
                          <div className="spinner-md" />
                          <p>Scanning CV credentials with AI...</p>
                        </>
                      ) : (
                        <>
                          <span className="dropzone-icon">📤</span>
                          <strong>Upload New Resume</strong>
                          <p>Support formats: PDF, DOCX (Max 5MB)</p>
                        </>
                      )}
                    </label>
                  </div>

                  {/* Resumes List */}
                  <div className="resumes-list-wrap">
                    <h4>Uploaded Resumes</h4>
                    {resumes.length === 0 ? (
                      <p className="no-resumes-text">No CVs on file. Upload a copy for analysis.</p>
                    ) : (
                      <div className="resumes-mini-cards">
                        {resumes.map((res) => (
                          <div
                            key={res._id}
                            className={`resume-mini-card ${selectedResume?._id === res._id ? 'active' : ''}`}
                            onClick={() => setSelectedResume(res)}
                          >
                            <div className="mini-card-text">
                              <h5>{res.originalName}</h5>
                              <span>{new Date(res.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="mini-card-actions">
                              <span className="badge badge-primary">{res.score}% Match</span>
                              <button
                                type="button"
                                className="delete-mini-btn"
                                onClick={(e) => { e.stopPropagation(); handleResumeDelete(res._id); }}
                              >
                                🗑
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side: AI Score Analysis report */}
                <div className="resume-right-col">
                  {selectedResume ? (
                    <div className="glass-card resume-analysis-report animate-fade-in">
                      <div className="report-header">
                        <div>
                          <h4>ATS Scoring Metrics</h4>
                          <p>{selectedResume.originalName}</p>
                        </div>
                        <div className="report-score-gauge">
                          <h2>{selectedResume.score}%</h2>
                          <span>ATS optimization</span>
                        </div>
                      </div>
                      
                      <hr className="divider" />
                      
                      <div className="report-section">
                        <h5>AI Resume Analysis & Feedback</h5>
                        <p className="analysis-summary-text">{selectedResume.aiAnalysis}</p>
                      </div>

                      <div className="report-section">
                        <h5>Optimization Actions</h5>
                        <ul className="bullet-list-rec">
                          <li>Include specific, metrics-backed outcomes rather than passive descriptions.</li>
                          <li>Incorporate keywords like "infrastructure scaling", "RESTful API design", and "State Management".</li>
                          <li>Clean layout styles to ensure smooth ATS machine reading sweeps.</li>
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <div className="empty-report-state">
                      <div className="empty-report-icon">📄</div>
                      <h4>Select a resume</h4>
                      <p>Select an uploaded CV on the left to read its AI optimization profile score reports.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
