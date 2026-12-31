'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Briefcase, MapPin, Clock, ArrowRight, Sparkles, Heart, Zap, Globe, X, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

export default function CareersPage() {
  const positions = [
    {
      title: "Senior AI Engineer",
      department: "Engineering",
      location: "Remote (India)",
      type: "Full-time",
      desc: "Join our core team to build and train generative models for marketing and content creation."
    },
    {
      title: "Product Designer",
      department: "Design",
      location: "Bengaluru, India",
      type: "Full-time",
      desc: "Shape the future of our AI tools by crafting beautiful, intuitive, and highly functional interfaces."
    },
    {
      title: "Growth Marketing Manager",
      department: "Marketing",
      location: "Remote",
      type: "Full-time",
      desc: "Lead our user acquisition strategies and scale DhandaGrow to 100k+ active businesses."
    },
    {
      title: "Prompt Engineer",
      department: "AI Research",
      location: "Remote",
      type: "Contract",
      desc: "Design and optimize complex prompt architectures for our content generation engines."
    }
  ];

  const benefits = [
    { icon: <Globe />, title: "Work Anywhere", desc: "We are a remote-first company. Work from anywhere in the world." },
    { icon: <Heart />, title: "Health & Wellness", desc: "Comprehensive health coverage for you and your family." },
    { icon: <Zap />, title: "Continuous Learning", desc: "Annual budget for courses, books, and conferences." },
    { icon: <Sparkles />, title: "Latest Tech", desc: "Get the best hardware and software to do your best work." }
  ];

  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [portfolio, setPortfolio] = useState('');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const scrollToPositions = () => {
    document.getElementById('open-positions')?.scrollIntoView({ behavior: 'smooth' });
  };

  const openApplyModal = (roleTitle: string) => {
    setSelectedRole(roleTitle);
    setStatus('idle');
    setFeedback('');
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setStatus('error');
      setFeedback('Please enter your name, email, and phone number.');
      return;
    }
    try {
      setIsSubmitting(true);
      setStatus('idle');
      const res = await api.post('/api/v1/leads', {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: `Job Application: ${selectedRole}`,
        message: `Role: ${selectedRole}\nPortfolio/Resume: ${portfolio.trim() || 'Not provided'}\nNote: ${note.trim() || 'Applied from Careers page'}`,
        source: 'careers_page',
      });
      if (res.data?.success || res.status === 200 || res.status === 201) {
        setStatus('success');
        setFeedback('Application submitted successfully! We will contact you soon.');
        setName('');
        setEmail('');
        setPhone('');
        setPortfolio('');
        setNote('');
      } else {
        setStatus('error');
        setFeedback('Something went wrong. Please try again.');
      }
    } catch {
      setStatus('error');
      setFeedback('Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-white dark:bg-[#05050A] selection:bg-primary/30 selection:text-white">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-20 bg-[#f8f9fc] dark:bg-[#070B14] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-200/40 dark:bg-blue-600/20 blur-[120px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-200/40 dark:bg-indigo-600/20 blur-[120px] rounded-full pointer-events-none translate-y-1/2 -translate-x-1/3" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:border-indigo-500/30 dark:text-indigo-300 font-semibold text-sm mb-6">
            <Briefcase className="w-4 h-4" /> We&apos;re Hiring!
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-6 tracking-tight">
            Build the future of <br className="hidden md:block" /> AI with us.
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-medium mb-10">
            Join a passionate team dedicated to democratizing artificial intelligence for businesses around the globe.
          </p>
          <Button size="lg" onClick={scrollToPositions} className="h-14 px-8 rounded-full text-base shadow-lg shadow-indigo-500/25">
            View Open Positions
          </Button>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-24 bg-white dark:bg-[#0B0F19] relative border-t border-transparent dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight mb-4">Why join DhandaGrow?</h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg font-medium">We take care of our team so they can take care of our users.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((b, i) => (
              <div key={i} className="bg-[#f8f9fc] dark:bg-[#0E131F] rounded-3xl p-8 border border-slate-100 dark:border-white/10 text-center hover:-translate-y-2 transition-transform duration-300">
                <div className="w-14 h-14 rounded-2xl bg-white dark:bg-white/5 shadow-sm dark:shadow-none flex items-center justify-center mx-auto mb-6 text-indigo-600 dark:text-indigo-400">
                  {b.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{b.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section id="open-positions" className="py-24 bg-[#f8f9fc] dark:bg-[#070B14] relative border-t border-transparent dark:border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight mb-4">Open Positions</h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg font-medium">Find your next opportunity.</p>
          </div>

          <div className="space-y-6">
            {positions.map((pos, idx) => (
              <div
                key={idx}
                onClick={() => openApplyModal(pos.title)}
                className="bg-white dark:bg-[#0E131F] rounded-[32px] p-8 border border-slate-100 dark:border-white/10 shadow-xl shadow-slate-200/40 dark:shadow-none group hover:border-indigo-100 dark:hover:border-indigo-400/40 transition-colors cursor-pointer"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-3 mb-3 text-sm font-semibold">
                      <span className="text-indigo-600 dark:text-indigo-400">{pos.department}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {pos.location}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600 hidden sm:block" />
                      <span className="text-slate-500 dark:text-slate-400 hidden sm:flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {pos.type}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">{pos.title}</h3>
                    <p className="text-slate-600 dark:text-slate-300 font-medium">{pos.desc}</p>
                  </div>
                  <div className="shrink-0">
                    <Button
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        openApplyModal(pos.title);
                      }}
                      className="rounded-full text-slate-900 border-slate-200 dark:border-white/20 dark:text-slate-200 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all"
                    >
                      Apply Now <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {selectedRole && (
        <div className="fixed inset-0 z-50 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0E131F] dark:border dark:border-white/15 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl dark:shadow-none relative">
            <button
              onClick={() => setSelectedRole(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Apply for {selectedRole}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Fill in your details and our team will get back to you.</p>

            {status === 'success' ? (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <p className="font-semibold text-slate-900 dark:text-white">{feedback}</p>
                <Button onClick={() => setSelectedRole(null)} className="rounded-full mt-2">
                  Close
                </Button>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-4">
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  required
                />
                <input
                  type="email"
                  placeholder="Email Address *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  required
                />
                <input
                  type="tel"
                  placeholder="Phone Number *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  required
                />
                <input
                  type="url"
                  placeholder="LinkedIn / Portfolio / Resume Link"
                  value={portfolio}
                  onChange={(e) => setPortfolio(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <textarea
                  rows={3}
                  placeholder="Why are you a great fit for this role?"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full p-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
                {status === 'error' && <p className="text-sm text-red-600 dark:text-red-400">{feedback}</p>}
                <Button type="submit" disabled={isSubmitting} className="w-full h-11 rounded-full">
                  {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</> : 'Submit Application'}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}