import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, ExternalLink, FileText, ImageIcon, Eye, X } from 'lucide-react';
import type { Certification } from '../types/portfolio';
import { resolveAssetUrl } from '../services/api';

interface Props {
  certifications: Certification[];
}

export function CertificationsSection({ certifications }: Props) {
  const [category, setCategory] = useState('All');
  const [previewCert, setPreviewCert] = useState<Certification | null>(null);

  const categories = useMemo(() => {
    return ['All', ...Array.from(new Set(certifications.map((c) => c.category)))];
  }, [certifications]);

  const filtered = useMemo(() => {
    if (category === 'All') return certifications;
    return certifications.filter((c) => c.category === category);
  }, [certifications, category]);

  return (
    <section
      id="certifications"
      className="py-20 border-t border-slate-200/70 dark:border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-electric-blue dark:text-electric-cyan">
              <BadgeCheck className="w-3.5 h-3.5" />
              Certifications Gallery
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-slate-900 dark:text-white">
              Verified Credentials &amp; Courses
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  category === cat
                    ? 'bg-gradient-to-r from-electric-blue to-electric-cyan text-white shadow-glow'
                    : 'glass-card text-slate-600 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((cert, idx) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-44 bg-gradient-to-br from-charcoal via-slate-900 to-obsidian relative flex items-center justify-center border-b border-white/10 overflow-hidden">
                  {cert.file_url ? (
                    cert.file_type === 'pdf' ||
                    cert.file_url.toLowerCase().endsWith('.pdf') ? (
                      <div className="flex flex-col items-center gap-2 text-electric-cyan">
                        <FileText className="w-12 h-12" />
                        <span className="text-xs font-mono uppercase tracking-wider">
                          PDF Certificate
                        </span>
                      </div>
                    ) : (
                      <img
                        src={resolveAssetUrl(cert.file_url)}
                        alt={cert.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-400 px-6 text-center">
                      <ImageIcon className="w-10 h-10 text-electric-blue/70" />
                      <span className="text-[11px] font-mono uppercase tracking-wider">
                        Certificate Preview Ready for Upload
                      </span>
                    </div>
                  )}

                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-mono bg-obsidian/85 text-electric-cyan border border-white/10">
                    {cert.category}
                  </span>
                </div>

                <div className="p-6 space-y-2.5">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {cert.title}
                  </h3>
                  <p className="text-xs font-medium text-electric-blue dark:text-electric-cyan">
                    {cert.issuing_organization}
                  </p>
                  {cert.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                      {cert.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="font-mono text-slate-500 dark:text-slate-400 space-y-0.5">
                  {cert.issue_date && <div>{cert.issue_date}</div>}
                  {cert.credential_id && <div>ID: {cert.credential_id}</div>}
                </div>

                <div className="flex items-center gap-2">
                  {cert.file_url && (
                    <button
                      type="button"
                      onClick={() => setPreviewCert(cert)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-electric-blue/15 text-electric-blue dark:text-electric-cyan font-semibold hover:bg-electric-blue/25 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                  )}
                  {cert.verification_url && (
                    <a
                      href={cert.verification_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg glass-card text-xs font-semibold hover:text-electric-cyan"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Verify
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Certificate Modal Preview */}
      {previewCert && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="bg-charcoal border border-white/15 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div>
                <h4 className="font-display font-semibold text-white text-sm">
                  {previewCert.title}
                </h4>
                <p className="text-xs text-slate-400">
                  {previewCert.issuing_organization}
                  {previewCert.credential_id ? ` • ID: ${previewCert.credential_id}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 flex items-center justify-center">
              {previewCert.file_type === 'pdf' ||
              previewCert.file_url.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={resolveAssetUrl(previewCert.file_url)}
                  title={previewCert.title}
                  className="w-full h-[72vh] rounded-lg bg-white"
                />
              ) : (
                <img
                  src={resolveAssetUrl(previewCert.file_url)}
                  alt={previewCert.title}
                  className="max-h-[75vh] w-auto rounded-lg object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
