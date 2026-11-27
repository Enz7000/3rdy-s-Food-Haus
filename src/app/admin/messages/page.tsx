'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useMessageStore } from '@/services/messages';
import { formatDate, formatTime } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/utils';
import { Mail, Trash2, Eye, Check, MessageSquare } from 'lucide-react';

export default function AdminMessagesPage() {
  const { messages, markAsRead, deleteMessage } = useMessageStore();
  const [selectedMessage, setSelectedMessage] = useState<typeof messages[0] | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const filteredMessages = useMemo(() => {
    if (filter === 'unread') return messages.filter((m) => !m.read);
    if (filter === 'read') return messages.filter((m) => m.read);
    return messages;
  }, [messages, filter]);

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Messages</h1>
          <p className="text-text-muted">Customer inquiries and contact form submissions</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={unreadCount > 0 ? 'warning' : 'default'}>{unreadCount} unread</Badge>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass p-4 rounded-xl border border-white/60 shadow-soft"
      >
        <div className="flex flex-wrap gap-2" role="tablist">
          {[
            { id: 'all', label: 'All' },
            { id: 'unread', label: 'Unread' },
            { id: 'read', label: 'Read' },
          ].map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium transition-all border border-transparent',
                filter === tab.id
                  ? 'bg-primary-50 text-primary-600 border-primary/20'
                  : 'text-text-muted hover:text-primary-600 hover:bg-white/50 hover:border-white/40'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {filteredMessages.length === 0 ? (
          <Card padding="lg" className="glass rounded-xl border border-white/60 shadow-soft text-center py-12">
            <MessageSquare className="h-16 w-16 text-text-muted/50 mx-auto mb-4" />
            <h2 className="font-display text-xl font-semibold text-ink mb-2">No Messages</h2>
            <p className="text-text-muted">{filter === 'all' ? 'No messages yet' : `No ${filter} messages`}</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredMessages.map((message, index) => (
              <MessageRow
                key={message.id}
                message={message}
                index={index}
                onView={() => setSelectedMessage(message)}
                onMarkRead={() => markAsRead(message.id)}
                onDelete={() => deleteMessage(message.id)}
              />
            ))}
          </div>
        )}
      </motion.div>

      <Modal
        isOpen={!!selectedMessage}
        onClose={() => setSelectedMessage(null)}
        title={selectedMessage ? `Message from ${selectedMessage.name}` : 'Message'}
        size="lg"
      >
        {selectedMessage && <MessageDetailModal message={selectedMessage} onMarkRead={() => markAsRead(selectedMessage.id)} />}
      </Modal>
    </div>
  );
}

function MessageRow({ message, index, onView, onMarkRead, onDelete }: { message: any; index: number; onView: any; onMarkRead: any; onDelete: any }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className={cn('glass rounded-xl border border-white/60 p-4 flex items-center justify-between gap-4 shadow-soft', !message.read && 'bg-white/20 border-primary/40')}
    >
      <div className="flex items-center gap-4 flex-1 min-w-0" onClick={onView}>
        {!message.read && (
          <div className="w-2 h-2 bg-primary-600 rounded-full flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <h3 className="font-medium text-text-secondary truncate">{message.name}</h3>
            <span className="text-sm text-text-muted">{message.email}</span>
            {!message.read && <Badge variant="warning" className="text-xs">Unread</Badge>}
          </div>
          <p className="text-sm text-text-muted truncate">{message.subject}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm text-text-muted">
        <span>{formatDate(message.createdAt)} at {formatTime(message.createdAt)}</span>
        {!message.read && (
          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onMarkRead(); }} className="p-2" aria-label="Mark as read">
            <Check className="h-4 w-4" />
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-2 text-error hover:bg-error/10" aria-label="Delete message">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}

function MessageDetailModal({ message, onMarkRead }: { message: any; onMarkRead: any }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-ink">{message.subject}</h3>
          <p className="text-sm text-text-muted">{message.name} • {message.email}</p>
        </div>
        {!message.read && (
          <Button variant="outline" size="sm" onClick={onMarkRead}>
            <Check className="h-4 w-4" />
            Mark as Read
          </Button>
        )}
      </div>

      <div className="p-4 rounded-xl border border-white/60 bg-white/30">
        <p className="text-text-secondary whitespace-pre-wrap">{message.message}</p>
      </div>

      <div className="pt-4 border-t border-white/40 flex items-center justify-between text-sm text-text-muted">
        <span>Received: {formatDate(message.createdAt)} at {formatTime(message.createdAt)}</span>
        <span>Message ID: {message.id.slice(0, 8)}...</span>
      </div>
    </div>
  );
}
