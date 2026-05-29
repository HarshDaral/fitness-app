'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WorkoutLogger } from '@/components/workouts/WorkoutLogger';
import { WorkoutCalendar } from '@/components/workouts/WorkoutCalendar';
import { WorkoutStats } from '@/components/workouts/WorkoutStats';
import { MeasurementsTracker } from '@/components/workouts/MeasurementsTracker';
import { WorkoutRoutines } from '@/components/workouts/WorkoutRoutines';
import { WorkoutPrograms } from '@/components/workouts/WorkoutPrograms';
import { CameraWorkoutInterface } from '@/components/workouts/CameraWorkoutInterface';
import { WorkoutOnboarding, UserWorkoutProfile } from '@/components/workouts/WorkoutOnboarding';
import { WorkoutSession } from '@/types/workout';
import { Navigation } from '@/components/ui/Navigation';

interface WorkoutProgram {
  id: string;
  name: string;
  description: string;
  level: string;
  goal: string;
  equipment: string;
  duration: string;
  routinesCount: number;
}

type TabType = 'calendar' | 'routines' | 'programs' | 'statistics' | 'measurements';
type WorkoutMode = 'selection' | 'manual' | 'camera';

interface Measurement {
  id: string;
  type: 'weight' | 'body_fat' | 'muscle_mass' | 'chest' | 'waist' | 'arms' | 'thighs' | 'custom';
  value: number;
  unit: string;
  date: Date;
  notes?: string;
}

