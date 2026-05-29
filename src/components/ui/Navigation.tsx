'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { XPProgressBar } from '@/components/gamification/XPProgressBar';
import { LevelBadge } from '@/components/gamification/LevelBadge';
import { UserXP } from '@/types/program';

export function Navigation() {
  const { user, logout } = useAuth();
  const [userXP, setUserXP] = useState<UserXP | null>(null);
  const [showXPDetails, setShowXPDetails] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  useEffect(() => {
    // Load user XP from localStorage
    const loadXP = () => {
      const savedXP = localStorage.getItem('userXP');
      if (savedXP) {
        setUserXP(JSON.parse(savedXP));
      } else {
        // Initialize default XP
        const defaultXP: UserXP = {
          totalXP: 0,
          level: 1,
          currentLevelXP: 0,
          nextLevelXP: 1000,
          xpSources: {
            workoutCompletion: 0,
            streakBonus: 0,
            milestones: 0,
            perfectWeeks: 0,
          },
        };
        setUserXP(defaultXP);
        localStorage.setItem('userXP', JSON.stringify(defaultXP));
      }
    };

    loadXP();

    // Listen for XP updates
    const handleXPUpdate = () => {
      loadXP();
    };

    globalThis.addEventListener('xpUpdated', handleXPUpdate);
    return () => globalThis.removeEventListener('xpUpdated', handleXPUpdate);
  }, []);

  const handleDropdownToggle = (dropdown: string) => {
    setActiveDropdown(activeDropdown === dropdown ? null : dropdown);
  };

  const closeDropdowns = () => {
    setActiveDropdown(null);
  };

  return (
    <nav className="nav-blur sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="text-2xl font-bold gradient-text"
            >
              💪 FitAI
            </motion.div>
          </Link>

          {/* Primary Navigation - Transformation Journey */}
          <div className="hidden md:flex items-center space-x-8">
            {/* Home */}
            <Link
              href="/"
              className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-amber-500 dark:hover:text-amber-400 transition-all duration-300 font-medium"
            >
              <span className="text-lg">🏠</span>
              <span>Home</span>
            </Link>

            {/* Train */}
            <div className="relative group">
              <button
                onClick={() => handleDropdownToggle('train')}
                className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-red-500 dark:hover:text-red-400 transition-all duration-300 font-medium"
              >
                <span className="text-lg">💪</span>
                <span>Train</span>
                <motion.svg 
                  className="w-4 h-4" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                  animate={{ rotate: activeDropdown === 'train' ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </motion.svg>
              </button>
              
              {activeDropdown === 'train' && (
                <motion.div 
                  className="absolute left-0 mt-2 w-64 glass-card z-50"
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="py-2">
                    <Link href="/workouts" className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-red-500/10 hover:text-red-500 transition-all duration-200">
                      <div className="flex items-center space-x-3">
                        <span>🏋️</span>
                        <div>
                          <div className="font-medium">Start Training</div>
                          <div className="text-xs text-gray-500">Begin your workout</div>
                        </div>
                      </div>
                    </Link>
                    <Link href="/programs" className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-red-500/10 hover:text-red-500 transition-all duration-200">
                      <div className="flex items-center space-x-3">
                        <span>📋</span>
                        <div>
                          <div className="font-medium">Programs</div>
                          <div className="text-xs text-gray-500">Structured training plans</div>
                        </div>
                      </div>
                    </Link>
                    <Link href="/form-analysis" className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-red-500/10 hover:text-red-500 transition-all duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span>📹</span>
                          <div>
                            <div className="font-medium">Form Mastery</div>
                            <div className="text-xs text-gray-500">AI-powered analysis</div>
                          </div>
                        </div>
                        <span className="text-xs bg-gradient-to-r from-primary to-secondary text-white px-2 py-1 rounded-full">Pro</span>
                      </div>
                    </Link>
                    <Link href="/exercises" className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-red-500/10 hover:text-red-500 transition-all duration-200">
                      <div className="flex items-center space-x-3">
                        <span>💪</span>
                        <div>
                          <div className="font-medium">Exercise Library</div>
                          <div className="text-xs text-gray-500">Comprehensive database</div>
                        </div>
                      </div>
                    </Link>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Transform */}
            <div className="relative group">
              <button
                onClick={() => handleDropdownToggle('transform')}
                className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-all duration-300 font-medium"
              >
                <span className="text-lg">🔥</span>
                <span>Transform</span>
                <motion.svg 
                  className="w-4 h-4" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                  animate={{ rotate: activeDropdown === 'transform' ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </motion.svg>
              </button>
              
              {activeDropdown === 'transform' && (
                <motion.div 
                  className="absolute left-0 mt-2 w-64 glass-card z-50"
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="py-2">
                    <Link href="/progress" className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-green-500/10 hover:text-green-500 transition-all duration-200">
                      <div className="flex items-center space-x-3">
                        <span>📈</span>
                        <div>
                          <div className="font-medium">Progress Gallery</div>
                          <div className="text-xs text-gray-500">Visual transformation</div>
                        </div>
                      </div>
                    </Link>
                    <Link href="/body-composition" className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-green-500/10 hover:text-green-500 transition-all duration-200">
                      <div className="flex items-center space-x-3">
                        <span>⚖️</span>
                        <div>
                          <div className="font-medium">Body Composition</div>
                          <div className="text-xs text-gray-500">Detailed metrics</div>
                        </div>
                      </div>
                    </Link>
                    <Link href="/achievements" className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-green-500/10 hover:text-green-500 transition-all duration-200">
                      <div className="flex items-center space-x-3">
                        <span>🏆</span>
                        <div>
                          <div className="font-medium">Milestone Celebrations</div>
                          <div className="text-xs text-gray-500">Your victories</div>
                        </div>
                      </div>
                    </Link>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Evolve */}
            <div className="relative group">
              <button
                onClick={() => handleDropdownToggle('evolve')}
                className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-purple-500 dark:hover:text-purple-400 transition-all duration-300 font-medium"
              >
                <span className="text-lg">🧠</span>
                <span>Evolve</span>
                <motion.svg 
                  className="w-4 h-4" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                  animate={{ rotate: activeDropdown === 'evolve' ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </motion.svg>
              </button>
              
              {activeDropdown === 'evolve' && (
                <motion.div 
                  className="absolute left-0 mt-2 w-64 glass-card z-50"
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="py-2">
                    <Link href="/habits" className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-purple-500/10 hover:text-purple-500 transition-all duration-200">
                      <div className="flex items-center space-x-3">
                        <span>🎯</span>
                        <div>
                          <div className="font-medium">Habit Mastery</div>
                          <div className="text-xs text-gray-500">Build lasting change</div>
                        </div>
                      </div>
                    </Link>
                    <Link href="/diet" className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-purple-500/10 hover:text-purple-500 transition-all duration-200">
                      <div className="flex items-center space-x-3">
                        <span>🍎</span>
                        <div>
                          <div className="font-medium">Nutrition Optimization</div>
                          <div className="text-xs text-gray-500">Fuel your transformation</div>
                        </div>
                      </div>
                    </Link>
                    <Link href="/recovery" className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-purple-500/10 hover:text-purple-500 transition-all duration-200">
                      <div className="flex items-center space-x-3">
                        <span>😴</span>
                        <div>
                          <div className="font-medium">Sleep & Recovery</div>
                          <div className="text-xs text-gray-500">Optimize restoration</div>
                        </div>
                      </div>
                    </Link>
                    <Link href="/mental-performance" className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-purple-500/10 hover:text-purple-500 transition-all duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span>🧘</span>
                          <div>
                            <div className="font-medium">Mental Performance</div>
                            <div className="text-xs text-gray-500">Cognitive enhancement</div>
                          </div>
                        </div>
                        <span className="text-xs bg-gradient-to-r from-primary to-secondary text-white px-2 py-1 rounded-full">Pro</span>
                      </div>
                    </Link>
                  </div>
                </motion.div>
              )}
            </div>

            {/* AI - Central Intelligence */}
            <Link
              href="/chat"
              className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-blue-400 dark:hover:text-blue-300 transition-all duration-300 font-medium relative"
            >
              <motion.span 
                className="text-lg"
                animate={{ 
                  textShadow: [
                    "0 0 0px rgba(59, 130, 246, 0)",
                    "0 0 10px rgba(59, 130, 246, 0.5)",
                    "0 0 0px rgba(59, 130, 246, 0)"
                  ]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                ⚡
              </motion.span>
              <span>AI</span>
              <motion.div
                className="absolute -top-1 -right-1 w-2 h-2 bg-blue-400 rounded-full"
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{ 
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </Link>
          </div>

          {/* User Section */}
          <div className="flex items-center space-x-4">
            {/* XP Progress (if user has XP) */}
            {userXP && userXP.totalXP > 0 && (
              <button 
                className="hidden lg:block w-48 focus-ring rounded-lg p-1"
                onMouseEnter={() => setShowXPDetails(true)}
                onMouseLeave={() => setShowXPDetails(false)}
                onFocus={() => setShowXPDetails(true)}
                onBlur={() => setShowXPDetails(false)}
                aria-label="View XP progress details"
              >
                <XPProgressBar userXP={userXP} showDetails={showXPDetails} />
              </button>
            )}

            {/* Level Badge */}
            {userXP && userXP.level > 1 && (
              <div className="hidden lg:block">
                <LevelBadge level={userXP.level} size="sm" animated={false} />
              </div>
            )}

            {/* Upgrade CTA */}
            <motion.button
              className="hidden md:flex items-center space-x-2 bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-full font-medium text-sm hover:shadow-lg transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.span
                animate={{ 
                  textShadow: [
                    "0 0 0px rgba(255, 255, 255, 0)",
                    "0 0 8px rgba(255, 255, 255, 0.8)",
                    "0 0 0px rgba(255, 255, 255, 0)"
                  ]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                ⚡
              </motion.span>
              <span>Unlock Your Potential</span>
            </motion.button>

            {/* User Menu */}
            {user ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-primary transition-colors">
                  <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {user.email?.[0]?.toUpperCase() || 'U'}
                  </div>
                  {userXP && userXP.level > 1 && (
                    <span className="hidden md:inline text-xs bg-primary text-white px-2 py-1 rounded-full">
                      L{userXP.level}
                    </span>
                  )}
                </button>
                
                <div className="absolute right-0 mt-2 w-48 glass-card opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                  <div className="py-2">
                    <Link
                      href="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-primary/10 hover:text-primary transition-all duration-200"
                    >
                      My Profile
                    </Link>
                    <Link
                      href="/settings"
                      className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-primary/10 hover:text-primary transition-all duration-200"
                    >
                      Settings
                    </Link>
                    <Link
                      href="/billing"
                      className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-primary/10 hover:text-primary transition-all duration-200"
                    >
                      Billing & Plans
                    </Link>
                    <hr className="my-2 border-gray-200 dark:border-gray-600" />
                    <button
                      onClick={logout}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-red-500/10 hover:text-red-500 transition-all duration-200"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                href="/profile"
                className="btn-primary text-sm px-4 py-2"
              >
                Start Your Transformation
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setActiveDropdown(activeDropdown === 'mobile' ? null : 'mobile')}
              className="md:hidden text-gray-700 dark:text-gray-300 p-2"
              aria-label="Toggle mobile menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {activeDropdown === 'mobile' ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {activeDropdown === 'mobile' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden"
            >
              <div className="py-4 space-y-2">
                <Link
                  href="/"
                  className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-amber-500/10 hover:text-amber-500 transition-all duration-200 rounded-lg"
                  onClick={closeDropdowns}
                >
                  <span className="text-xl">🏠</span>
                  <span className="font-medium">Home</span>
                </Link>

                <div className="space-y-1">
                  <div className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 font-medium">
                    <span className="text-xl">💪</span>
                    <span>Train</span>
                  </div>
                  <div className="pl-12 space-y-1">
                    <Link href="/workouts" className="block px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-red-500" onClick={closeDropdowns}>
                      Start Training
                    </Link>
                    <Link href="/programs" className="block px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-red-500" onClick={closeDropdowns}>
                      Programs
                    </Link>
                    <Link href="/exercises" className="block px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-red-500" onClick={closeDropdowns}>
                      Exercise Library
                    </Link>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 font-medium">
                    <span className="text-xl">🔥</span>
                    <span>Transform</span>
                  </div>
                  <div className="pl-12 space-y-1">
                    <Link href="/progress" className="block px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-green-500" onClick={closeDropdowns}>
                      Progress Gallery
                    </Link>
                    <Link href="/achievements" className="block px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-green-500" onClick={closeDropdowns}>
                      Achievements
                    </Link>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 font-medium">
                    <span className="text-xl">🧠</span>
                    <span>Evolve</span>
                  </div>
                  <div className="pl-12 space-y-1">
                    <Link href="/diet" className="block px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-purple-500" onClick={closeDropdowns}>
                      Nutrition
                    </Link>
                    <Link href="/recovery" className="block px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-purple-500" onClick={closeDropdowns}>
                      Recovery
                    </Link>
                  </div>
                </div>

                <Link
                  href="/chat"
                  className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-blue-500/10 hover:text-blue-500 transition-all duration-200 rounded-lg"
                  onClick={closeDropdowns}
                >
                  <span className="text-xl">⚡</span>
                  <span className="font-medium">AI</span>
                </Link>

                <div className="pt-4 px-4">
                  <button className="w-full btn-primary py-3 text-center">
                    ⚡ Unlock Your Potential
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Click outside to close dropdowns */}
      {activeDropdown && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={closeDropdowns}
        />
      )}
    </nav>
  );
}