'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, AlertTriangle, Download, RefreshCw } from 'lucide-react';
import { CalendarScheduler, ScheduledWorkout, ScheduleConflict, SchedulePreferences } from '@/lib/calendarScheduler';
import { Program } from '@/types/program';

interface CalendarSchedulerProps {
  program: Program;
  onScheduleGenerated?: (schedule: ScheduledWorkout[]) => void;
}

export default function CalendarSchedulerComponent({ program, onScheduleGenerated }: CalendarSchedulerProps) {
  const [schedule, setSchedule] = useState<ScheduledWorkout[]>([]);
  const [conflicts, setConflicts] = useState<ScheduleConflict[]>([]);
  const [preferences, setPreferences] = useState<SchedulePreferences>({
    preferredDays: [1, 2, 3, 4, 5], // Monday-Friday
    preferredTimes: [{ start: '06:00', end: '08:00' }, { start: '17:00', end: '20:00' }],
    avoidDays: [],
    minRestDays: 1
  });
  const [selectedWeek, setSelectedWeek] = useState(0);
  const [draggedWorkout, setDraggedWorkout] = useState<ScheduledWorkout | null>(null);

  const scheduler = new CalendarScheduler();

  useEffect(() => {
    generateSchedule();
  }, [program, preferences]);

  const generateSchedule = () => {
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    
    const newSchedule = scheduler.generateSchedule(program, startDate, preferences);
    const newConflicts = scheduler.detectConflicts(newSchedule, preferences);
    
    setSchedule(newSchedule);
    setConflicts(newConflicts);
    onScheduleGenerated?.(newSchedule);
  };

  const handleDragStart = (workout: ScheduledWorkout) => {
    setDraggedWorkout(workout);
  };

  const handleDrop = (date: Date) => {
    if (!draggedWorkout) return;

    const updatedSchedule = schedule.map(w =>
      w.id === draggedWorkout.id
        ? { ...w, scheduledDate: date }
        : w
    );

    setSchedule(updatedSchedule);
    setConflicts(scheduler.detectConflicts(updatedSchedule, preferences));
    setDraggedWorkout(null);
  };

  const togglePreferredDay = (day: number) => {
    setPreferences(prev => ({
      ...prev,
      preferredDays: prev.preferredDays.includes(day)
        ? prev.preferredDays.filter(d => d !== day)
        : [...prev.preferredDays, day]
    }));
  };

  const exportSchedule = () => {
    const icalData = scheduler.exportToICal(schedule, program);
    const blob = new Blob([icalData], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${program.name.replace(/\s+/g, '-')}-schedule.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const weekWorkouts = schedule.filter(w => {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() + selectedWeek * 7);
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    
    return w.scheduledDate >= weekStart && w.scheduledDate < weekEnd;
  });

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar className="w-6 h-6 text-blue-500" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Workout Schedule
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {program.name} - {program.durationWeeks} weeks
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={generateSchedule}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Regenerate
          </button>
          <button
            onClick={exportSchedule}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Conflicts Alert */}
      {conflicts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-yellow-900 dark:text-yellow-200 mb-2">
                {conflicts.length} Scheduling Conflict{conflicts.length > 1 ? 's' : ''} Detected
              </h3>
              <div className="space-y-2">
                {conflicts.slice(0, 3).map((conflict, index) => (
                  <div key={index} className="text-sm text-yellow-800 dark:text-yellow-300">
                    <span className="font-medium">
                      {conflict.date.toLocaleDateString()}:
                    </span>{' '}
                    {conflict.reason}
                    <span className="block text-xs text-yellow-700 dark:text-yellow-400 mt-1">
                      💡 {conflict.suggestion}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Preferences */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
          Schedule Preferences
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Preferred Workout Days
            </label>
            <div className="flex gap-2">
              {dayNames.map((day, index) => (
                <button
                  key={index}
                  onClick={() => togglePreferredDay(index)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    preferences.preferredDays.includes(index)
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Minimum Rest Days Between Workouts
            </label>
            <input
              type="number"
              min="0"
              max="3"
              value={preferences.minRestDays}
              onChange={(e) => setPreferences(prev => ({
                ...prev,
                minRestDays: parseInt(e.target.value)
              }))}
              className="w-24 px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Week Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setSelectedWeek(Math.max(0, selectedWeek - 1))}
          disabled={selectedWeek === 0}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous Week
        </button>
        
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Week {selectedWeek + 1} of {program.durationWeeks}
        </span>
        
        <button
          onClick={() => setSelectedWeek(Math.min(program.durationWeeks - 1, selectedWeek + 1))}
          disabled={selectedWeek >= program.durationWeeks - 1}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next Week
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
          {dayNames.map((day, index) => (
            <div
              key={index}
              className="p-4 text-center font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 min-h-[400px]">
          {Array.from({ length: 7 }).map((_, dayIndex) => {
            const date = new Date();
            date.setDate(date.getDate() + selectedWeek * 7 + dayIndex);
            date.setHours(0, 0, 0, 0);
            
            const dayWorkouts = weekWorkouts.filter(w =>
              w.scheduledDate.toDateString() === date.toDateString()
            );

            return (
              <div
                key={dayIndex}
                className="border-r border-b border-gray-200 dark:border-gray-700 p-3 min-h-[120px]"
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(date)}
              >
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                  {date.getDate()}
                </div>

                <AnimatePresence>
                  {dayWorkouts.map(workout => (
                    <motion.div
                      key={workout.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      draggable
                      onDragStart={() => handleDragStart(workout)}
                      className="bg-blue-100 dark:bg-blue-900/30 border border-blue-300 dark:border-blue-700 rounded p-2 mb-2 cursor-move hover:shadow-md transition-shadow"
                    >
                      <div className="text-xs font-semibold text-blue-900 dark:text-blue-200">
                        {workout.workoutDay.name}
                      </div>
                      <div className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                        {workout.workoutDay.exercises.length} exercises
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-600 dark:text-gray-400">Total Workouts</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {schedule.length}
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-600 dark:text-gray-400">Workouts/Week</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {program.workoutSplit.daysPerWeek}
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-600 dark:text-gray-400">Conflicts</div>
          <div className={`text-2xl font-bold mt-1 ${
            conflicts.length > 0 ? 'text-yellow-600 dark:text-yellow-500' : 'text-green-600 dark:text-green-500'
          }`}>
            {conflicts.length}
          </div>
        </div>
      </div>
    </div>
  );
}
