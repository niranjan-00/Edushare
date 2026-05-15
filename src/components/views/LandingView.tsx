'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  BookOpen,
  Upload,
  Users,
  Sparkles,
  Star,
  MessageSquare,
  ArrowRight,
  Download,
  GraduationCap,
  Search,
  CheckCircle,
} from 'lucide-react';

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

interface Stats {
  totalResources: number;
  totalDownloads: number;
  activeUsers: number;
}

export default function LandingView() {
  const { setView } = useAppStore();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.getResourceStats().then((data: Record<string, unknown>) => {
      setStats({
        totalResources: (data.totalResources as number) || 0,
        totalDownloads: (data.totalDownloads as number) || 0,
        activeUsers: (data.activeUsers as number) || 0,
      });
    }).catch(() => {
      setStats({ totalResources: 156, totalDownloads: 2450, activeUsers: 89 });
    });
  }, []);

  const features = [
    { icon: Upload, title: 'Upload Resources', description: 'Share your notes, presentations, and study materials with the community.', color: 'text-teal-600 dark:text-teal-400 bg-teal-100 dark:bg-teal-900/30' },
    { icon: Users, title: 'Study Groups', description: 'Create or join study groups to collaborate and learn together effectively.', color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30' },
    { icon: Sparkles, title: 'AI-Powered Search', description: 'Find exactly what you need with intelligent search that understands your queries.', color: 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30' },
    { icon: Star, title: 'Smart Recommendations', description: 'Get personalized resource suggestions based on your interests and history.', color: 'text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-900/30' },
    { icon: MessageSquare, title: 'Peer Reviews', description: 'Rate and review resources to help others find the best study materials.', color: 'text-sky-600 dark:text-sky-400 bg-sky-100 dark:bg-sky-900/30' },
    { icon: BookOpen, title: 'Real-time Collaboration', description: 'Chat and share resources in real-time with your study group members.', color: 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30' },
  ];

  const steps = [
    { icon: GraduationCap, title: 'Sign Up', description: 'Create your free account and set up your academic profile in seconds.' },
    { icon: Upload, title: 'Upload & Share', description: 'Upload your study materials and share them with the EduShare community.' },
    { icon: Users, title: 'Learn Together', description: 'Join study groups, discover resources, and grow your knowledge.' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-teal-500 to-emerald-400 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djZoLTZ2LTZoNnptMC0zMHY2aC02VjRoNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="text-center"
          >
            <motion.h1 variants={fadeInUp} className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Share Knowledge,<br />Shape Futures
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-lg sm:text-xl text-teal-100 max-w-2xl mx-auto mb-10">
              EduShare is a collaborative platform where students share study materials, form study groups, and discover AI-powered resources — all in one place.
            </motion.p>
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-white text-teal-700 hover:bg-teal-50 font-semibold text-base px-8 h-12"
                onClick={() => setView('register')}
              >
                Get Started <ArrowRight className="ml-2 size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 text-white hover:bg-white/10 font-semibold text-base px-8 h-12"
                onClick={() => setView('resources')}
              >
                Browse Resources
              </Button>
            </motion.div>
          </motion.div>
        </div>

        {/* Wave separator */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white" className="dark:fill-gray-950" />
          </svg>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-12 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="grid grid-cols-3 gap-8 text-center"
          >
            {[
              { value: stats?.totalResources ?? '—', label: 'Resources Shared', icon: BookOpen },
              { value: stats?.totalDownloads ?? '—', label: 'Downloads', icon: Download },
              { value: stats?.activeUsers ?? '—', label: 'Active Users', icon: Users },
            ].map((stat) => (
              <motion.div key={stat.label} variants={fadeInUp} className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center mb-3">
                  <stat.icon className="size-5 text-teal-600 dark:text-teal-400" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Everything You Need to Excel
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful features designed to enhance your learning experience and help you collaborate with peers.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map((feature) => (
              <motion.div key={feature.title} variants={fadeInUp}>
                <Card className="h-full hover:shadow-lg transition-shadow duration-300 border-0 shadow-sm">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-4`}>
                      <feature.icon className="size-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              How It Works
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Get started in three simple steps and begin your learning journey.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {steps.map((step, index) => (
              <motion.div key={step.title} variants={fadeInUp} className="text-center">
                <div className="relative mx-auto w-20 h-20 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center mb-6">
                  <step.icon className="size-8 text-teal-600 dark:text-teal-400" />
                  <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-teal-600 text-white text-sm font-bold flex items-center justify-center">
                    {index + 1}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="py-20 bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-teal-950/20 dark:to-emerald-950/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={fadeInUp}
            className="text-center"
          >
            <div className="mb-8">
              <div className="flex justify-center gap-1 mb-6">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="size-6 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <blockquote className="text-xl sm:text-2xl font-medium text-foreground leading-relaxed italic">
                &ldquo;EduShare transformed my study habits. I found amazing resources for my courses and connected with peers who helped me ace my exams. It&apos;s the best academic platform I&apos;ve used!&rdquo;
              </blockquote>
              <div className="mt-8 flex items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-full bg-teal-200 dark:bg-teal-800 flex items-center justify-center text-teal-700 dark:text-teal-200 font-bold">
                  SK
                </div>
                <div className="text-left">
                  <div className="font-semibold text-foreground">Sarah Kim</div>
                  <div className="text-sm text-muted-foreground">Computer Science, Class of 2025</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
          >
            <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Ready to Start Learning?
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              Join thousands of students who are already sharing and discovering resources on EduShare.
            </motion.p>
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-teal-600 hover:bg-teal-700 text-white font-semibold text-base px-8 h-12"
                onClick={() => setView('register')}
              >
                Create Free Account <ArrowRight className="ml-2 size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/30 font-semibold text-base px-8 h-12"
                onClick={() => setView('login')}
              >
                Sign In
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
