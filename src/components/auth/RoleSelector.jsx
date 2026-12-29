import React from 'react';
import { motion } from 'framer-motion';
import { Shield, GraduationCap, Landmark, Users, Loader2 } from 'lucide-react';

// Map backend role names → display config
const ROLE_DISPLAY = {
  admin:                       { label: 'Admin',     description: 'Admin / Developer',     icon: Shield },
  vocational_teacher_provider: { label: 'VTP',       description: 'VT Provider',           icon: GraduationCap },
  headmaster:                  { label: 'Principal',  description: 'School Principal',     icon: Landmark },
  deo:                         { label: 'DEO',        description: 'District Edu. Officer', icon: Users },
};

const RoleSelector = ({ value, onChange, error, roles = [], isLoading = false }) => {
  return (
    <div className="w-full">
      <label className="block text-[10px] font-semibold text-white/45 uppercase tracking-wider mb-3">
        Login As
      </label>

      {isLoading ? (
        <div className="flex items-center justify-center h-[72px] rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <Loader2 className="w-4 h-4 animate-spin text-white/40" />
          <span className="ml-2 text-xs text-white/40">Loading rolesâ€¦</span>
        </div>
      ) : (
        <div
          className="relative grid grid-cols-2 gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] p-1.5 min-[420px]:grid-cols-4"
          role="radiogroup"
          aria-label="Select a login role"
        >
          {roles.map((role) => {
            const display = ROLE_DISPLAY[role.name] || {
              label: role.name,
              description: role.description,
              icon: Shield,
            };
            const isActive = value === role.id;
            const RoleIcon = display.icon;

            return (
              <button
                key={role.id}
                type="button"
                onClick={() => onChange(role.id)}
                className={`
                  relative flex min-h-[68px] min-w-0 flex-col items-center justify-center overflow-hidden rounded-lg px-1 py-2.5
                  transition-all duration-200 cursor-pointer
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50
                  ${isActive ? 'text-white' : 'text-white/35 hover:text-white/55'}
                `}
                aria-pressed={isActive}
                role="radio"
                aria-checked={isActive}
                aria-label={`Login as ${display.label}`}
              >
                {isActive && (
                  <motion.span
                    layoutId="role-indicator"
                    className="absolute inset-0 rounded-lg border border-white/[0.06] bg-gradient-to-br from-primary-600/70 to-primary-600/70 shadow-lg shadow-primary-500/15"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    aria-hidden="true"
                  />
                )}
                <RoleIcon className={`relative z-10 mb-1.5 h-4 w-4 flex-none transition-all duration-300 ${isActive ? 'scale-110' : ''}`} />
                <span className="relative z-10 text-xs font-bold tracking-wide">{display.label}</span>
                <span className={`relative z-10 mt-0.5 max-w-full text-center text-[9px] leading-tight transition-colors duration-200 ${isActive ? 'text-white/65' : 'text-white/20'}`}>
                  {display.description}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs text-red-400 font-medium" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export default RoleSelector;
