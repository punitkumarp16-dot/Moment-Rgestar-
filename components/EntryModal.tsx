'use client';

import React, { useState } from 'react';
import { MovementEntry } from '@/types/register';
import SignaturePad from './SignaturePad';
import { X, Save, Clock, Calendar, User, FileText } from 'lucide-react';

interface EntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: Omit<MovementEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  editingEntry?: MovementEntry | null;
}

export default function EntryModal({ isOpen, onClose, onSave, editingEntry }: EntryModalProps) {
  const todayStr = new Date().toISOString().split('T')[0];
  const currentTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const [date, setDate] = useState(editingEntry?.date || todayStr);
  const [name, setName] = useState(editingEntry?.name || '');
  const [reason, setReason] = useState(editingEntry?.reason || '');
  const [outTime, setOutTime] = useState(editingEntry?.outTime || currentTimeStr);
  const [expectedInTime, setExpectedInTime] = useState(editingEntry?.expectedInTime || '');
  const [outSign, setOutSign] = useState(editingEntry?.outSign || '');
  const [actualInTime, setActualInTime] = useState(editingEntry?.actualInTime || '');
  const [returnSign, setReturnSign] = useState(editingEntry?.returnSign || '');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter the name of the person.');
      return;
    }
    if (!reason.trim()) {
      setError('Please enter the reason for going out.');
      return;
    }
    if (!outTime.trim()) {
      setError('Please enter the out time.');
      return;
    }

    onSave({
      id: editingEntry?.id,
      date,
      name: name.trim(),
      reason: reason.trim(),
      outTime: outTime.trim(),
      expectedInTime: expectedInTime.trim(),
      outSign,
      actualInTime: actualInTime.trim(),
      returnSign,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-200 animate-in fade-in zoom-in duration-200 my-8">
        {/* Header */}
        <div className="bg-gray-900 text-white px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-bold uppercase tracking-wider">
              {editingEntry ? 'Edit Movement Register Entry' : 'Add New Movement Register Entry'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-lg transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 text-sm text-red-700 rounded">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Date */}
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-700 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-gray-500" /> Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-800 font-medium"
              />
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-700 mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-gray-500" /> Name of the Person *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-800 font-medium"
              />
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-700 mb-1 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-gray-500" /> Reason for Going Out *
            </label>
            <textarea
              required
              rows={2}
              placeholder="e.g. Client meeting at Downtown branch / Bank visit"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-800 font-medium"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Out Time */}
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                Out Time *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 10:30 AM"
                value={outTime}
                onChange={(e) => setOutTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-800 font-medium"
              />
            </div>

            {/* Expected In Time */}
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                In Time (Expected)
              </label>
              <input
                type="text"
                placeholder="e.g. 01:00 PM"
                value={expectedInTime}
                onChange={(e) => setExpectedInTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-800 font-medium"
              />
            </div>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-200">
            <SignaturePad
              label="Sign (Out / Departure)"
              value={outSign}
              onChange={setOutSign}
            />
            <SignaturePad
              label="Sign (In / Return Final)"
              value={returnSign}
              onChange={setReturnSign}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            {/* Actual In Time */}
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-700 mb-1">
                In Time (Actual) - Leave blank if still outside
              </label>
              <input
                type="text"
                placeholder="e.g. 12:45 PM"
                value={actualInTime}
                onChange={(e) => setActualInTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-800 font-medium"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold flex items-center gap-2 shadow transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {editingEntry ? 'Update Entry' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
