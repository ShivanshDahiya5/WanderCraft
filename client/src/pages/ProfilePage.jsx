import { useState } from 'react';
import { User, Shield, Plus, Trash2, Save } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { authService } from '../services/authService.js';

export const ProfilePage = () => {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.profile?.phone || '');
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [companyName, setCompanyName] = useState(user?.profile?.companyName || '');
  const [travelStyle, setTravelStyle] = useState(
    user?.profile?.preferences?.travelStyle || 'Mid-Range'
  );
  const [interestsText, setInterestsText] = useState(
    (user?.profile?.preferences?.interests || []).join(', ')
  );
  const [dietaryNotes, setDietaryNotes] = useState(
    user?.profile?.preferences?.dietaryNotes || ''
  );
  const [savedTravellers, setSavedTravellers] = useState(
    user?.profile?.savedTravellers || []
  );

  const [newCompanion, setNewCompanion] = useState({
    name: '',
    age: '',
    relation: '',
    nationality: '',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  const handleAddCompanion = () => {
    if (!newCompanion.name.trim()) return;
    setSavedTravellers((prev) => [
      ...prev,
      {
        name: newCompanion.name.trim(),
        age: newCompanion.age ? Number(newCompanion.age) : undefined,
        relation: newCompanion.relation.trim(),
        nationality: newCompanion.nationality.trim(),
      },
    ]);
    setNewCompanion({ name: '', age: '', relation: '', nationality: '' });
  };

  const handleRemoveCompanion = (idx) => {
    setSavedTravellers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const interests = interestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await authService.updateProfile({
        name,
        profile: {
          phone,
          bio,
          companyName,
          preferences: {
            travelStyle,
            interests,
            dietaryNotes,
          },
          savedTravellers,
        },
      });
      updateUserState(res.user);
      showToast('Profile and preferences saved!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPass(true);
    try {
      const res = await authService.changePassword(passwords);
      showToast(res.message, 'success');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          Profile & Settings
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage your contact details, travel preferences, and saved co-travellers.
        </p>
      </div>

      <form
        onSubmit={handleProfileSave}
        className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-6"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-semibold text-lg text-slate-900">Personal Details</h2>
            <p className="text-xs text-slate-500">
              Account Email: {user?.email} · Role: {user?.role}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Phone Number
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 0100"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        {user?.role === 'provider' && (
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Partner / Agency Name
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Bio
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell partners or fellow travellers about your travel style..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        {user?.role === 'traveller' && (
          <>
            <div className="pt-4 border-t border-stone-100 space-y-4">
              <h3 className="font-semibold text-slate-900">Travel Preferences</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Preferred Travel Style
                  </label>
                  <select
                    value={travelStyle}
                    onChange={(e) => setTravelStyle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    {['Budget', 'Mid-Range', 'Luxury', 'Adventure', 'Cultural', 'Relaxed'].map(
                      (style) => (
                        <option key={style} value={style}>
                          {style}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Dietary Notes
                  </label>
                  <input
                    type="text"
                    value={dietaryNotes}
                    onChange={(e) => setDietaryNotes(e.target.value)}
                    placeholder="e.g. Vegetarian, Gluten-free"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Interests (comma-separated)
                </label>
                <input
                  type="text"
                  value={interestsText}
                  onChange={(e) => setInterestsText(e.target.value)}
                  placeholder="Trekking, Local Cuisine, Photography, Museums"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-stone-100 space-y-4">
              <h3 className="font-semibold text-slate-900">Saved Co-Travellers</h3>
              {savedTravellers.length > 0 && (
                <div className="space-y-2">
                  {savedTravellers.map((comp, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                    >
                      <div>
                        <span className="font-semibold text-slate-800">{comp.name}</span>
                        <span className="text-slate-500 text-xs ml-2">
                          {[
                            comp.relation,
                            comp.age ? `Age ${comp.age}` : null,
                            comp.nationality,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveCompanion(idx)}
                        className="text-rose-500 hover:text-rose-700 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                <input
                  type="text"
                  placeholder="Companion name"
                  value={newCompanion.name}
                  onChange={(e) =>
                    setNewCompanion((c) => ({ ...c, name: e.target.value }))
                  }
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                <input
                  type="text"
                  placeholder="Relation"
                  value={newCompanion.relation}
                  onChange={(e) =>
                    setNewCompanion((c) => ({ ...c, relation: e.target.value }))
                  }
                  className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                <input
                  type="number"
                  placeholder="Age"
                  value={newCompanion.age}
                  onChange={(e) =>
                    setNewCompanion((c) => ({ ...c, age: e.target.value }))
                  }
                  className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddCompanion}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-stone-800 hover:bg-slate-900 text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>
          </>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form
        onSubmit={handlePasswordChange}
        className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-3 pb-3 border-b border-stone-100">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <h2 className="font-semibold text-lg text-slate-900">Change Password</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords((p) => ({ ...p, currentPassword: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              New Password (min 6 chars)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords((p) => ({ ...p, newPassword: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPass}
            className="px-5 py-2.5 rounded-xl border border-stone-300 hover:bg-stone-100 text-slate-800 text-sm font-semibold disabled:opacity-50"
          >
            {savingPass ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
};
