import React, { useEffect, useMemo, useState } from 'react';
import { Menu, Moon, Sun } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getPageMetadata } from '../../config/pageMetadata';
import UserMenu from './UserMenu';

/**
 * Header with the page title, theme switch and account menu
 */
const Header = ({ onMenuToggle }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === 'undefined') {
      return false;
    }

    const storedTheme = window.localStorage.getItem('theme');
    if (storedTheme) {
      return storedTheme === 'dark';
    }

    return document.documentElement.classList.contains('dark');
  });

  const pageMeta = useMemo(
    () => getPageMetadata(location.pathname, user),
    [location.pathname, user]
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    window.localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);


  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/95 px-3 py-2.5 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-950/95 sm:px-5">
      <div className="w-full">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={onMenuToggle}
              className="inline-flex rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 lg:hidden dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-gray-600 dark:hover:bg-gray-800"
              aria-label="Toggle menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <h1 className="font-heading text-xl font-bold leading-7 text-gray-900 sm:text-2xl dark:text-white">
                {pageMeta.title}
              </h1>
              {pageMeta.description && (
                <p className="block truncate text-xs text-gray-500 sm:text-sm dark:text-gray-400">
                  {pageMeta.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center shrink-0 gap-3 lg:justify-end">
            <button
              onClick={toggleDarkMode}
              className="inline-flex rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-gray-600 dark:hover:bg-gray-800"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <UserMenu />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
