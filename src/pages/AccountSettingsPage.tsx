import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { extractApiError } from '../utils/formatters';
import { Button, InlineAlert, PageHeader, Surface } from '../components/ui';

export function AccountSettingsPage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const payload: { name: string; currentPassword?: string; newPassword?: string } = {
        name: name.trim(),
      };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }
      const res = await api.put('/users/profile', payload);
      refreshUser(res.data.user);
      setCurrentPassword('');
      setNewPassword('');
      setSuccess('Account details updated.');
    } catch (err) {
      setError(extractApiError(err, 'Unable to update account settings.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Account Settings"
        description="Update your display name or rotate your sign-in password."
      />

      {error && <InlineAlert type="error" message={error} />}
      {success && <InlineAlert type="success" message={success} />}

      <Surface className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="acc-email" className="block text-sm font-medium text-slate-700 mb-1">
              Email address
            </label>
            <input
              id="acc-email"
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 text-slate-500"
            />
          </div>

          <div>
            <label htmlFor="acc-name" className="block text-sm font-medium text-slate-700 mb-1">
              Full name
            </label>
            <input
              id="acc-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-4">
            <p className="text-xs font-medium text-slate-500">
              Change Password (leave blank to keep current password)
            </p>
            <div>
              <label htmlFor="acc-cur" className="block text-sm font-medium text-slate-700 mb-1">
                Current password
              </label>
              <input
                id="acc-cur"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
            <div>
              <label htmlFor="acc-new" className="block text-sm font-medium text-slate-700 mb-1">
                New password (min 8 characters)
              </label>
              <input
                id="acc-new"
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </Surface>
    </div>
  );
}
