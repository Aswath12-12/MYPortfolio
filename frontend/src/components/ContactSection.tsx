import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
  FileDown,
} from 'lucide-react';
import { publicApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import type { Profile, SocialLink } from '../types/portfolio';

interface Props {
  profile: Profile | null;
  socialLinks: SocialLink[];
}

export function ContactSection({ profile, socialLinks }: Props) {
  const { showToast } = useToast();
  const formLoadedAt = useRef<number>(Date.now());

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState(''); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const hasContactDetails = Boolean(
    profile?.email?.trim() ||
      profile?.phone?.trim() ||
      profile?.location?.trim() ||
      socialLinks.length > 0 ||
      profile?.resume_url
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast('Please enter your name (at least 2 characters).', 'error');
      return;
    }
    if (!email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    if (subject.trim().length < 3) {
      showToast('Please enter a subject (at least 3 characters).', 'error');
      return;
    }
    if (message.trim().length < 10) {
      showToast('Please enter a message (at least 10 characters).', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await publicApi.submitContact({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        website: websiteTrap,
        formLoadedAt: formLoadedAt.current,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast(res.message, 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to send message.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-20 border-t border-slate-200/70 dark:border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-electric-blue dark:text-electric-cyan">
            <Mail className="w-3.5 h-3.5" />
            Get In Touch
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-slate-900 dark:text-white">
            Contact &amp; Collaborations
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Have a project idea, collaboration, or opportunity? Send a direct message — every submission is stored securely for review.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Contact Details Panel */}
          <div className="lg:col-span-5 space-y-5">
            <div className="glass-card rounded-2xl p-6 sm:p-7 space-y-5">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Direct Channels
              </h3>

              {!hasContactDetails ? (
                <div className="rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 p-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Contact channels (email, phone, LinkedIn, GitHub, and resume) will appear here once configured in the Admin Dashboard. Please use the contact form to send a message directly.
                </div>
              ) : (
                <div className="space-y-4 text-sm">
                  {profile?.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="flex items-center gap-3 p-3 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:border-electric-blue/40 border border-transparent transition-colors"
                    >
                      <Mail className="w-4 h-4 text-electric-cyan shrink-0" />
                      <span className="truncate">{profile.email}</span>
                    </a>
                  )}
                  {profile?.phone && (
                    <a
                      href={`tel:${profile.phone}`}
                      className="flex items-center gap-3 p-3 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-transparent"
                    >
                      <Phone className="w-4 h-4 text-electric-blue shrink-0" />
                      <span>{profile.phone}</span>
                    </a>
                  )}
                  {profile?.location && (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-100/80 dark:bg-white/5">
                      <MapPin className="w-4 h-4 text-electric-violet shrink-0" />
                      <span>{profile.location}</span>
                    </div>
                  )}

                  {socialLinks.length > 0 && (
                    <div className="pt-2 space-y-2">
                      <p className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Social Profiles
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {socialLinks.map((link) => (
                          <a
                            key={link.id}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-card text-xs font-semibold hover:text-electric-cyan"
                          >
                            <span>{link.label}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {profile?.resume_url && (
                    <a
                      href={profile.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-electric-blue/15 text-electric-blue dark:text-electric-cyan font-semibold text-xs hover:bg-electric-blue/25 transition-colors"
                    >
                      <FileDown className="w-4 h-4" />
                      Download Resume PDF
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="glass-card rounded-2xl p-6 sm:p-8 space-y-5"
            >
              {/* Honeypot anti-spam field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteTrap}
                  onChange={(e) => setWebsiteTrap(e.target.value)}
                />
              </div>

              {submitted && (
                <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-200 text-sm">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />
                  <div>
                    <p className="font-semibold">Message delivered successfully!</p>
                    <p className="text-xs opacity-90 mt-0.5">
                      Thank you for reaching out. Your message is now in the admin inbox.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-obsidian/60 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-electric-cyan"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-obsidian/60 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-electric-cyan"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Project collaboration, internship, or inquiry"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-obsidian/60 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-electric-cyan"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-100/80 dark:bg-obsidian/60 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-electric-cyan resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white font-semibold text-sm shadow-glow hover:opacity-95 disabled:opacity-60 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
