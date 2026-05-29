'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CalendarScheduler from '@/components/programs/CalendarScheduler';
import { Program } from '@/types/program';

export default function SchedulePage() {
  const router = useRouter();
  const [program, setProgram] = useState<Program | null>(null);

  useEffect(() => {
    // Load active program from localStorage
    const activeProgram = localStorage.getItem('activeProgram');
    if (activeProgram) {
      setProgram(JSON.parse(activeProgram));
    } else {
      // Redirect to programs page if no active program
      router.push('/programs');
    }
  }, [router]);

  if (!program) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading schedule...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CalendarScheduler
          program={program}
          onScheduleGenerated={(schedule) => {
            localStorage.setItem('workoutSchedule', JSON.stringify(schedule));
          }}
        />
      </div>
    </div>
  );
}
