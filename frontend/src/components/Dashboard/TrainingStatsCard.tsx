import React, { useState, useEffect } from 'react';
import { LucideIcon } from 'lucide-react';

interface TrainingStatsCardProps {
  title: string;
  value: number | null;
  icon: LucideIcon;
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'indigo';
  index?: number;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  subtitle?: string;
}

const TrainingStatsCard: React.FC<TrainingStatsCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  color,
  index = 0,
  trend,
  subtitle
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [animatedValue, setAnimatedValue] = useState('0');

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => setIsVisible(true), index * 150);
    
    // Animate number counting for numeric values
    if (value !== null && value > 0) {
      const duration = 2000;
      const steps = 60;
      const increment = value / steps;
      let current = 0;
      
      const countTimer = setInterval(() => {
        current += increment;
        if (current >= value) {
          setAnimatedValue(value.toLocaleString());
          clearInterval(countTimer);
        } else {
          // Handle decimals for averages
          if (value < 10) {
            setAnimatedValue(current.toFixed(1));
          } else {
            setAnimatedValue(Math.floor(current).toLocaleString());
          }
        }
      }, duration / steps);

      return () => {
        clearTimeout(timer);
        clearInterval(countTimer);
      };
    } else {
      setAnimatedValue(value?.toString() || '0');
      return () => clearTimeout(timer);
    }
  }, [value, index]);

  const colorSchemes = {
    blue: {
      bg: 'bg-gradient-to-br from-blue-50 to-blue-100',
      text: 'text-blue-600',
      border: 'border-blue-200',
      glow: 'hover:shadow-blue-100',
      accent: 'bg-blue-500'
    },
    green: {
      bg: 'bg-gradient-to-br from-green-50 to-emerald-100',
      text: 'text-green-600',
      border: 'border-green-200',
      glow: 'hover:shadow-green-100',
      accent: 'bg-green-500'
    },
    purple: {
      bg: 'bg-gradient-to-br from-purple-50 to-indigo-100',
      text: 'text-purple-600',
      border: 'border-purple-200',
      glow: 'hover:shadow-purple-100',
      accent: 'bg-purple-500'
    },
    orange: {
      bg: 'bg-gradient-to-br from-orange-50 to-amber-100',
      text: 'text-orange-600',
      border: 'border-orange-200',
      glow: 'hover:shadow-orange-100',
      accent: 'bg-orange-500'
    },
    red: {
      bg: 'bg-gradient-to-br from-red-50 to-rose-100',
      text: 'text-red-600',
      border: 'border-red-200',
      glow: 'hover:shadow-red-100',
      accent: 'bg-red-500'
    },
    indigo: {
      bg: 'bg-gradient-to-br from-indigo-50 to-cyan-100',
      text: 'text-indigo-600',
      border: 'border-indigo-200',
      glow: 'hover:shadow-indigo-100',
      accent: 'bg-indigo-500'
    }
  };

  const scheme = colorSchemes[color];

  return (
    <div 
      className={`
        relative bg-white rounded-xl shadow-lg border-2 ${scheme.border} p-6 
        transform transition-all duration-500 hover:scale-105 hover:-translate-y-2 
        ${scheme.glow} hover:shadow-xl overflow-hidden group
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
      `}
      style={{
        animationDelay: `${index * 150}ms`,
        animation: isVisible ? 'slideInUp 0.8s ease-out forwards' : 'none'
      }}
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 opacity-5">
        <div className={`w-full h-full ${scheme.bg} rounded-full transform translate-x-12 -translate-y-12 group-hover:scale-110 transition-transform duration-500`}></div>
      </div>
      
      {/* Trend indicator */}
      {trend && (
        <div className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium ${
          trend.isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {trend.isPositive ? '+' : ''}{trend.value}%
        </div>
      )}

      <div className="flex items-center justify-between relative">
        <div className="flex-1">
          <p className="text-sm font-semibold text-gray-600 mb-3 tracking-wide uppercase">
            {title}
          </p>
          
          <div className="space-y-2">
            <p 
              className="text-4xl font-bold text-gray-900 transition-all duration-300"
              key={animatedValue}
            >
              {value === null ? (
                <span className="text-gray-400">Loading...</span>
              ) : (
                animatedValue
              )}
            </p>
            
            {subtitle && (
              <p className="text-sm text-gray-500 font-medium">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        
        <div className="relative">
          <div className={`
            p-4 rounded-full ${scheme.bg} border-2 ${scheme.border} shadow-lg
            transform transition-all duration-300 hover:rotate-12 hover:scale-110
            group-hover:shadow-xl
          `}>
            <Icon className={`w-8 h-8 ${scheme.text}`} />
          </div>
          
          {/* Animated ring */}
          <div 
            className={`
              absolute inset-0 rounded-full border-2 ${scheme.border} opacity-30
              animate-ping group-hover:animate-pulse
            `}
            style={{
              animationDelay: `${index * 300}ms`,
              animationDuration: '3s'
            }}
          />
        </div>
      </div>
      
      {/* Hover shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-500 transform -skew-x-12 -translate-x-full group-hover:translate-x-full"></div>
      
      {/* Bottom accent line */}
      <div className={`absolute bottom-0 left-0 right-0 h-1 ${scheme.accent} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left`}></div>
    </div>
  );
};

export default TrainingStatsCard; 