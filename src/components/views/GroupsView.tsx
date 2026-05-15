'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import type { StudyGroup } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Users,
  Plus,
  Lock,
  Globe,
  LogOut,
  ArrowRight,
} from 'lucide-react';
import { toast } from 'sonner';

export default function GroupsView() {
  const { setView } = useAppStore();
  const [myGroups, setMyGroups] = useState<StudyGroup[]>([]);
  const [publicGroups, setPublicGroups] = useState<StudyGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: '', description: '', isPrivate: false, maxMembers: 50 });
  const [creating, setCreating] = useState(false);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const [my, pub] = await Promise.all([
        api.getGroups('my'),
        api.getGroups('public'),
      ]);
      setMyGroups(Array.isArray(my) ? (my as unknown as StudyGroup[]) : []);
      setPublicGroups(Array.isArray(pub) ? (pub as unknown as StudyGroup[]) : []);
    } catch {
      setMyGroups([]);
      setPublicGroups([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGroups(); }, []);

  const handleCreate = async () => {
    if (!newGroup.name.trim()) {
      toast.error('Group name is required');
      return;
    }
    setCreating(true);
    try {
      await api.createGroup(newGroup);
      toast.success('Group created!');
      setCreateOpen(false);
      setNewGroup({ name: '', description: '', isPrivate: false, maxMembers: 50 });
      fetchGroups();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create group');
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async (groupId: number) => {
    try {
      await api.joinGroup(groupId);
      toast.success('Joined group!');
      fetchGroups();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to join group');
    }
  };

  const handleLeave = async (groupId: number) => {
    try {
      await api.leaveGroup(groupId);
      toast.success('Left group');
      fetchGroups();
    } catch {
      toast.error('Failed to leave group');
    }
  };

  const renderGroupCard = (group: StudyGroup) => (
    <motion.div
      key={group.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="hover:shadow-md transition-shadow h-full">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">{group.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                {group.description || 'No description'}
              </p>
            </div>
            <Badge variant={group.isPrivate ? 'secondary' : 'outline'} className="ml-2 shrink-0">
              {group.isPrivate ? <Lock className="size-3 mr-1" /> : <Globe className="size-3 mr-1" />}
              {group.isPrivate ? 'Private' : 'Public'}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Users className="size-3.5" /> {group.memberCount || 0} members
            </span>
            <div className="flex gap-2">
              {group.isMember ? (
                <>
                  <Button size="sm" variant="outline" onClick={() => setView('group-detail', group.id)}>
                    Open <ArrowRight className="size-3 ml-1" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600" onClick={() => handleLeave(group.id)}>
                    <LogOut className="size-3.5" />
                  </Button>
                </>
              ) : (
                <Button size="sm" className="bg-teal-600 hover:bg-teal-700 text-white" onClick={() => handleJoin(group.id)}>
                  Join
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Study Groups</h1>
          <p className="text-muted-foreground text-sm">Collaborate with peers in study groups</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700 text-white">
              <Plus className="size-4" /> Create Group
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a Study Group</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="group-name">Group Name *</Label>
                <Input
                  id="group-name"
                  placeholder="e.g., CS 101 Study Group"
                  value={newGroup.name}
                  onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="group-desc">Description</Label>
                <Textarea
                  id="group-desc"
                  placeholder="What will your group study?"
                  value={newGroup.description}
                  onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="group-private">Private Group</Label>
                <Switch
                  id="group-private"
                  checked={newGroup.isPrivate}
                  onCheckedChange={(checked) => setNewGroup({ ...newGroup, isPrivate: checked })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="group-max">Max Members</Label>
                <Input
                  id="group-max"
                  type="number"
                  min={2}
                  max={100}
                  value={newGroup.maxMembers}
                  onChange={(e) => setNewGroup({ ...newGroup, maxMembers: parseInt(e.target.value) || 50 })}
                />
              </div>
              <Button onClick={handleCreate} className="w-full bg-teal-600 hover:bg-teal-700 text-white" disabled={creating}>
                {creating ? 'Creating...' : 'Create Group'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="my-groups">
        <TabsList>
          <TabsTrigger value="my-groups">My Groups</TabsTrigger>
          <TabsTrigger value="discover">Discover</TabsTrigger>
        </TabsList>

        <TabsContent value="my-groups" className="mt-4">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-40" />)}
            </div>
          ) : myGroups.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="size-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No groups yet</h3>
                <p className="text-muted-foreground text-sm mb-4">Create a group or discover one to join.</p>
                <Button className="bg-teal-600 hover:bg-teal-700 text-white" onClick={() => setCreateOpen(true)}>
                  <Plus className="size-4" /> Create Group
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {myGroups.map(renderGroupCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="discover" className="mt-4">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-40" />)}
            </div>
          ) : publicGroups.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="size-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No groups available</h3>
                <p className="text-muted-foreground text-sm">Be the first to create a study group!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {publicGroups.map(renderGroupCard)}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
