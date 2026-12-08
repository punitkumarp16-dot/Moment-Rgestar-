'use client';

import React from 'react';
import { Plus, Download, ShieldCheck, Sparkles } from 'lucide-react';

interface NavbarProps {
  onOpenAddModal: () => void;
  onOpenExportModal: () => void;
  onSeedData: () => void;
  entryCount: number;
}

export default function Navbar({
  onOpenAddModal,
  onOpenExportModal,
  onSeedData,
  entryCount,
}: NavbarProps) {
  return (
    <header className="bg-white border-b border-gray-200 shadow-xs no-print mb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Title & Badge */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-900 text-white flex items-center justify-center shadow">
            <ShieldCheck className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-serif font-extrabold tracking-wider text-gray-900 uppercase">
              MOVEMENT REGISTER
            </h1>
            <p className="text-xs text-gray-500 font-medium">
              Official Office Entry & Exit Register Management System
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {entryCount === 0 && (
            <button
              onClick={onSeedData}
              className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
              title="Load sample official records"
            >
              <Sparkles className="w-4 h-4 text-amber-600" /> Load Demo Data
            </button>
          )}

          <button
            onClick={onOpenExportModal}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow transition cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export & Print
          </button>

          <button
            onClick={onOpenAddModal}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow-md hover:shadow-lg transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add New Entry
          </button>
        </div>
      </div>
    </header>
  );
}
