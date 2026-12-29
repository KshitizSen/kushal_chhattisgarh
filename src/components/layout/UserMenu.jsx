import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import useLogout from '../../hooks/useLogout';

const ROLE_LABELS = { admin: 'Admin', vtp: 'VTP', principal: 'Principal', deo: 'DEO', vt: 'Vocational Trainer' };

const getInitials = (name) => String(name || 'User').trim().split(/\s+/).slice(0, 2)
  .map((word) => word[0]).join('').toUpperCase();

const UserMenu = () => {
  const { user } = useAuth();
  const handleLogout = useLogout();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.key === 'Escape' || (event.type === 'mousedown' && !menuRef.current?.contains(event.target))) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-3 rounded-lg p-1 text-left transition hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:hover:bg-gray-900"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-600 dark:bg-primary-900/50 dark:text-primary-300">
          {getInitials(user?.name)}
        </span>
        <span className="hidden sm:block">
          <span className="block max-w-48 truncate font-semibold leading-5 text-gray-900 dark:text-white">{user?.name || 'User Name'}</span>
          <span className="block text-sm leading-5 text-gray-500 dark:text-gray-400">{ROLE_LABELS[user?.role] || user?.role || 'Role'}</span>
        </span>
        <ChevronDown className={`hidden h-4 w-4 text-gray-500 transition-transform sm:block ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-2 w-52 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg dark:border-gray-700 dark:bg-gray-900">
          <p className="truncate px-3 py-2 text-sm font-medium text-gray-900 sm:hidden dark:text-white">{user?.name}</p>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
