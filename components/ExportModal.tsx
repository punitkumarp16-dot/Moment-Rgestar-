'use client';

import React, { useState } from 'react';
import { MovementEntry } from '@/types/register';
import { X, FileSpreadsheet, FileText, Printer, Download, Calendar } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: MovementEntry[];
}

export default function ExportModal({ isOpen, onClose, entries }: ExportModalProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7));

  if (!isOpen) return null;

  // Export to Excel (All)
  const handleExportExcelAll = () => {
    const dataToExport = entries.map((e, idx) => ({
      'Sl No': idx + 1,
      'Date': e.date,
      'Name of the Person': e.name,
      'Reason for Going Out': e.reason,
      'Out Time': e.outTime,
      'In Time (Expected)': e.expectedInTime,
      'Sign (Out)': e.outSign ? '[Signed]' : '',
      'In Time (Actual)': e.actualInTime || '',
      'Sign (Return)': e.returnSign ? '[Signed]' : '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Movement Register');
    XLSX.writeFile(workbook, `Movement_Register_All_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Export Monthly Excel
  const handleExportExcelMonthly = () => {
    const filtered = entries.filter((e) => e.date && e.date.startsWith(selectedMonth));
    const dataToExport = filtered.map((e, idx) => ({
      'Sl No': idx + 1,
      'Date': e.date,
      'Name of the Person': e.name,
      'Reason for Going Out': e.reason,
      'Out Time': e.outTime,
      'In Time (Expected)': e.expectedInTime,
      'Sign (Out)': e.outSign ? '[Signed]' : '',
      'In Time (Actual)': e.actualInTime || '',
      'Sign (Return)': e.returnSign ? '[Signed]' : '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `Movement_${selectedMonth}`);
    XLSX.writeFile(workbook, `Movement_Register_${selectedMonth}.xlsx`);
  };

  // Export to PDF (All / Filtered)
  const handleExportPDF = (filteredEntries: MovementEntry[], titleSuffix: string) => {
    const doc = new jsPDF('p', 'mm', 'a4');

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('MOVEMENT REGISTER', doc.internal.pageSize.getWidth() / 2, 15, { align: 'center' });

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated on: ${new Date().toLocaleDateString()} (${titleSuffix})`, doc.internal.pageSize.getWidth() / 2, 22, { align: 'center' });

    const tableColumn = [
      'Date',
      'Name of the Person',
      'Reason for Going Out',
      'Out Time',
      'In Time (Expected)',
      'Sign (Out)',
      'In Time (Actual)',
      'Sign (Return)',
    ];

    const tableRows = filteredEntries.map((e) => [
      e.date,
      e.name,
      e.reason,
      e.outTime,
      e.expectedInTime,
      e.outSign ? 'Signed' : '',
      e.actualInTime || '',
      e.returnSign ? 'Signed' : '',
    ]);

    autoTable(doc, {
      startY: 28,
      head: [tableColumn],
      body: tableRows,
      theme: 'grid',
      headStyles: {
        fillColor: [230, 230, 230],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        halign: 'center',
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
      },
      bodyStyles: {
        textColor: [0, 0, 0],
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
      },
      columnStyles: {
        0: { cellWidth: 22, halign: 'center' },
        1: { cellWidth: 28 },
        2: { cellWidth: 45 },
        3: { cellWidth: 18, halign: 'center' },
        4: { cellWidth: 18, halign: 'center' },
        5: { cellWidth: 18, halign: 'center' },
        6: { cellWidth: 18, halign: 'center' },
        7: { cellWidth: 18, halign: 'center' },
      },
      styles: { fontSize: 8, cellPadding: 2 },
      didDrawPage: (data) => {
        // Footer page number
        const pageCount = doc.internal.pages.length;
        doc.setFontSize(8);
        doc.text(`Page ${data.pageNumber}`, doc.internal.pageSize.getWidth() / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
      },
    });

    doc.save(`Movement_Register_${titleSuffix.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-200 animate-in fade-in zoom-in duration-200">
        <div className="bg-gray-900 text-white px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Download className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-bold uppercase tracking-wider">Export & Print Register</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-lg transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Print Register */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
            <div>
              <h3 className="text-sm font-bold text-gray-800">Print Official Register</h3>
              <p className="text-xs text-gray-500">Opens browser print preview for A4 portrait office register.</p>
            </div>
            <button
              onClick={() => {
                onClose();
                window.print();
              }}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
          </div>

          {/* PDF All */}
          <div className="flex items-center justify-between p-3 bg-blue-50/50 rounded-lg border border-blue-200">
            <div>
              <h3 className="text-sm font-bold text-blue-900">Download All as PDF</h3>
              <p className="text-xs text-blue-600">Export complete movement register history to PDF.</p>
            </div>
            <button
              onClick={() => {
                onClose();
                handleExportPDF(entries, 'All_Records');
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <FileText className="w-4 h-4" /> PDF
            </button>
          </div>

          {/* Excel All */}
          <div className="flex items-center justify-between p-3 bg-emerald-50/50 rounded-lg border border-emerald-200">
            <div>
              <h3 className="text-sm font-bold text-emerald-900">Export All as Excel</h3>
              <p className="text-xs text-emerald-600">Export all records to spreadsheet (.xlsx).</p>
            </div>
            <button
              onClick={() => {
                onClose();
                handleExportExcelAll();
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" /> Excel
            </button>
          </div>

          {/* Date Record Download */}
          <div className="p-3 bg-purple-50/50 rounded-lg border border-purple-200 space-y-2">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-purple-900">Individual Date Records</h3>
                <p className="text-xs text-purple-600">Download records for a specific date.</p>
              </div>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-2 py-1 text-xs border border-purple-300 rounded bg-white text-purple-900 font-medium"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => {
                  const filtered = entries.filter((e) => e.date === selectedDate);
                  onClose();
                  handleExportPDF(filtered, `Date_${selectedDate}`);
                }}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded flex items-center gap-1 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" /> PDF
              </button>
            </div>
          </div>

          {/* Monthly Record Download */}
          <div className="p-3 bg-indigo-50/50 rounded-lg border border-indigo-200 space-y-2">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-indigo-900">Monthly Register</h3>
                <p className="text-xs text-indigo-600">Download records for a specific month.</p>
              </div>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-2 py-1 text-xs border border-indigo-300 rounded bg-white text-indigo-900 font-medium"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => {
                  const filtered = entries.filter((e) => e.date && e.date.startsWith(selectedMonth));
                  onClose();
                  handleExportPDF(filtered, `Month_${selectedMonth}`);
                }}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded flex items-center gap-1 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" /> PDF
              </button>
              <button
                onClick={() => {
                  onClose();
                  handleExportExcelMonthly();
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded flex items-center gap-1 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
