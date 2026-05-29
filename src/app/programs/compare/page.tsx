'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import ProgramComparison from '@/components/programs/ProgramComparison';
import { Program } from '@/types/program';
import { programDatabase } from '@/lib/programDatabase';

export default function ComparePage() {
  const searchParams = useSearchParams();
  const [program1, setProgram1] = useState<Program | null>(null);
  const [program2, setProgram2] = useState<Program | null>(null);
  const [allPrograms, setAllPrograms] = useState<Program[]>([]);
  const [selectedId1, setSelectedId1] = useState<string>('');
  const [selectedId2, setSelectedId2] = useState<string>('');

  useEffect(() => {
    // Load all programs
    setAllPrograms(programDatabase);

    // Get program IDs from URL params
    const id1 = searchParams.get('program1');
    const id2 = searchParams.get('program2');

    if (id1) {
      const p1 = programDatabase.find(p => p.id === id1);
      if (p1) {
        setProgram1(p1);
        setSelectedId1(id1);
      }
    }

    if (id2) {
      const p2 = programDatabase.find(p => p.id === id2);
      if (p2) {
        setProgram2(p2);
        setSelectedId2(id2);
      }
    }
  }, [searchParams]);

  const handleProgram1Change = (id: string) => {
    setSelectedId1(id);
    const p = programDatabase.find(p => p.id === id);
    if (p) setProgram1(p);
  };

  const handleProgram2Change = (id: string) => {
    setSelectedId2(id);
    const p = programDatabase.find(p => p.id === id);
    if (p) setProgram2(p);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Program Selection */}
        {(!program1 || !program2) && (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 mb-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Select Programs to Compare
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Program 1
                </label>
                <select
                  value={selectedId1}
                  onChange={(e) => handleProgram1Change(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                >
                  <option value="">Select a program</option>
                  {allPrograms.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Program 2
                </label>
                <select
                  value={selectedId2}
                  onChange={(e) => handleProgram2Change(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                >
                  <option value="">Select a program</option>
                  {allPrograms.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Comparison */}
        {program1 && program2 && (
          <ProgramComparison
            program1={program1}
            program2={program2}
            userGoal="muscle-gain"
            userExperience="intermediate"
            availableTime={300}
          />
        )}
      </div>
    </div>
  );
}
