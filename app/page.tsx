'use client';

import React, { useState, useEffect } from 'react';
import { MovementEntry } from '@/types/register';
import { db } from '@/lib/firebase';
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  getDocs,
} from 'firebase/firestore';
import Navbar from '@/components/Navbar';
import DashboardSummary from '@/components/DashboardSummary';
import RegisterTable from '@/components/RegisterTable';
import EntryModal from '@/components/EntryModal';
import ExportModal from '@/components/ExportModal';
import { CheckCircle2, AlertCircle, X, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function HomePage() {
  const [entries, setEntries] = useState<MovementEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MovementEntry | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Fetch entries from Firestore in real-time
  useEffect(() => {
    const q = query(collection(db, 'movement_entries'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loaded: MovementEntry[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          loaded.push({
            id: docSnap.id,
            date: data.date || '',
            name: data.name || '',
            reason: data.reason || '',
            outTime: data.outTime || '',
            expectedInTime: data.expectedInTime || '',
            outSign: data.outSign || '',
            actualInTime: data.actualInTime || '',
            returnSign: data.returnSign || '',
            createdAt: data.createdAt || Date.now(),
            updatedAt: data.updatedAt || Date.now(),
          });
        });
        setEntries(loaded);
        setIsLoading(false);
      },
      (error) => {
        console.error('Firestore snapshot error:', error);
        setErrorMessage('Failed to load records from database. Please refresh.');
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setSuccessMessage(msg);
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.2 },
    });
    setTimeout(() => {
      setSuccessMessage(null);
    }, 4000);
  };

  const handleSaveEntry = async (formData: Omit<MovementEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
    try {
      if (formData.id) {
        // Update existing
        const docRef = doc(db, 'movement_entries', formData.id);
        await updateDoc(docRef, {
          date: formData.date,
          name: formData.name,
          reason: formData.reason,
          outTime: formData.outTime,
          expectedInTime: formData.expectedInTime,
          outSign: formData.outSign,
          actualInTime: formData.actualInTime,
          returnSign: formData.returnSign,
          updatedAt: Date.now(),
        });
        showToast(`Successfully updated movement record for ${formData.name}`);
      } else {
        // Create new
        await addDoc(collection(db, 'movement_entries'), {
          date: formData.date,
          name: formData.name,
          reason: formData.reason,
          outTime: formData.outTime,
          expectedInTime: formData.expectedInTime,
          outSign: formData.outSign,
          actualInTime: formData.actualInTime,
          returnSign: formData.returnSign,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
        showToast(`Successfully added movement record for ${formData.name}`);
      }
      setEditingEntry(null);
    } catch (err) {
      console.error('Error saving entry:', err);
      setErrorMessage('Failed to save entry to database. Please try again.');
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(doc(db, 'movement_entries', deleteId));
      setDeleteId(null);
      showToast('Movement record deleted successfully.');
    } catch (err) {
      console.error('Error deleting entry:', err);
      setErrorMessage('Failed to delete record.');
      setDeleteId(null);
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const handleMarkReturned = async (entry: MovementEntry) => {
    const currentReturnTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    try {
      const docRef = doc(db, 'movement_entries', entry.id);
      await updateDoc(docRef, {
        actualInTime: currentReturnTime,
        returnSign: entry.outSign || '[Marked Returned]',
        updatedAt: Date.now(),
      });
      showToast(`Marked ${entry.name} as returned at ${currentReturnTime}`);
    } catch (err) {
      console.error('Error marking returned:', err);
      setErrorMessage('Failed to update return status.');
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const handleSeedData = async () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const sampleEntries = [
      {
        date: todayStr,
        name: 'Aarav Sharma',
        reason: 'Client site presentation at Connaught Place',
        outTime: '09:30 AM',
        expectedInTime: '01:00 PM',
        outSign: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        actualInTime: '12:45 PM',
        returnSign: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        createdAt: Date.now() - 100000,
        updatedAt: Date.now() - 50000,
      },
      {
        date: todayStr,
        name: 'Priya Patel',
        reason: 'Bank branch for corporate account clearance & KYC update',
        outTime: '10:15 AM',
        expectedInTime: '12:00 PM',
        outSign: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        actualInTime: '',
        returnSign: '',
        createdAt: Date.now() - 80000,
        updatedAt: Date.now() - 80000,
      },
      {
        date: todayStr,
        name: 'Rajesh Kumar',
        reason: 'Municipal corporation office for license renewal',
        outTime: '11:00 AM',
        expectedInTime: '02:30 PM',
        outSign: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        actualInTime: '',
        returnSign: '',
        createdAt: Date.now() - 60000,
        updatedAt: Date.now() - 60000,
      },
      {
        date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
        name: 'Neha Singh',
        reason: 'Vendor quality inspection at warehouse sector 18',
        outTime: '02:00 PM',
        expectedInTime: '05:00 PM',
        outSign: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        actualInTime: '04:45 PM',
        returnSign: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        createdAt: Date.now() - 186400000,
        updatedAt: Date.now() - 170000000,
      },
    ];

    try {
      for (const entry of sampleEntries) {
        await addDoc(collection(db, 'movement_entries'), entry);
      }
      showToast('Loaded demo movement records successfully!');
    } catch (err) {
      console.error('Error seeding data:', err);
      setErrorMessage('Failed to load demo data.');
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* Toast Notifications */}
      {successMessage && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top duration-300">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-semibold">{successMessage}</span>
          <button onClick={() => setSuccessMessage(null)} className="ml-2 text-emerald-200 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="fixed top-5 right-5 z-50 bg-red-600 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top duration-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-semibold">{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="ml-2 text-red-200 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 border border-gray-200 text-center">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Confirm Deletion</h3>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete this movement record? This action cannot be undone.
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold shadow transition cursor-pointer"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Header */}
      <Navbar
        onOpenAddModal={() => {
          setEditingEntry(null);
          setIsAddModalOpen(true);
        }}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onSeedData={handleSeedData}
        entryCount={entries.length}
      />

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {/* Dashboard Metrics */}
        <DashboardSummary entries={entries} />

        {/* Register Title Card */}
        <div className="text-center my-6 no-print">
          <h2 className="text-2xl sm:text-3xl font-serif font-black tracking-widest uppercase text-gray-950 inline-block border-b-2 border-gray-900 pb-1">
            MOVEMENT REGISTER
          </h2>
        </div>

        {/* Register Table */}
        <RegisterTable
          entries={entries}
          isLoading={isLoading}
          onEdit={(entry) => {
            setEditingEntry(entry);
            setIsAddModalOpen(true);
          }}
          onDelete={(id) => setDeleteId(id)}
          onMarkReturned={handleMarkReturned}
        />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-xs text-gray-500 no-print">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span className="font-semibold text-gray-700">Digital Movement Register System</span>
          </div>
          <p>© {new Date().getFullYear()} Official Office Records. All rights reserved.</p>
        </div>
      </footer>

      {/* Modals */}
      <EntryModal
        key={editingEntry ? editingEntry.id : 'new'}
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingEntry(null);
        }}
        onSave={handleSaveEntry}
        editingEntry={editingEntry}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        entries={entries}
      />
    </div>
  );
}
