'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import type { StudyGroup, GroupMessage, GroupMember } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Send,
  Users,
  Lock,
  Copy,
  LogOut,
  User,
} from 'lucide-react';
import { getInitials } from '@/lib/helpers';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function GroupDetailView() {
  const { selectedGroupId, setView, user } = useAppStore();
  const [group, setGroup] = useState<StudyGroup | null>(null);
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedGroupId) return;
    setLoading(true);
    Promise.all([
      api.getGroup(selectedGroupId),
      api.getMessages(selectedGroupId),
    ]).then(([g, m]) => {
      setGroup(g as unknown as StudyGroup);
      setMessages(m as unknown as GroupMessage[]);
    }).catch(() => {
      setGroup(null);
    }).finally(() => setLoading(false));
  }, [selectedGroupId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedGroupId) return;
    setSending(true);
    try {
      const msg = await api.sendMessage(selectedGroupId, newMessage.trim());
      setMessages((prev) => [...prev, msg as unknown as GroupMessage]);
      setNewMessage('');
    } catch {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleLeave = async () => {
    if (!selectedGroupId) return;
    try {
      await api.leaveGroup(selectedGroupId);
      toast.success('Left group');
      setView('groups');
    } catch {
      toast.error('Failed to leave group');
    }
  };

  const copyInviteCode = () => {
    if (group?.inviteCode) {
      navigator.clipboard.writeText(group.inviteCode);
      toast.success('Invite code copied!');
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center">
        <h2 className="text-xl font-semibold mb-2">Group not found</h2>
        <Button onClick={() => setView('groups')} variant="outline">
          <ArrowLeft className="size-4" /> Back to Groups
        </Button>
      </div>
    );
  }

  const members = group.members || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      {/* Header */}
      <Button variant="ghost" onClick={() => setView('groups')} className="gap-2">
        <ArrowLeft className="size-4" /> Back to Groups
      </Button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold text-foreground">{group.name}</h1>
                  <Badge variant={group.isPrivate ? 'secondary' : 'outline'}>
                    {group.isPrivate ? <Lock className="size-3 mr-1" /> : <Users className="size-3 mr-1" />}
                    {group.isPrivate ? 'Private' : 'Public'}
                  </Badge>
                </div>
                <p className="text-muted-foreground text-sm mt-1">{group.description || 'No description'}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="size-3.5" /> {group.memberCount || members.length} members</span>
                  {group.inviteCode && (
                    <button onClick={copyInviteCode} className="flex items-center gap-1 text-teal-600 hover:underline">
                      <Copy className="size-3" /> Copy invite code
                    </button>
                  )}
                </div>
              </div>
              <Button variant="outline" className="text-red-500 hover:text-red-600" onClick={handleLeave}>
                <LogOut className="size-4" /> Leave Group
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Members sidebar */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2 p-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="size-4 text-teal-600" /> Members ({members.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <ScrollArea className="max-h-64 lg:max-h-96">
              <div className="space-y-2">
                {members.map((member) => (
                  <div key={member.id} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-muted/50">
                    <Avatar className="size-7">
                      <AvatarFallback className="text-xs bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300">
                        {getInitials(member.fullName || member.username || 'U')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{member.fullName || member.username}</p>
                    </div>
                    {member.role === 'admin' && <Badge variant="secondary" className="text-xs">Admin</Badge>}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="lg:col-span-3 flex flex-col">
          <CardHeader className="pb-2 p-4">
            <CardTitle className="text-sm">Chat</CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="p-4 flex-1">
            <ScrollArea className="h-[400px] lg:h-[500px]">
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Send className="size-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderId === user?.id;
                    const isSystem = msg.messageType === 'system';

                    if (isSystem) {
                      return (
                        <div key={msg.id} className="text-center text-xs text-muted-foreground py-2">
                          {msg.message}
                        </div>
                      );
                    }

                    return (
                      <div key={msg.id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
                        <Avatar className="size-8 shrink-0">
                          <AvatarFallback className="text-xs bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300">
                            {getInitials(msg.username || 'U')}
                          </AvatarFallback>
                        </Avatar>
                        <div className={`max-w-[75%] ${isMe ? 'text-right' : ''}`}>
                          <p className="text-xs text-muted-foreground mb-1">
                            {msg.username} · {format(new Date(msg.createdAt), 'h:mm a')}
                          </p>
                          <div className={`inline-block rounded-xl px-3 py-2 text-sm ${
                            isMe
                              ? 'bg-teal-600 text-white'
                              : 'bg-muted text-foreground'
                          }`}>
                            {msg.message}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
          </CardContent>
          <div className="p-4 pt-0">
            <form
              className="flex gap-2"
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            >
              <Input
                placeholder="Type a message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                disabled={sending}
              />
              <Button type="submit" className="bg-teal-600 hover:bg-teal-700 text-white" disabled={sending || !newMessage.trim()}>
                <Send className="size-4" />
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
