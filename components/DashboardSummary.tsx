'use client';

import React from 'react';
import { MovementEntry } from '@/types/register';
import { ClipboardList, CalendarDays, ExternalLink, CheckCircle2, TrendingUp } from 'lucide-react';

interface DashboardSummaryProps {
  entries: MovementEntry[];
}

export default function DashboardSummary({ entries }: DashboardSummaryProps) {
  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonth = todayStr.substring(0, 7); // YYYY-MM

  const totalEntries = entries.length;
  const todaysEntries = entries.filter((e) => e.date === todayStr).length;
  const currentlyOutside = entries.filter((e) => !e.actualInTime || e.actualInTime.trim() === '').length;
  const returnedPersons = entries.filter((e) => e.actualInTime && e.actualInTime.trim() !== '').length;
  const monthlyEntries = entries.filter((e) => e.date && e.date.startsWith(currentMonth)).length;

  const stats = [
    {
      label: 'Total Entries',
      value: totalEntries,
      icon: ClipboardList,
      color: 'bg-blue-50 text-blue-700 border-blue-200',
      iconBg: 'bg-blue-600 text-white',
    },
    {
      label: "Today's Entries",
      value: todaysEntries,
      icon: CalendarDays,
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      iconBg: 'bg-indigo-600 text-white',
    },
    {
      label: 'Currently Outside',
      value: currentlyOutside,
      icon: ExternalLink,
      color: 'bg-amber-50 text-amber-700 border-amber-200',
      iconBg: 'bg-amber-600 text-white',
    },
    {
      label: 'Returned Persons',
      value: returnedPersons,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      iconBg: 'bg-emerald-600 text-white',
    },
    {
      label: 'Monthly Entries',
      value: monthlyEntries,
      icon: TrendingUp,
      color: 'bg-purple-50 text-purple-700 border-purple-200',
      iconBg: 'bg-purple-600 text-white',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <div
            key={idx}
            className={`p-4 rounded-xl border ${stat.color} shadow-xs flex items-center justify-between transition hover:shadow-md`}
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{stat.label}</p>
              <p className="text-2xl font-extrabold mt-1">{stat.value}</p>
            </div>
            <div className={`p-3 rounded-lg shadow-xs ${stat.iconBg}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
