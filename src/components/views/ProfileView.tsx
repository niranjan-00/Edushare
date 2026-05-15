'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Pencil,
  Save,
  X,
  Mail,
  Calendar,
  Upload,
  Shield,
  User,
} from 'lucide-react';
import { getInitials } from '@/lib/helpers';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function ProfileView() {
  const { user, setUser } = useAppStore();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    bio: user?.bio || '',
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = await api.updateProfile(form);
      setUser(data.user);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Profile</h1>
        <p className="text-muted-foreground text-sm">Manage your account information</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardContent className="p-6">
            {/* Avatar Section */}
            <div className="flex items-center gap-4 mb-6">
              <div className="relative group">
                <Avatar className="size-20 border-2 border-teal-200 dark:border-teal-800">
                  <AvatarImage src={user.avatarUrl || undefined} />
                  <AvatarFallback className="bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-xl font-bold">
                    {getInitials(user.fullName || user.username)}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">{user.fullName || user.username}</h2>
                <p className="text-muted-foreground">@{user.username}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="capitalize">{user.role}</Badge>
                  {user.isVerified && <Badge className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300">Verified</Badge>}
                </div>
              </div>
            </div>

            <Separator className="mb-6" />

            {editing ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    rows={3}
                    placeholder="Tell us about yourself..."
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSave} className="bg-teal-600 hover:bg-teal-700 text-white" disabled={saving}>
                    <Save className="size-4" /> {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button variant="outline" onClick={() => setEditing(false)}>
                    <X className="size-4" /> Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="size-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Full Name</p>
                      <p className="font-medium">{user.fullName || 'Not set'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="size-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Email</p>
                      <p className="font-medium">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="size-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Member Since</p>
                      <p className="font-medium">{format(new Date(user.createdAt), 'MMM d, yyyy')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Shield className="size-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Role</p>
                      <p className="font-medium capitalize">{user.role}</p>
                    </div>
                  </div>
                </div>

                {user.bio && (
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Bio</p>
                    <p className="text-sm leading-relaxed">{user.bio}</p>
                  </div>
                )}

                <Button variant="outline" onClick={() => {
                  setForm({ fullName: user.fullName || '', email: user.email, bio: user.bio || '' });
                  setEditing(true);
                }}>
                  <Pencil className="size-4" /> Edit Profile
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Account Stats */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Account Stats</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                <Upload className="size-3.5" />
              </div>
              <p className="text-lg font-bold text-foreground">—</p>
              <p className="text-xs text-muted-foreground">Uploads</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                <Calendar className="size-3.5" />
              </div>
              <p className="text-lg font-bold text-foreground">{format(new Date(user.createdAt), 'MMM yyyy')}</p>
              <p className="text-xs text-muted-foreground">Joined</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                <Shield className="size-3.5" />
              </div>
              <p className="text-lg font-bold text-foreground capitalize">{user.role}</p>
              <p className="text-xs text-muted-foreground">Role</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
