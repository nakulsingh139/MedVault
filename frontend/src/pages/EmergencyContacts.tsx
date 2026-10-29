import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactsApi, EmergencyContact } from '../services/contacts.api';
import { useToast } from '../context/ToastContext';
import { contactSchema, ContactFormData } from '../utils/validators';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';

export default function EmergencyContacts() {
  const { addToast } = useToast();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContact | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: { is_primary: false },
  });

  const loadContacts = async () => {
    try {
      const res = await contactsApi.list();
      setContacts(res.data.data);
    } catch {
      addToast('error', 'Failed to load contacts');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const openAddModal = () => {
    setEditingContact(null);
    reset({ name: '', relationship: '', phone: '', is_primary: false });
    setShowModal(true);
  };

  const openEditModal = (contact: EmergencyContact) => {
    setEditingContact(contact);
    reset({
      name: contact.name,
      relationship: contact.relationship,
      phone: contact.phone,
      is_primary: contact.is_primary,
    });
    setShowModal(true);
  };

  const onSubmit = async (data: ContactFormData) => {
    setIsSaving(true);
    try {
      if (editingContact) {
        await contactsApi.update(editingContact.id, data);
        addToast('success', 'Contact updated');
      } else {
        await contactsApi.create(data);
        addToast('success', 'Contact added');
      }
      setShowModal(false);
      loadContacts();
    } catch {
      addToast('error', 'Failed to save contact');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Remove this emergency contact?')) return;
    try {
      await contactsApi.delete(id);
      addToast('success', 'Contact removed');
      loadContacts();
    } catch {
      addToast('error', 'Failed to delete contact');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48 rounded" />
        <div className="grid sm:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="card"><div className="skeleton h-24 rounded" /></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Emergency Contacts</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            These contacts are shown when someone scans your QR code
          </p>
        </div>
        <Button onClick={openAddModal}>📞 Add Contact</Button>
      </div>

      {contacts.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <span className="text-5xl block mb-4">📞</span>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">No Emergency Contacts</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto">
              Add at least one emergency contact so first responders can reach your family.
            </p>
            <Button onClick={openAddModal} className="mt-4">Add Your First Contact</Button>
          </div>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {contacts.map((contact) => (
            <Card key={contact.id}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-xl font-bold text-teal-700 dark:text-teal-300">
                    {contact.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{contact.name}</h3>
                      {contact.is_primary && <Badge variant="success">Primary</Badge>}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{contact.relationship}</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <a
                  href={`tel:${contact.phone}`}
                  className="flex-1 btn-primary text-center text-sm py-2"
                >
                  📞 Call {contact.phone}
                </a>
                <Button variant="ghost" size="sm" onClick={() => openEditModal(contact)}>✏️</Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(contact.id)}>🗑️</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingContact ? 'Edit Contact' : 'Add Emergency Contact'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="e.g., Sunita Kumar"
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Relationship"
            placeholder="e.g., Spouse, Parent, Sibling"
            error={errors.relationship?.message}
            {...register('relationship')}
          />
          <Input
            label="Phone Number"
            type="tel"
            placeholder="+91-9876543210"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={watch('is_primary')}
              onChange={(e) => setValue('is_primary', e.target.checked)}
              className="w-5 h-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Mark as primary contact
            </span>
          </label>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setShowModal(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" isLoading={isSaving} className="flex-1">
              {editingContact ? 'Update' : 'Add'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
