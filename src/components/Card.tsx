import React from 'react';
import { clsx } from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ children, className, onClick }) => (
  <div
    onClick={onClick}
    className={clsx(
      'bg-white rounded-2xl shadow-sm border border-gray-100 p-4',
      onClick && 'cursor-pointer hover:shadow-md transition-shadow',
      className
    )}
  >
    {children}
  </div>
);

export default Card;