export default function WorkoutsPage() {
  const [isLogging, setIsLogging] = useState(false);
  const [workoutMode, setWorkoutMode] = useState<WorkoutMode>('selection');
  const [activeTab, setActiveTab] = useState<TabType>('calendar');
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [userProfile, setUserProfile] = useState<UserWorkoutProfile | null>(null);
  const [workoutHistory, setWorkoutHistory] = useState<WorkoutSession[]>([
    {
      id: 'workout_1',
      userId: 'user_1',
      name: 'Push Day',
      exercises: [
        {
          id: 'ex_1',
          exerciseId: 'bench_press',
          exerciseName: 'Bench Press',
          sets: [
            { id: 'set_1', reps: 12, weight: 60, completed: true, restTime: 90 },
            { id: 'set_2', reps: 10, weight: 65, completed: true, restTime: 90 },
            { id: 'set_3', reps: 8, weight: 70, completed: true, restTime: 90 }
          ],
          targetSets: 3,
          targetReps: 10
        }
      ],
      startTime: new Date(2026, 1, 20),
      endTime: new Date(2026, 1, 20),
      duration: 45,
      totalVolume: 585,
      tags: ['push', 'chest'],
      isTemplate: false,
      createdAt: new Date(2026, 1, 20),
      updatedAt: new Date(2026, 1, 20)
    },
    {
      id: 'workout_2',
      userId: 'user_1',
      name: 'Leg Day',
      exercises: [],
      startTime: new Date(2026, 1, 19),
      endTime: new Date(2026, 1, 19),
      duration: 50,
      totalVolume: 720,
      tags: ['legs'],
      isTemplate: false,
      createdAt: new Date(2026, 1, 19),
      updatedAt: new Date(2026, 1, 19)
    },
    {
      id: 'workout_3',
      userId: 'user_1',
      name: 'Upper Body',
      exercises: [],
      startTime: new Date(2026, 1, 18),
      endTime: new Date(2026, 1, 18),
      duration: 40,
      totalVolume: 450,
      tags: ['upper'],
      isTemplate: false,
      createdAt: new Date(2026, 1, 18),
      updatedAt: new Date(2026, 1, 18)
    }
  ]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('userWorkoutProfile');
    if (saved) {
      setUserProfile(JSON.parse(saved));
    } else {
      setShowOnboarding(true);
    }
  }, []);

  const calculateStreak = () => {
    if (workoutHistory.length === 0) return 0;
    
    const sortedWorkouts = [...workoutHistory].sort((a, b) => 
      new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    for (const workout of sortedWorkouts) {
      const workoutDate = new Date(workout.startTime);
      workoutDate.setHours(0, 0, 0, 0);
      
      const daysDiff = Math.floor((currentDate.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === streak) {
        streak++;
      } else if (daysDiff > streak) {
        break;
      }
    }
    
    return streak;
  };

  const getWorkoutsThisWeek = () => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    return workoutHistory.filter(w => new Date(w.startTime) >= weekStart).length;
  };

  const totalWorkouts = workoutHistory.length;
  const currentStreak = calculateStreak();
  const weeklyGoal = userProfile?.daysPerWeek || 4;
  const workoutsThisWeek = getWorkoutsThisWeek();
  const weeklyProgress = Math.min((workoutsThisWeek / weeklyGoal) * 100, 100);

  const getQuickWorkouts = () => {
    if (!userProfile) {
      return [
        { id: 1, name: 'Full Body Strength', duration: '60min', exercises: 7, icon: '💪', gradient: 'from-blue-500 to-blue-600' },
        { id: 2, name: 'Cardio & Strength', duration: '60min', exercises: 6, icon: '🏃', gradient: 'from-green-500 to-emerald-600' },
        { id: 3, name: 'Core & Balance', duration: '60min', exercises: 6, icon: '🧘', gradient: 'from-purple-500 to-purple-600' },
        { id: 4, name: 'Flexibility Flow', duration: '60min', exercises: 5, icon: '🤸', gradient: 'from-pink-500 to-rose-600' },
      ];
    }

    const duration = `${userProfile.sessionDuration}min`;
    
    if (userProfile.goal === 'lose_weight') {
      return [
        { id: 1, name: 'HIIT Cardio Burn', duration, exercises: 6, icon: '🔥', gradient: 'from-red-500 to-orange-600' },
        { id: 2, name: 'Full Body Circuit', duration, exercises: 8, icon: '💪', gradient: 'from-orange-500 to-amber-600' },
        { id: 3, name: 'Cardio & Core', duration, exercises: 7, icon: '🏃', gradient: 'from-yellow-500 to-orange-600' },
        { id: 4, name: 'Fat Burning Mix', duration, exercises: 6, icon: '⚡', gradient: 'from-red-500 to-pink-600' },
      ];
    } else if (userProfile.goal === 'build_muscle') {
      return [
        { id: 1, name: 'Push Day', duration, exercises: 6, icon: '💪', gradient: 'from-blue-500 to-indigo-600' },
        { id: 2, name: 'Pull Day', duration, exercises: 6, icon: '🏋️', gradient: 'from-green-500 to-teal-600' },
        { id: 3, name: 'Leg Day', duration, exercises: 7, icon: '🦵', gradient: 'from-purple-500 to-violet-600' },
        { id: 4, name: 'Arms & Shoulders', duration, exercises: 8, icon: '💪', gradient: 'from-indigo-500 to-blue-600' },
      ];
    } else {
      return [
        { id: 1, name: 'Full Body Strength', duration, exercises: 7, icon: '💪', gradient: 'from-blue-500 to-cyan-600' },
        { id: 2, name: 'Cardio & Strength', duration, exercises: 6, icon: '🏃', gradient: 'from-green-500 to-emerald-600' },
        { id: 3, name: 'Core & Balance', duration, exercises: 6, icon: '🧘', gradient: 'from-purple-500 to-fuchsia-600' },
        { id: 4, name: 'Flexibility & Mobility', duration, exercises: 5, icon: '🤸', gradient: 'from-pink-500 to-rose-600' },
      ];
    }
  };

  const quickWorkouts = getQuickWorkouts();

  const handleCompleteOnboarding = (profile: UserWorkoutProfile) => {
    setUserProfile(profile);
    localStorage.setItem('userWorkoutProfile', JSON.stringify(profile));
    setShowOnboarding(false);
  };

  const handleSkipOnboarding = () => {
    setShowOnboarding(false);
  };

  const handleStartWorkout = () => {
    setIsLogging(true);
    setWorkoutMode('selection');
  };

  const handleSelectWorkoutMode = (mode: 'manual' | 'camera') => {
    setWorkoutMode(mode);
  };

  const handleSaveWorkout = (workout: WorkoutSession) => {
    setWorkoutHistory(prev => [workout, ...prev]);
    setIsLogging(false);
  };

  const handleCancelWorkout = () => {
    setIsLogging(false);
    setWorkoutMode('selection');
  };

  const handleAddMeasurement = (measurement: Omit<Measurement, 'id'>) => {
    const newMeasurement: Measurement = {
      ...measurement,
      id: `measurement_${Date.now()}`
    };
    setMeasurements(prev => [newMeasurement, ...prev]);
  };

  if (isLogging) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navigation />
        
        {workoutMode === 'selection' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h1 className="text-4xl font-bold gradient-text mb-4">
                Choose Your Training Mode
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Select how you want to train today
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                onClick={() => handleSelectWorkoutMode('manual')}
                className="glass-card p-8 cursor-pointer hover:scale-105 transition-all duration-300 group"
              >
                <div className="text-center">
                  <motion.div 
                    className="text-6xl mb-6"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                  >
                    📝
                  </motion.div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                    Manual Logging
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Traditional workout tracking with full control over every detail
                  </p>
                  <div className="space-y-3 text-left">
                    <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                      <span className="text-primary">✓</span>
                      <span>Track sets, reps & weights</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                      <span className="text-primary">✓</span>
                      <span>Build custom routines</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                      <span className="text-primary">✓</span>
                      <span>Works with any equipment</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                onClick={() => handleSelectWorkoutMode('camera')}
                className="glass-card p-8 cursor-pointer hover:scale-105 transition-all duration-300 group relative overflow-hidden"
              >
                <div className="absolute top-4 right-4">
                  <span className="bg-gradient-to-r from-primary to-secondary text-white text-xs px-3 py-1 rounded-full font-medium">
                    AI Powered
                  </span>
                </div>
                <div className="text-center">
                  <motion.div 
                    className="text-6xl mb-6"
                    whileHover={{ scale: 1.1, rotate: -5 }}
                  >
                    📹
                  </motion.div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                    AI Camera Trainer
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Real-time form analysis and coaching powered by AI
                  </p>
                  <div className="space-y-3 text-left">
                    <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                      <span className="text-primary">✓</span>
                      <span>Real-time pose detection</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                      <span className="text-primary">✓</span>
                      <span>Automatic rep counting</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                      <span className="text-primary">✓</span>
                      <span>Form feedback & scoring</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="text-center mt-8">
              <button
                onClick={handleCancelWorkout}
                className="btn-secondary px-8 py-3"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {workoutMode === 'manual' && (
          <WorkoutLogger
            onSave={handleSaveWorkout}
            onCancel={handleCancelWorkout}
          />
        )}

        {workoutMode === 'camera' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold gradient-text">
                  AI Camera Trainer
                </h1>
                <button onClick={handleCancelWorkout} className="btn-secondary">
                  End Session
                </button>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Position yourself in front of the camera. AI will track your form and count reps automatically.
              </p>
            </div>
            
            <CameraWorkoutInterface onCancel={handleCancelWorkout} />
          </div>
        )}
      </div>
    );
  }

  const tabs = [
    { id: 'calendar' as const, name: 'Calendar', icon: '📅' },
    { id: 'routines' as const, name: 'Routines', icon: '📝' },
    { id: 'programs' as const, name: 'Programs', icon: '📋' },
    { id: 'statistics' as const, name: 'Statistics', icon: '📊' },
    { id: 'measurements' as const, name: 'Measurements', icon: '📏' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />
      
      {showOnboarding && (
        <WorkoutOnboarding
          onComplete={handleCompleteOnboarding}
          onSkip={handleSkipOnboarding}
        />
      )}
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <motion.div 
          className="mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-5xl font-bold gradient-text mb-3">
                Train
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                {userProfile ? `${userProfile.fitnessLevel.charAt(0).toUpperCase() + userProfile.fitnessLevel.slice(1)} • ${userProfile.goal.replace('_', ' ')}` : 'Your transformation starts here'}
              </p>
            </div>
            <div className="flex gap-4">
              {userProfile && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowOnboarding(true)}
                  className="btn-secondary px-6 py-3"
                >
                  ⚙️ Edit Goals
                </motion.button>
              )}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleStartWorkout}
                className="btn-primary px-8 py-4 text-lg font-semibold"
              >
                <span className="mr-2">🚀</span>
                <span>Start Training</span>
              </motion.button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6 bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-2 border-blue-500/20"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 dark:text-blue-400 text-sm font-medium mb-1">Total Workouts</p>
                  <p className="text-4xl font-bold text-gray-900 dark:text-white">{totalWorkouts}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">All time</p>
                </div>
                <div className="text-5xl opacity-80">💪</div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6 bg-gradient-to-br from-green-500/10 to-green-600/10 border-2 border-green-500/20"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 dark:text-green-400 text-sm font-medium mb-1">Current Streak</p>
                  <p className="text-4xl font-bold text-gray-900 dark:text-white">{currentStreak} days</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">Keep it up!</p>
                </div>
                <div className="text-5xl opacity-80">🔥</div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-6 bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-2 border-purple-500/20"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 dark:text-purple-400 text-sm font-medium mb-1">Weekly Goal</p>
                  <p className="text-4xl font-bold text-gray-900 dark:text-white">{workoutsThisWeek}/{weeklyGoal}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">This week</p>
                </div>
                <div className="text-5xl opacity-80">🎯</div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card p-6 bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-2 border-orange-500/20"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-600 dark:text-orange-400 text-sm font-medium mb-1">Progress</p>
                  <p className="text-4xl font-bold text-gray-900 dark:text-white">{Math.round(weeklyProgress)}%</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">Weekly target</p>
                </div>
                <div className="text-5xl opacity-80">📈</div>
              </div>
            </motion.div>
          </div>

          {/* Quick Start Workouts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-8"
          >
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Quick Start Workouts
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {quickWorkouts.map((workout, index) => (
                <motion.button
                  key={workout.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleStartWorkout}
                  className={`glass-card p-6 bg-gradient-to-br ${workout.gradient} text-white text-left hover:shadow-xl transition-all`}
                >
                  <div className="text-4xl mb-4">{workout.icon}</div>
                  <h4 className="font-bold text-lg mb-2">
                    {workout.name}
                  </h4>
                  <p className="text-sm text-white/80">
                    {workout.duration} • {workout.exercises} exercises
                  </p>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-center mb-8">
          <div className="glass-card p-2 inline-flex space-x-2">
            {tabs.map((tab) => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`
                  flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium transition-all
                  ${activeTab === tab.id
                    ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }
                `}
              >
                <span className="text-lg">{tab.icon}</span>
                <span className="hidden sm:inline">{tab.name}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'calendar' && (
              <WorkoutCalendar
                workouts={workoutHistory}
                onDateSelect={setSelectedDate}
                selectedDate={selectedDate}
              />
            )}

            {activeTab === 'routines' && (
              <WorkoutRoutines
                onStartRoutine={(routine) => {
                  console.log('Starting routine:', routine);
                  handleStartWorkout();
                }}
              />
            )}

            {activeTab === 'programs' && (
              <WorkoutPrograms
                onSelectProgram={(program: WorkoutProgram) => {
                  console.log('Selected program:', program);
                }}
              />
            )}

            {activeTab === 'statistics' && (
              <WorkoutStats
                workouts={workoutHistory}
                selectedDate={selectedDate}
              />
            )}

            {activeTab === 'measurements' && (
              <MeasurementsTracker
                measurements={measurements}
                onAddMeasurement={handleAddMeasurement}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}