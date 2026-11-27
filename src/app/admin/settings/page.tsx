'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSettingsStore } from '@/services/settings';
import { useMenuStore } from '@/services/menu';
import { useOrderStore } from '@/services/orders';
import { useMessageStore } from '@/services/messages';
import { useAuthStore, useUserStore } from '@/services/auth';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Dropdown } from '@/components/ui/Dropdown';
import { Badge } from '@/components/ui/Badge';
import { Image } from '@/components/ui/Image';
import { cn } from '@/lib/utils';
import { Save, RotateCcw, Trash2, Download, Upload, Plus } from 'lucide-react';

const CATEGORIES = ['Sizzling', 'Noodles', 'Appetizers', 'Desserts', 'Mains', 'Drinks'];

export default function AdminSettingsPage() {
  const { settings, updateSettings } = useSettingsStore();
  const { dishes } = useMenuStore();
  const { orders } = useOrderStore();
  const { messages } = useMessageStore();
  const { users } = useUserStore();
  const [activeTab, setActiveTab] = useState<'business' | 'payment' | 'schedule' | 'content' | 'data'>('business');
  const [saving, setSaving] = useState(false);
  const [gcashQrPreview, setGcashQrPreview] = useState<string | null>(settings.gcashQrImage);
  const [mayaQrPreview, setMayaQrPreview] = useState<string | null>(settings.mayaQrImage);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setSaving(false);
    alert('Settings saved! (In production, this would persist to a database)');
  };

  const handleReset = () => {
    if (confirm('Reset all settings to defaults? This cannot be undone.')) {
      updateSettings({
        businessName: "3RDY'S Food House",
        tagline: 'Love at first Bite',
        phone: '09651948056',
        email: '3rdys@gmail.com',
        address: '24 C Guerrero Street Corner Fatima, Davao City',
        googleMapsUrl: 'https://maps.app.goo.gl/5iHi8NiMhWAzznmM6?g_st=ac',
        hours: 'Open every day, 11:00 AM to 4:00 AM',
        pickupHours: '11:00 AM to 4:00 AM, every day',
        pickupCounter: 'Pre-Order Pickup Counter (look for the sign)',
        facebookUrl: 'https://web.facebook.com/profile.php?id=100083206814837',
        footerDescription: "A family-owned food business serving delicious, freshly prepared meals with quality ingredients, great taste, and warm Filipino hospitality. Thank you for choosing 3RDY'S Food House!",
        downpaymentPercentage: 50,
        holdTimeMinutes: 30,
        gcashNumber: '09651948056',
        gcashAccountName: 'John Lorrence Llena',
        gcashQrImage: 'gcash-qr.png?v=2',
        mayaNumber: '09651948056',
        mayaAccountName: 'John Lorrence Llena',
        mayaQrImage: 'maya-qr.png?v=2',
        pickupReminders: [
          'Bring a valid ID and your Order ID / Pickup Code',
          'Arrive within your scheduled pickup window',
          'Orders are held for 30 minutes past the pickup time',
          'Downpayment is non-refundable for no-shows',
          'Check your order status in My Orders for updates',
        ],
        firstSlot: '11:00',
        lastSlot: '04:00',
        slotIntervalMinutes: 30,
        leadTimeMinutes: 30,
        daysAhead: 7,
        aboutStory1: "3RDY'S Food House was built with a simple dream: to serve delicious, affordable, and satisfying meals that bring people together. With a passion for good food and friendly service, it aims to become a place where every customer feels welcome and enjoys every bite. Whether you're grabbing a quick meal or sharing food with friends and family, 3RDY'S Food House is here to make every dining experience special.",
        aboutStory2: "As the restaurant grew, it recognized the challenge of long waiting lines and busy mealtimes. That's why 3RDY'S Food House introduced an online pre-ordering system, allowing customers to order ahead and simply pick up their meals when ready. With great food, convenient service, and a commitment to customer satisfaction, 3RDY'S Food House continues to make every meal easier, faster, and more enjoyable.",
        mission: 'Serve quality food with convenience.',
        vision: 'Be the go-to restaurant with fast service.',
        queueExplanation: "3RDY'S Food House solves long queues and waiting times through an online pre-ordering system, allowing customers to order ahead and conveniently pick up their meals without waiting in line.",
      });
    }
  };

  const handleExportData = () => {
    const data = {
      settings,
      dishes,
      orders,
      messages,
      users: users.map((u) => ({ ...u, password: '[REDACTED]' })),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `3rdys-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.settings) updateSettings(data.settings);
        if (data.dishes) {
          useMenuStore.setState({ dishes: data.dishes });
        }
        alert('Data imported! Please refresh the page.');
      } catch (err) {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  const handleImagePreview = (field: 'gcash' | 'maya' | 'logo') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (field === 'gcash') {
          setGcashQrPreview(result);
          updateSettings({ gcashQrImage: result });
        } else if (field === 'maya') {
          setMayaQrPreview(result);
          updateSettings({ mayaQrImage: result });
        } else if (field === 'logo') {
          setLogoPreview(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const tabs = [
    { id: 'business', label: 'Business Info', icon: '🏪' },
    { id: 'payment', label: 'Payment', icon: '💳' },
    { id: 'schedule', label: 'Schedule', icon: '📅' },
    { id: 'content', label: 'Content', icon: '📝' },
    { id: 'data', label: 'Data', icon: '💾' },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Settings</h1>
          <p className="text-text-muted">Configure your restaurant details and website content</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset}><RotateCcw className="h-4 w-4" /> Reset Defaults</Button>
          <Button onClick={handleSave} disabled={saving} className="btn-primary"><Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}</Button>
        </div>
      </motion.div>

      <div className="flex flex-wrap gap-2 mb-6" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              'px-4 py-2 rounded-xl text-sm font-medium transition-all border border-transparent',
              activeTab === tab.id
                ? 'bg-primary-50 text-primary-600 border-primary/20'
                : 'text-text-muted hover:text-primary-600 hover:bg-white/50 hover:border-white/40'
            )}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {activeTab === 'business' && <BusinessTab settings={settings} updateSettings={updateSettings} />}
        {activeTab === 'payment' && <PaymentTab settings={settings} updateSettings={updateSettings} gcashQrPreview={gcashQrPreview} mayaQrPreview={mayaQrPreview} onGcashImageChange={handleImagePreview('gcash')} onMayaImageChange={handleImagePreview('maya')} />}
        {activeTab === 'schedule' && <ScheduleTab settings={settings} updateSettings={updateSettings} />}
        {activeTab === 'content' && <ContentTab settings={settings} updateSettings={updateSettings} />}
        {activeTab === 'data' && <DataTab onExport={handleExportData} onImport={handleImportData} stats={{ dishes: dishes.length, orders: orders.length, messages: messages.length, users: users.length }} />}
      </motion.div>
    </div>
  );
}

function BusinessTab({ settings, updateSettings }: { settings: any; updateSettings: any }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
        <h2 className="font-display text-xl font-semibold text-ink mb-6">Basic Information</h2>
        <div className="space-y-4">
          <Input label="Business Name" value={settings.businessName} onChange={(e) => updateSettings({ businessName: e.target.value })} />
          <Input label="Tagline" value={settings.tagline} onChange={(e) => updateSettings({ tagline: e.target.value })} />
          <Input label="Phone" value={settings.phone} onChange={(e) => updateSettings({ phone: e.target.value })} />
          <Input label="Email" type="email" value={settings.email} onChange={(e) => updateSettings({ email: e.target.value })} />
          <Input label="Address" value={settings.address} onChange={(e) => updateSettings({ address: e.target.value })} />
          <Input label="Google Maps URL" value={settings.googleMapsUrl} onChange={(e) => updateSettings({ googleMapsUrl: e.target.value })} />
          <Input label="Facebook URL" value={settings.facebookUrl} onChange={(e) => updateSettings({ facebookUrl: e.target.value })} />
        </div>
      </Card>

      <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
        <h2 className="font-display text-xl font-semibold text-ink mb-6">Hours & Pickup</h2>
        <div className="space-y-4">
          <Input label="Operating Hours" value={settings.hours} onChange={(e) => updateSettings({ hours: e.target.value })} />
          <Input label="Pickup Hours" value={settings.pickupHours} onChange={(e) => updateSettings({ pickupHours: e.target.value })} />
          <Input label="Pickup Counter Description" value={settings.pickupCounter} onChange={(e) => updateSettings({ pickupCounter: e.target.value })} />
          <div className="space-y-2">
            <label className="block text-sm font-medium text-text-secondary mb-1">Footer Description</label>
            <Textarea
              value={settings.footerDescription}
              onChange={(e) => updateSettings({ footerDescription: e.target.value })}
              rows={4}
            />
          </div>
        </div>
      </Card>

      <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg lg:col-span-2">
        <h2 className="font-display text-xl font-semibold text-ink mb-6">Pickup Reminders</h2>
        <div className="space-y-3" id="reminders-list">
          {settings.pickupReminders.map((reminder: string, index: number) => (
            <div key={index} className="flex items-center gap-3">
              <input
                type="text"
                value={reminder}
                onChange={(e) => {
                  const newReminders = [...settings.pickupReminders];
                  newReminders[index] = e.target.value;
                  updateSettings({ pickupReminders: newReminders });
                }}
                className="flex-1 px-4 py-3 rounded-xl border border-white/60 bg-white/50 text-text-secondary focus:border-primary-600 focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
              <Button variant="ghost" size="sm" onClick={() => {
                const newReminders = settings.pickupReminders.filter((_: string, i: number) => i !== index);
                updateSettings({ pickupReminders: newReminders });
              }} className="text-error hover:bg-error/10">
                <Trash2 className="h-5 w-5" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => updateSettings({ pickupReminders: [...settings.pickupReminders, ''] })}>
            <Plus className="h-4 w-4" /> Add Reminder
          </Button>
        </div>
      </Card>
    </div>
  );
}

function PaymentTab({ settings, updateSettings, gcashQrPreview, mayaQrPreview, onGcashImageChange, onMayaImageChange }: any) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
        <h2 className="font-display text-xl font-semibold text-ink mb-6">Downpayment Settings</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Downpayment Percentage</label>
            <Dropdown
              options={[
                { value: '30', label: '30%' },
                { value: '40', label: '40%' },
                { value: '50', label: '50%' },
                { value: '60', label: '60%' },
              ]}
              value={settings.downpaymentPercentage.toString()}
              onChange={(v) => updateSettings({ downpaymentPercentage: parseInt(v) })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Hold Time (minutes)</label>
            <Input
              type="number"
              value={settings.holdTimeMinutes}
              onChange={(e) => updateSettings({ holdTimeMinutes: parseInt(e.target.value) })}
            />
          </div>
        </div>
      </Card>

      <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
        <h2 className="font-display text-xl font-semibold text-ink mb-6">GCash</h2>
        <div className="space-y-4">
          <Input label="GCash Number" value={settings.gcashNumber} onChange={(e) => updateSettings({ gcashNumber: e.target.value })} />
          <Input label="Account Name" value={settings.gcashAccountName} onChange={(e) => updateSettings({ gcashAccountName: e.target.value })} />
          <div className="space-y-2">
            <label className="block text-sm font-medium text-text-secondary mb-1">QR Code Image</label>
            <div className="flex items-center gap-4">
              <label className="btn-outline flex-1 justify-center cursor-pointer border border-white/60 hover:border-primary-600">
                <Upload className="h-5 w-5 text-primary-600" />
                Upload QR Code
                <input type="file" accept="image/*" onChange={onGcashImageChange} className="hidden" />
              </label>
              {gcashQrPreview && (
                <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-white/60">
                  <Image src={gcashQrPreview} alt="GCash QR" fill className="object-cover" />
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
        <h2 className="font-display text-xl font-semibold text-ink mb-6">Maya</h2>
        <div className="space-y-4">
          <Input label="Maya Number" value={settings.mayaNumber} onChange={(e) => updateSettings({ mayaNumber: e.target.value })} />
          <Input label="Account Name" value={settings.mayaAccountName} onChange={(e) => updateSettings({ mayaAccountName: e.target.value })} />
          <div className="space-y-2">
            <label className="block text-sm font-medium text-text-secondary mb-1">QR Code Image</label>
            <div className="flex items-center gap-4">
              <label className="btn-outline flex-1 justify-center cursor-pointer border border-white/60 hover:border-primary-600">
                <Upload className="h-5 w-5 text-primary-600" />
                Upload QR Code
                <input type="file" accept="image/*" onChange={onMayaImageChange} className="hidden" />
              </label>
              {mayaQrPreview && (
                <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-white/60">
                  <Image src={mayaQrPreview} alt="Maya QR" fill className="object-cover" />
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function ScheduleTab({ settings, updateSettings }: { settings: any; updateSettings: any }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
        <h2 className="font-display text-xl font-semibold text-ink mb-6">Pickup Time Slots</h2>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Slot (e.g., 11:00)" value={settings.firstSlot} onChange={(e) => updateSettings({ firstSlot: e.target.value })} />
            <Input label="Last Slot (e.g., 04:00)" value={settings.lastSlot} onChange={(e) => updateSettings({ lastSlot: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Slot Interval (minutes)"
              type="number"
              value={settings.slotIntervalMinutes}
              onChange={(e) => updateSettings({ slotIntervalMinutes: parseInt(e.target.value) })}
            />
            <Input
              label="Lead Time (minutes)"
              type="number"
              value={settings.leadTimeMinutes}
              onChange={(e) => updateSettings({ leadTimeMinutes: parseInt(e.target.value) })}
            />
          </div>
          <Input
            label="Days Ahead for Booking"
            type="number"
            value={settings.daysAhead}
            onChange={(e) => updateSettings({ daysAhead: parseInt(e.target.value) })}
          />
        </div>
      </Card>

      <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
        <h2 className="font-display text-xl font-semibold text-ink mb-6">Current Schedule Preview</h2>
        <div className="space-y-3">
          <p className="text-sm text-text-muted">Slots run from <strong className="text-text-secondary">{settings.firstSlot}</strong> to <strong className="text-text-secondary">{settings.lastSlot}</strong> every <strong className="text-text-secondary">{settings.slotIntervalMinutes} minutes</strong>.</p>
          <p className="text-sm text-text-muted">Same-day orders require <strong className="text-text-secondary">{settings.leadTimeMinutes} minutes</strong> lead time.</p>
          <p className="text-sm text-text-muted">Customers can book up to <strong className="text-text-secondary">{settings.daysAhead} days</strong> in advance.</p>
          <div className="pt-4 border-t border-white/40">
            <p className="font-medium text-text-secondary mb-2">Example slots for today:</p>
            <div className="flex flex-wrap gap-2">
              {['11:00', '11:30', '12:00', '12:30', '13:00', '13:30'].map((slot) => (
                <Badge key={slot} variant="default">{slot}</Badge>
              ))}
              <Badge variant="default">...</Badge>
              {['02:00', '02:30', '03:00', '03:30', '04:00'].map((slot) => (
                <Badge key={slot} variant="warning">{slot} (after midnight)</Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function ContentTab({ settings, updateSettings }: { settings: any; updateSettings: any }) {
  return (
    <div className="space-y-6">
      <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
        <h2 className="font-display text-xl font-semibold text-ink mb-6">About Page Content</h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-text-secondary mb-1">Story Paragraph 1</label>
            <Textarea
              value={settings.aboutStory1}
              onChange={(e) => updateSettings({ aboutStory1: e.target.value })}
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-text-secondary mb-1">Story Paragraph 2</label>
            <Textarea
              value={settings.aboutStory2}
              onChange={(e) => updateSettings({ aboutStory2: e.target.value })}
              rows={4}
            />
          </div>
          <Input label="Mission" value={settings.mission} onChange={(e) => updateSettings({ mission: e.target.value })} />
          <Input label="Vision" value={settings.vision} onChange={(e) => updateSettings({ vision: e.target.value })} />
          <div className="space-y-2">
            <label className="block text-sm font-medium text-text-secondary mb-1">Queue Explanation</label>
            <Textarea
              value={settings.queueExplanation}
              onChange={(e) => updateSettings({ queueExplanation: e.target.value })}
              rows={3}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}

function DataTab({ onExport, onImport, stats }: { onExport: () => void; onImport: (e: React.ChangeEvent<HTMLInputElement>) => void; stats: any }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
        <h2 className="font-display text-xl font-semibold text-ink mb-6">Backup & Restore</h2>
        <div className="space-y-4">
          <Button onClick={onExport} className="w-full justify-start gap-3 btn-primary">
            <Download className="h-5 w-5" />
            <div className="text-left">
              <p className="font-medium">Export All Data</p>
              <p className="text-sm text-text-muted">Download JSON backup of settings, menu, orders, messages, and users</p>
            </div>
          </Button>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-text-secondary mb-1">Import Data</label>
            <label className="btn-outline w-full justify-center cursor-pointer border border-white/60 hover:border-primary-600">
              <Upload className="h-5 w-5 text-primary-600" />
              Select Backup File
              <input type="file" accept=".json" onChange={onImport} className="hidden" />
            </label>
            <p className="text-xs text-text-muted/50">Warning: This will merge with existing data. Review carefully.</p>
          </div>
        </div>
      </Card>

      <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
        <h2 className="font-display text-xl font-semibold text-ink mb-6">Data Overview</h2>
        <div className="space-y-4">
          <StatItem label="Menu Dishes" value={stats.dishes} />
          <StatItem label="Total Orders" value={stats.orders} />
          <StatItem label="Messages" value={stats.messages} />
          <StatItem label="User Accounts" value={stats.users} />
        </div>
      </Card>
    </div>
  );
}

function StatItem({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/40 last:border-0">
      <span className="text-sm text-text-muted">{label}</span>
      <span className="font-display font-bold text-xl text-text-secondary">{value}</span>
    </div>
  );
}
