import React from 'react';

interface DoodleCardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

export const DoodleCard: React.FC<DoodleCardProps> = ({ children, className = '', title }) => {
  // Using .doodle-border for that specific hand-drawn look
  return (
    <div className={`bg-paper doodle-border p-4 md:p-6 ${className}`}>
      {title && (
        <h2 className="text-2xl font-bold mb-4 text-center border-b-2 border-black border-dashed pb-2">
          {title}
        </h2>
      )}
      {children}
    </div>
  );
};