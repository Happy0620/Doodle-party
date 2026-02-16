import React from 'react';

interface DoodleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  fullWidth?: boolean;
}

export const DoodleButton: React.FC<DoodleButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  // We use the custom CSS class .doodle-btn defined in index.html for the shape
  const baseStyle = "font-hand text-xl py-3 px-6 doodle-btn disabled:opacity-50 disabled:cursor-not-allowed";
  
  let variantStyle = "";
  switch(variant) {
    case 'primary':
      variantStyle = "bg-accent-blue hover:bg-blue-300";
      break;
    case 'secondary':
      variantStyle = "bg-white hover:bg-gray-50";
      break;
    case 'danger':
      variantStyle = "bg-accent-pink hover:bg-red-200";
      break;
    case 'ghost':
      variantStyle = "bg-transparent border-transparent shadow-none hover:bg-gray-100/50 shadow-none border-none";
      break;
  }

  const widthStyle = fullWidth ? "w-full" : "";

  return (
    <button 
      className={`${baseStyle} ${variantStyle} ${widthStyle} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};