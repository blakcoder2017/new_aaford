
import React, { useState, useEffect } from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color: 'blue' | 'green' | 'purple' | 'orange';
  index?: number;
}

const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendUp, 
  color,
  index = 0
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [animatedValue, setAnimatedValue] = useState('0');

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => setIsVisible(true), index * 100);
    
    // Animate number counting for numeric values
    const numericValue = parseInt(value.replace(/,/g, ''));
    if (!isNaN(numericValue) && numericValue > 0) {
      const duration = 2000; // 2 seconds
      const steps = 60;
      const increment = numericValue / steps;
      let current = 0;
      
      const countTimer = setInterval(() => {
        current += increment;
        if (current >= numericValue) {
          setAnimatedValue(value);
          clearInterval(countTimer);
        } else {
          setAnimatedValue(Math.floor(current).toLocaleString());
        }
      }, duration / steps);

      return () => {
        clearTimeout(timer);
        clearInterval(countTimer);
      };
    } else {
      setAnimatedValue(value);
      return () => clearTimeout(timer);
    }
  }, [value, index]);

  const colorClasses = {
    blue: {
      bg: 'bg-gradient-to-br from-blue-50 to-cyan-100',
      text: 'text-blue-600',
      border: 'border-blue-200',
      glow: 'hover:shadow-blue-100'
    },
    green: {
      bg: 'bg-gradient-to-br from-green-50 to-emerald-100',
      text: 'text-green-600',
      border: 'border-green-200',
      glow: 'hover:shadow-green-100'
    },
    purple: {
      bg: 'bg-gradient-to-br from-purple-50 to-indigo-100',
      text: 'text-purple-600',
      border: 'border-purple-200',
      glow: 'hover:shadow-purple-100'
    },
    orange: {
      bg: 'bg-gradient-to-br from-orange-50 to-amber-100',
      text: 'text-orange-600',
      border: 'border-orange-200',
      glow: 'hover:shadow-orange-100'
    },
  };

  const cardColors = colorClasses[color];

  return (
    <div 
      className={`
        bg-white rounded-xl shadow-lg border-2 ${cardColors.border} p-6 
        transform transition-all duration-500 hover:scale-105 hover:-translate-y-2 
        ${cardColors.glow} hover:shadow-xl relative overflow-hidden
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
      `}
      style={{
        animationDelay: `${index * 100}ms`,
        animation: isVisible ? 'slideInUp 0.6s ease-out forwards' : 'none'
      }}
    >
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-24 h-24 opacity-10">
        <div className={`w-full h-full ${cardColors.bg} rounded-full transform translate-x-8 -translate-y-8`}></div>
      </div>
      
      <div className="flex items-center justify-between relative">
        <div className="flex-1">
          <p className="text-sm font-semibold text-gray-600 mb-3 tracking-wide uppercase">
            {title}
          </p>
          <p 
            className="text-4xl font-bold text-gray-900 mb-2 transition-all duration-300"
            key={animatedValue}
          >
            {animatedValue}
          </p>
          {trend && (
            <div className={`flex items-center text-sm font-medium ${
              trendUp ? 'text-green-600' : 'text-red-600'
            }`}>
              {trendUp ? (
                <TrendingUp className="w-4 h-4 mr-1 animate-pulse" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-1 animate-pulse" />
              )}
              {trend}
            </div>
          )}
        </div>
        
        <div className="relative">
          <div className={`
            p-4 rounded-full ${cardColors.bg} border-2 ${cardColors.border} shadow-lg
            transform transition-all duration-300 hover:rotate-12 hover:scale-110
          `}>
            <Icon className={`w-8 h-8 ${cardColors.text}`} />
          </div>
          
          {/* Pulse effect */}
          <div 
            className={`
              absolute inset-0 rounded-full ${cardColors.bg} opacity-20
              animate-ping
            `}
            style={{
              animationDelay: `${index * 200}ms`,
              animationDuration: '2s'
            }}
          />
        </div>
      </div>
      
      {/* Hover shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 hover:opacity-20 transition-opacity duration-500 transform -skew-x-12 -translate-x-full hover:translate-x-full"></div>
    </div>
  );
};

export default StatsCard;
