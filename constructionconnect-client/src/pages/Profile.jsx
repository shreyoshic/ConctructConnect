
import { useEffect, useState } from 'react';
import API_BASE_URL from '../api/api';

const API = `${API_BASE_URL}/api`;

function Profile() {
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [profile, setProfile] = useState({
    name: '',
    role: '',
    email: '',
    phone: '',
    location: '',
    experience_years: 0,
    qualifications: '',
    specialisation: '',
    availability: 'available',
    skills: '',
    bio: ''
  });

  const token = localStorage.getItem('token');

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch(`${API}/profiles/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Could not load profile');
        }

        setProfile({
          name: data.name || '',
          role: data.role || '',
          email: data.email || '',
          phone: data.phone || '',
          location: data.location || '',
          experience_years: data.experience_years ?? 0,
          qualifications: data.qualifications || '',
          specialisation: data.specialisation || '',
          availability: data.availability || 'available',
          skills: data.skills || '',
          bio: data.bio || ''
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleChange(event) {
    setProfile({
      ...profile,
      [event.target.name]: event.target.value
    });
  }

  async function handleSave(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API}/profiles/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          location: profile.location,
          experience_years: Number(profile.experience_years),
          qualifications: profile.qualifications,
          specialisation: profile.specialisation,
          availability: profile.availability,
          bio: profile.bio
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not update profile');
      }

      const skills = profile.skills
        .split(',')
        .map(skill => skill.trim())
        .filter(Boolean);

      const skillResponse = await fetch(`${API}/profiles/me/skills`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ skills })
      });

      const skillData = await skillResponse.json();

      if (!skillResponse.ok) {
        throw new Error(skillData.message || 'Could not update skills');
      }

      setSuccess('Profile updated successfully!');
      setEditing(false);
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <div className="profile-page"><p>Loading profile...</p></div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {profile.name.charAt(0)}
          </div>

          <div>
            <h1>{profile.name}</h1>
            <p>{profile.role}</p>
            <p>{profile.location || 'Location not added'}</p>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}
        {success && <p>{success}</p>}

        <form onSubmit={handleSave}>
          {[
            ['name', 'Full Name'],
            ['role', 'Role'],
            ['email', 'Email Address'],
            ['phone', 'Phone Number'],
            ['location', 'Location'],
            ['experience_years', 'Experience (Years)'],
            ['qualifications', 'Qualifications'],
            ['specialisation', 'Specialisation'],
            ['skills', 'Skills'],
            ['bio', 'About Me']
          ].map(([field, label]) => (
            <div className="profile-field" key={field}>
              <label>{label}</label>

              {editing && !['name', 'role', 'email', 'phone'].includes(field) ? (
                <input
                  name={field}
                  type={field === 'experience_years' ? 'number' : 'text'}
                  min={field === 'experience_years' ? '0' : undefined}
                  value={profile[field]}
                  onChange={handleChange}
                />
              ) : (
                <p>
                  {field === 'skills'
                    ? profile.skills || 'Enter skills when editing'
                    : profile[field] || 'Not specified'}
                </p>
              )}
            </div>
          ))}

          <div className="profile-field">
            <label>Availability</label>

            {editing ? (
              <select
                name="availability"
                value={profile.availability}
                onChange={handleChange}
              >
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="unavailable">Unavailable</option>
              </select>
            ) : (
              <p>{profile.availability}</p>
            )}
          </div>

          {editing ? (
            <div className="profile-actions">
              <button type="submit">Save Changes</button>

              <button
                type="button"
                className="cancel-btn"
                onClick={() => window.location.reload()}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
  setEditing(true);
}}
            >
              Edit Profile
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

export default Profile;
