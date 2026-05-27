import React from 'react';

const Logo = ({ className = "logo-img", style = {} }) => {
    return (
        <svg
            width="100%"
            height="100%"
            viewBox="0 0 512 512"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            style={{ ...style, display: 'block' }}
        >
            <defs>
                <linearGradient id="city-primary" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1e3a8a" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>
                <linearGradient id="city-accent" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#60a5fa" />
                </linearGradient>
            </defs>

            {/* Left Building */}
            <rect x="120" y="240" width="72" height="192" rx="12" fill="url(#city-primary)" />
            
            {/* Center Building */}
            <rect x="220" y="140" width="72" height="292" rx="12" fill="url(#city-primary)" />
            
            {/* Right Building */}
            <rect x="320" y="200" width="72" height="232" rx="12" fill="url(#city-accent)" />

            {/* Swoosh / Connectivity Network */}
            <path 
                d="M 90 280 C 150 140, 370 100, 420 230" 
                stroke="url(#city-accent)" 
                strokeWidth="36" 
                strokeLinecap="round" 
                fill="none" 
            />
        </svg>
    );
};

export default Logo;
