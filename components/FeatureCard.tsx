import React from 'react';
import { LucideIcon } from 'lucide-react';

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  iconColorClass: string;
  bgClass: string;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({ icon: Icon, title, description, iconColorClass, bgClass }) => {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className={`w-12 h-12 rounded-lg ${bgClass} flex items-center justify-center mb-4`}>
        <Icon className={iconColorClass} size={24} />
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 text-sm leading-relaxed text-justify">
        {description}
      </p>
    </div>
  );
};