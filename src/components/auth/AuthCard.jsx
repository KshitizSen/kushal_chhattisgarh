import React from 'react';
import { motion } from 'framer-motion';
import vtpIcon from '../../assets/icons/vtp_icon.jpeg';

const AuthCard = ({ title, subtitle, children, footer }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="auth-card-premium"
    >
      {/* Gradient accent line at top */}
      <div className="auth-card-accent" aria-hidden="true" />

      {/* Header */}
      {(title || subtitle) && (
        <div className="mb-6 flex items-start justify-between gap-3 sm:mb-8 sm:gap-4">
          <div className="min-w-0">
            {title && (
              <h2 className="font-heading text-[1.4rem] font-bold leading-tight tracking-tight text-white sm:text-[1.65rem]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-2 text-xs font-medium leading-relaxed text-white/40 sm:mt-2.5 sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{
              repeat: Infinity,
              duration: 4,
              ease: 'easeInOut',
            }}
            className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl bg-white/[0.06] shadow-glow-primary ring-2 ring-white/[0.08] sm:h-16 sm:w-16"
          >
            <img
              src={vtpIcon}
              alt="Platform Logo"
              className="w-full h-full object-cover p-1"
            />
          </motion.div>
        </div>
      )}

      {/* Body */}
      <div>{children}</div>

      {/* Footer */}
      {footer && (
        <div className="mt-8 pt-6 border-t border-white/[0.06] text-center">
          {footer}
        </div>
      )}
    </motion.div>
  );
};

export default AuthCard;
