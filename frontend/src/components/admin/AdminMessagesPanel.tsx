import { useEffect, useState } from 'react';
import { Archive, Check, Mail, MailOpen, Search, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { ContactMessage } from '../../types/portfolio';
import { ConfirmDialog } from './ConfirmDialog';

export function AdminMessagesPanel() {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const load = async () => {
    try {
      const res = await adminApi.getMessages({
        status: statusFilter,
        search,
      });
      setMessages(res.messages);
    } catch {
      showToast('Failed to load contact messages.', 'error');
    }
  };

  useEffect(() => {
    void load();
  }, [statusFilter, search]);

  const setStatus = async (id: number, status: 'unread' | 'read' | 'archived') => {
    try {
      const res = await adminApi.updateMessageStatus(id, status);
      setMessages((prev) => prev.map((m) => (m.id === id ? res.message : m)));
      if (selected?.id === id) setSelected(res.message);
      showToast(`Message marked as ${status}.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteMessage(deleteId);
      setMessages((prev) => prev.filter((m) => m.id !== deleteId));
      if (selected?.id === deleteId) setSelected(null);
      setDeleteId(null);
      showToast('Message deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Contact Messages Inbox
          </h2>
          <p className="text-sm text-slate-400">
            Review, search, archive, and manage messages submitted through your portfolio.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inbox..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'unread', 'read', 'archived'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize ${
              statusFilter === st
                ? 'bg-electric-blue text-white'
                : 'glass-card text-slate-300'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-400">
              No messages found.
            </div>
          ) : (
            messages.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setSelected(m);
                  if (m.status === 'unread') void setStatus(m.id, 'read');
                }}
                className={`w-full text-left glass-card rounded-xl p-4 space-y-1.5 transition-all ${
                  selected?.id === m.id ? 'border-electric-cyan' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-white truncate">
                    {m.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                      m.status === 'unread'
                        ? 'bg-amber-500/20 text-amber-300'
                        : m.status === 'archived'
                          ? 'bg-slate-600/30 text-slate-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <p className="text-xs text-electric-cyan truncate">{m.subject}</p>
                <p className="text-xs text-slate-400 line-clamp-2">{m.message}</p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <div className="glass-card rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-white">
                    {selected.subject}
                  </h3>
                  <p className="text-sm text-electric-cyan mt-1">
                    {selected.name} &lt;{selected.email}&gt;
                  </p>
                  <p className="text-xs font-mono text-slate-400 mt-1">
                    {new Date(selected.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {selected.status !== 'read' && (
                    <button
                      type="button"
                      onClick={() => setStatus(selected.id, 'read')}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-emerald-300"
                      title="Mark as Read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  {selected.status !== 'unread' && (
                    <button
                      type="button"
                      onClick={() => setStatus(selected.id, 'unread')}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-amber-300"
                      title="Mark as Unread"
                    >
                      <Mail className="w-4 h-4" />
                    </button>
                  )}
                  {selected.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => setStatus(selected.id, 'archived')}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
                      title="Archive"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteId(selected.id)}
                    className="p-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {selected.message}
              </p>

              <div className="pt-2">
                <a
                  href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-electric-blue text-white text-xs font-semibold"
                >
                  <MailOpen className="w-4 h-4" />
                  Reply via Email Client
                </a>
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-2xl p-12 text-center text-sm text-slate-400">
              Select a message from the left to read its full contents.
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Contact Message?"
        description="This message will be permanently deleted from the inbox."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
