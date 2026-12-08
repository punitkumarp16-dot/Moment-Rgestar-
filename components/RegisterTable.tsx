'use client';

import React, { useState, useMemo } from 'react';
import { MovementEntry } from '@/types/register';
import { Search, Filter, Edit2, Trash2, CheckCircle2, Calendar, ArrowUpDown, RefreshCw, Eye } from 'lucide-react';

interface RegisterTableProps {
  entries: MovementEntry[];
  onEdit: (entry: MovementEntry) => void;
  onDelete: (id: string) => void;
  onMarkReturned: (entry: MovementEntry) => void;
  isLoading: boolean;
}

export default function RegisterTable({
  entries,
  onEdit,
  onDelete,
  onMarkReturned,
  isLoading,
}: RegisterTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'outside' | 'returned'>('all');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [selectedSignature, setSelectedSignature] = useState<{ title: string; image: string } | null>(null);

  // Filter and sort entries
  const filteredEntries = useMemo(() => {
    return entries
      .filter((e) => {
        const matchesSearch =
          e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.reason.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDate = !filterDate || e.date === filterDate;
        const matchesMonth = !filterMonth || (e.date && e.date.startsWith(filterMonth));
        const matchesYear = !filterYear || (e.date && e.date.startsWith(filterYear));
        
        const isReturned = e.actualInTime && e.actualInTime.trim() !== '';
        const matchesStatus =
          filterStatus === 'all' ||
          (filterStatus === 'outside' && !isReturned) ||
          (filterStatus === 'returned' && isReturned);

        return matchesSearch && matchesDate && matchesMonth && matchesYear && matchesStatus;
      })
      .sort((a, b) => {
        const dateA = new Date(`${a.date} ${a.outTime}`).getTime() || a.createdAt;
        const dateB = new Date(`${b.date} ${b.outTime}`).getTime() || b.createdAt;
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
      });
  }, [entries, searchTerm, filterDate, filterMonth, filterYear, filterStatus, sortOrder]);

  const clearFilters = () => {
    setSearchTerm('');
    setFilterDate('');
    setFilterMonth('');
    setFilterYear('');
    setFilterStatus('all');
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden mb-8">
      {/* Search & Filter Toolbar */}
      <div className="p-4 bg-gray-50 border-b border-gray-200 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2 items-center flex-1 min-w-[280px]">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by person name or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
            />
          </div>

          {/* Filter Date */}
          <div className="flex items-center gap-1 bg-white border border-gray-300 rounded-lg px-2.5 py-1.5">
            <Calendar className="w-4 h-4 text-gray-500" />
            <input
              type="date"
              title="Filter by Date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="text-xs text-gray-700 bg-transparent focus:outline-none cursor-pointer"
            />
            {filterDate && (
              <button onClick={() => setFilterDate('')} className="text-xs text-red-500 hover:font-bold ml-1">×</button>
            )}
          </div>

          {/* Filter Month */}
          <input
            type="month"
            title="Filter by Month"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-xs text-gray-700 focus:outline-none cursor-pointer"
          />

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs text-gray-700 focus:outline-none cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="outside">Currently Outside</option>
            <option value="returned">Returned</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {/* Sort Order */}
          <button
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-100 flex items-center gap-1.5 cursor-pointer shadow-xs"
            title="Sort by latest / oldest"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-blue-600" />
            {sortOrder === 'desc' ? 'Latest First' : 'Oldest First'}
          </button>

          {(searchTerm || filterDate || filterMonth || filterYear || filterStatus !== 'all') && (
            <button
              onClick={clearFilters}
              className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-100 transition cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Printable Register Header */}
      <div className="print-header hidden print:block text-center py-4">
        <h1 className="text-xl font-bold tracking-wider uppercase text-black font-serif">MOVEMENT REGISTER</h1>
        <p className="text-xs text-gray-600 mt-1">Official Office Movement & Attendance Record</p>
      </div>

      {/* Register Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-black text-xs text-black">
          <thead>
            <tr className="bg-gray-200 font-bold text-center border-b border-black">
              <th className="border border-black px-2 py-2 w-12">No.</th>
              <th className="border border-black px-3 py-2 w-24">Date</th>
              <th className="border border-black px-3 py-2 w-36">Name of the Person</th>
              <th className="border border-black px-4 py-2 w-auto min-w-[200px]">Reason for Going Out</th>
              <th className="border border-black px-2 py-2 w-20">Out Time</th>
              <th className="border border-black px-2 py-2 w-20">In Time (Expected)</th>
              <th className="border border-black px-3 py-2 w-28">Sign (Out)</th>
              <th className="border border-black px-2 py-2 w-20">In Time (Actual)</th>
              <th className="border border-black px-3 py-2 w-28">Sign (Return)</th>
              <th className="border border-black px-2 py-2 w-24 no-print">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={10} className="text-center py-12 text-gray-500 font-medium">
                  <div className="flex justify-center items-center gap-2">
                    <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
                    Loading movement records from database...
                  </div>
                </td>
              </tr>
            ) : filteredEntries.length === 0 ? (
              <tr>
                <td colSpan={10} className="text-center py-12 text-gray-500 font-medium italic">
                  No movement records found. Click &quot;Add New Entry&quot; above to create one.
                </td>
              </tr>
            ) : (
              filteredEntries.map((entry, index) => {
                const isReturned = entry.actualInTime && entry.actualInTime.trim() !== '';
                return (
                  <tr
                    key={entry.id}
                    className={`hover:bg-blue-50/40 transition-colors ${
                      !isReturned ? 'bg-amber-50/20' : ''
                    }`}
                  >
                    <td className="border border-black px-2 py-2 text-center font-semibold">
                      {index + 1}
                    </td>
                    <td className="border border-black px-2 py-2 text-center font-medium whitespace-nowrap">
                      {entry.date}
                    </td>
                    <td className="border border-black px-3 py-2 font-bold text-gray-900">
                      {entry.name}
                    </td>
                    <td className="border border-black px-3 py-2 text-gray-800 break-words">
                      {entry.reason}
                    </td>
                    <td className="border border-black px-2 py-2 text-center font-medium whitespace-nowrap">
                      {entry.outTime}
                    </td>
                    <td className="border border-black px-2 py-2 text-center font-medium whitespace-nowrap">
                      {entry.expectedInTime || '-'}
                    </td>
                    <td className="border border-black px-2 py-2 text-center">
                      {entry.outSign ? (
                        <div className="flex items-center justify-center gap-1">
                          <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Signed
                          </span>
                          <button
                            onClick={() => setSelectedSignature({ title: `Departure Signature - ${entry.name}`, image: entry.outSign })}
                            className="text-blue-600 hover:text-blue-800 no-print p-0.5"
                            title="View Signature"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-gray-400 italic">No signature</span>
                      )}
                    </td>
                    <td className="border border-black px-2 py-2 text-center font-medium whitespace-nowrap">
                      {isReturned ? (
                        <span className="text-emerald-700 font-bold">{entry.actualInTime}</span>
                      ) : (
                        <span className="text-amber-600 font-semibold text-[10px] bg-amber-50 px-1 py-0.5 rounded border border-amber-200">
                          Outside
                        </span>
                      )}
                    </td>
                    <td className="border border-black px-2 py-2 text-center">
                      {entry.returnSign ? (
                        <div className="flex items-center justify-center gap-1">
                          <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Signed
                          </span>
                          <button
                            onClick={() => setSelectedSignature({ title: `Return Signature - ${entry.name}`, image: entry.returnSign! })}
                            className="text-blue-600 hover:text-blue-800 no-print p-0.5"
                            title="View Signature"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : isReturned ? (
                        <span className="text-[10px] text-gray-400 italic">Marked</span>
                      ) : (
                        <span className="text-[10px] text-gray-400 italic">-</span>
                      )}
                    </td>
                    <td className="border border-black px-2 py-2 text-center no-print whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        {!isReturned && (
                          <button
                            onClick={() => onMarkReturned(entry)}
                            className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-semibold flex items-center gap-1 shadow-xs cursor-pointer"
                            title="Mark as Returned"
                          >
                            <CheckCircle2 className="w-3 h-3" /> Return
                          </button>
                        )}
                        <button
                          onClick={() => onEdit(entry)}
                          className="p-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded border border-blue-200 transition cursor-pointer"
                          title="Edit Entry"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => onDelete(entry.id)}
                          className="p-1 bg-red-50 text-red-600 hover:bg-red-100 rounded border border-red-200 transition cursor-pointer"
                          title="Delete Entry"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Signature Modal Preview */}
      {selectedSignature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 border border-gray-200 text-center">
            <h3 className="text-sm font-bold text-gray-800 mb-3">{selectedSignature.title}</h3>
            <div className="border border-gray-300 rounded-lg p-2 bg-gray-50 mb-4 inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedSignature.image}
                alt="Digital Signature"
                className="max-h-32 object-contain mx-auto"
              />
            </div>
            <div>
              <button
                onClick={() => setSelectedSignature(null)}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
