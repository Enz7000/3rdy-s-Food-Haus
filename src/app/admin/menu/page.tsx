'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMenuStore } from '@/services/menu';
import { useOrderStore } from '@/services/orders';
import { formatCurrency } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Dropdown } from '@/components/ui/Dropdown';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Image } from '@/components/ui/Image';
import { cn } from '@/lib/utils';
import { Plus, Edit, Trash2, Eye, Image as ImageIcon } from 'lucide-react';

const CATEGORIES = ['Sizzling', 'Noodles', 'Appetizers', 'Desserts', 'Mains', 'Drinks'];

export default function AdminMenuPage() {
  const { dishes, addDish, updateDish, deleteDish, toggleAvailability } = useMenuStore();
  const { orders } = useOrderStore();
  const [editingDish, setEditingDish] = useState<typeof dishes[0] | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deletingDishId, setDeletingDishId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Sizzling',
    image: '',
    available: true,
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDish) {
      updateDish(editingDish.id, {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        image: formData.image,
        available: formData.available,
      });
    } else {
      addDish({
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        image: formData.image,
        available: formData.available,
      });
    }
    resetForm();
    setShowAddModal(false);
    setEditingDish(null);
  };

  const handleEdit = (dish: typeof dishes[0]) => {
    setEditingDish(dish);
    setFormData({
      name: dish.name,
      description: dish.description,
      price: dish.price.toString(),
      category: dish.category,
      image: dish.image,
      available: dish.available,
    });
    setImagePreview(dish.image);
    setShowAddModal(true);
  };

  const handleDelete = (id: string) => {
    setDeletingDishId(id);
  };

  const confirmDelete = () => {
    if (deletingDishId) {
      deleteDish(deletingDishId);
      setDeletingDishId(null);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'Sizzling',
      image: '',
      available: true,
    });
    setImagePreview(null);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setFormData((prev) => ({ ...prev, image: result }));
        setImagePreview(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const openAddModal = () => {
    setEditingDish(null);
    resetForm();
    setShowAddModal(true);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Menu Management</h1>
          <p className="text-text-muted">Manage your dishes, prices, and availability</p>
        </div>
        <Button onClick={openAddModal} className="btn-primary">
          <Plus className="h-5 w-5" />
          Add Dish
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-semibold text-ink">All Dishes ({dishes.length})</h2>
            <div className="flex items-center gap-2">
              <Dropdown
                options={[
                  { value: 'all', label: 'All Categories' },
                  ...CATEGORIES.map((c) => ({ value: c, label: c })),
                ]}
                value="all"
                onChange={() => {}}
                placeholder="Filter by category"
                className="w-48"
              />
            </div>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {dishes.length === 0 ? (
              <div className="text-center py-12 text-text-muted">
                <p>No dishes yet. Click "Add Dish" to get started.</p>
              </div>
            ) : (
              dishes.map((dish) => (
                <DishRow
                  key={dish.id}
                  dish={dish}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggle={toggleAvailability}
                />
              ))
            )}
          </div>
        </Card>

        <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
          <h2 className="font-display text-xl font-semibold text-ink mb-6">Quick Stats</h2>
          <div className="space-y-4">
            <StatItem label="Total Dishes" value={dishes.length} />
            <StatItem label="Available" value={dishes.filter((d) => d.available).length} color="success" />
            <StatItem label="Unavailable" value={dishes.filter((d) => !d.available).length} color="warning" />
            <StatItem label="Categories" value={CATEGORIES.length} />
            <div className="pt-4 border-t border-white/40">
              <h3 className="font-medium text-text-secondary mb-3">By Category</h3>
              <div className="space-y-2">
                {CATEGORIES.map((cat) => (
                  <div key={cat} className="flex justify-between text-sm">
                    <span className="text-text-muted">{cat}</span>
                    <span className="font-medium text-text-secondary">{dishes.filter((d) => d.category === cat).length}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      <Modal
        isOpen={showAddModal}
        onClose={() => { setShowAddModal(false); setEditingDish(null); resetForm(); }}
        title={editingDish ? 'Edit Dish' : 'Add New Dish'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Dish Name"
            placeholder="e.g., Sizzling Signature Platter"
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            required
          />

          <div className="space-y-2">
            <label className="block text-sm font-medium text-text-secondary mb-1">Description</label>
            <textarea
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-white/60 bg-white/50 text-text-secondary placeholder-text-muted focus:border-primary-600 focus:ring-2 focus:ring-primary/20 focus:outline-none resize-y"
              placeholder="Describe the dish..."
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Price (₱)"
              type="number"
              step="0.01"
              min="0"
              placeholder="199"
              value={formData.price}
              onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
              required
            />
            <Dropdown
              label="Category (Internal Only)"
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
              value={formData.category}
              onChange={(v) => setFormData((prev) => ({ ...prev, category: v }))}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-text-secondary mb-1">Image</label>
            <div className="flex items-center gap-4">
              <label className="btn-outline flex-1 justify-center cursor-pointer border border-white/60 hover:border-primary-600">
                <ImageIcon className="h-5 w-5 text-primary-600" />
                Upload Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
              {formData.image && (
                <Button variant="ghost" size="sm" type="button" onClick={() => { setFormData((prev) => ({ ...prev, image: '' })); setImagePreview(null); }}>
                  Remove
                </Button>
              )}
            </div>
            {imagePreview && (
              <div className="relative w-32 h-24 rounded-xl overflow-hidden border border-white/60">
                <Image src={imagePreview} alt="Preview" fill className="object-cover" />
              </div>
            )}
            <p className="text-xs text-text-muted/50">Categories are internal only and never shown to customers.</p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="available"
              checked={formData.available}
              onChange={(e) => setFormData((prev) => ({ ...prev, available: e.target.checked }))}
              className="w-4 h-4 rounded border-white/60 text-primary-600 focus:ring-primary-600 bg-white/50"
            />
            <label htmlFor="available" className="text-sm text-text-secondary cursor-pointer">Available for ordering</label>
          </div>

          <div className="flex gap-3 pt-6">
            <Button variant="outline" type="button" onClick={() => { setShowAddModal(false); setEditingDish(null); resetForm(); }} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1 btn-primary">
              {editingDish ? 'Update Dish' : 'Add Dish'}
            </Button>
          </div>
        </form>
      </Modal>

      {deletingDishId && (
        <ConfirmDeleteModal
          dishName={dishes.find((d) => d.id === deletingDishId)?.name || 'this dish'}
          onClose={() => setDeletingDishId(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}

function DishRow({ dish, onEdit, onDelete, onToggle }: { dish: any; onEdit: any; onDelete: any; onToggle: any }) {
  return (
    <div className={cn('glass rounded-xl border border-white/60 p-3 flex items-center gap-4 shadow-soft', !dish.available && 'bg-white/20')}>
      <Image src={dish.image} alt={dish.name} width={60} height={60} className="w-14 h-14 rounded-lg object-cover plate-ring flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-text-secondary truncate">{dish.name}</h3>
          <Badge variant="default" className="text-xs">{dish.category}</Badge>
          <Badge variant={dish.available ? 'success' : 'warning'} className="text-xs">
            {dish.available ? 'Available' : 'Hidden'}
          </Badge>
        </div>
        <p className="text-sm text-text-muted truncate">{dish.description}</p>
        <p className="text-sm font-semibold text-plum">{formatCurrency(dish.price)}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => onToggle(dish.id)} className="p-2" aria-label={dish.available ? 'Hide dish' : 'Show dish'}>
          <Eye className={cn('h-4 w-4', dish.available ? 'text-success' : 'text-text-muted')} />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onEdit(dish)} className="p-2" aria-label="Edit dish">
          <Edit className="h-4 w-4 text-primary-600" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onDelete(dish.id)} className="p-2 text-error hover:bg-error/10" aria-label="Delete dish">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function StatItem({ label, value, color = 'primary' }: { label: string; value: number; color?: string }) {
  const colors = {
    primary: 'text-primary-600',
    success: 'text-success',
    warning: 'text-warning-dark',
    error: 'text-error',
  };
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/40 last:border-0">
      <span className="text-sm text-text-muted">{label}</span>
      <span className={cn('font-display font-bold text-xl', colors[color as keyof typeof colors])}>{value}</span>
    </div>
  );
}

function ConfirmDeleteModal({ dishName, onClose, onConfirm }: { dishName: string; onClose: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm" onClick={onClose}>
      <div className="glass-strong rounded-2xl w-full max-w-md p-6 border border-white/60 shadow-soft-lg" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-display text-xl font-bold text-ink mb-2">Delete Dish</h2>
        <p className="text-text-muted mb-6">Are you sure you want to delete <strong>{dishName}</strong>? This action cannot be undone.</p>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
          <Button onClick={onConfirm} className="flex-1 bg-primary-600 hover:bg-primary-dark">Delete</Button>
        </div>
      </div>
    </div>
  );
}
