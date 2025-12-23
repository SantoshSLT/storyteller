import React from 'react';

/**
 * Stello - The Story Teller Mascot
 * A friendly owl character with 3 expressions: happy, curious, excited
 */
const Mascot = ({ expression = 'happy', className = '', ...props }) => {
  // Base colors
  const bodyColor = '#a855f7'; // lavender-500
  const bodyLight = '#d8b4fe'; // lavender-300
  const bellyColor = '#fef3c7'; // sunshine-100
  const eyeColor = '#1e293b';
  const beakColor = '#f97316'; // orange-500
  const cheekColor = '#f9a8d4'; // bubblegum-300

  // Expression-specific elements
  const expressions = {
    happy: {
      eyeShape: (
        <>
          {/* Left eye - happy curved */}
          <ellipse cx="35" cy="45" rx="10" ry="12" fill="white" />
          <circle cx="35" cy="45" r="6" fill={eyeColor} />
          <circle cx="37" cy="43" r="2" fill="white" />
          
          {/* Right eye - happy curved */}
          <ellipse cx="65" cy="45" rx="10" ry="12" fill="white" />
          <circle cx="65" cy="45" r="6" fill={eyeColor} />
          <circle cx="67" cy="43" r="2" fill="white" />
        </>
      ),
      mouth: (
        <path 
          d="M42 62 Q50 68 58 62" 
          fill="none" 
          stroke={beakColor} 
          strokeWidth="3" 
          strokeLinecap="round"
        />
      ),
      extras: null,
    },
    curious: {
      eyeShape: (
        <>
          {/* Left eye - wide open */}
          <ellipse cx="35" cy="45" rx="11" ry="14" fill="white" />
          <circle cx="35" cy="47" r="7" fill={eyeColor} />
          <circle cx="37" cy="44" r="2.5" fill="white" />
          
          {/* Right eye - slightly raised */}
          <ellipse cx="65" cy="43" rx="11" ry="14" fill="white" />
          <circle cx="65" cy="45" r="7" fill={eyeColor} />
          <circle cx="67" cy="42" r="2.5" fill="white" />
        </>
      ),
      mouth: (
        <ellipse cx="50" cy="64" rx="4" ry="3" fill={beakColor} />
      ),
      extras: (
        // Question mark thought bubble
        <g transform="translate(72, 10)">
          <circle cx="0" cy="0" r="12" fill="white" opacity="0.9" />
          <text x="0" y="5" textAnchor="middle" fontSize="14" fill={bodyColor} fontWeight="bold">?</text>
        </g>
      ),
    },
    excited: {
      eyeShape: (
        <>
          {/* Left eye - star sparkle */}
          <ellipse cx="35" cy="45" rx="11" ry="13" fill="white" />
          <polygon 
            points="35,38 37,44 43,45 38,49 39,55 35,51 31,55 32,49 27,45 33,44" 
            fill={bodyColor}
          />
          
          {/* Right eye - star sparkle */}
          <ellipse cx="65" cy="45" rx="11" ry="13" fill="white" />
          <polygon 
            points="65,38 67,44 73,45 68,49 69,55 65,51 61,55 62,49 57,45 63,44" 
            fill={bodyColor}
          />
        </>
      ),
      mouth: (
        <path 
          d="M40 60 Q50 72 60 60" 
          fill={beakColor}
          stroke={beakColor}
          strokeWidth="2"
        />
      ),
      extras: (
        // Sparkles around
        <>
          <g className="animate-sparkle">
            <polygon points="15,25 17,30 22,30 18,33 20,38 15,35 10,38 12,33 8,30 13,30" fill="#fbbf24" />
          </g>
          <g className="animate-sparkle" style={{ animationDelay: '0.5s' }}>
            <polygon points="85,30 87,35 92,35 88,38 90,43 85,40 80,43 82,38 78,35 83,35" fill="#fbbf24" />
          </g>
          <g className="animate-sparkle" style={{ animationDelay: '1s' }}>
            <polygon points="50,5 51,8 54,8 52,10 53,13 50,11 47,13 48,10 46,8 49,8" fill="#fbbf24" />
          </g>
        </>
      ),
    },
  };

  const currentExpression = expressions[expression] || expressions.happy;

  return (
    <svg 
      viewBox="0 0 100 100" 
      className={`${className}`}
      aria-label={`Stello the owl mascot looking ${expression}`}
      {...props}
    >
      {/* Ear tufts */}
      <path 
        d="M20 35 Q15 15 30 25 L30 35 Z" 
        fill={bodyColor}
      />
      <path 
        d="M80 35 Q85 15 70 25 L70 35 Z" 
        fill={bodyColor}
      />
      
      {/* Inner ear tufts */}
      <path 
        d="M23 33 Q20 20 32 27" 
        fill={bodyLight}
      />
      <path 
        d="M77 33 Q80 20 68 27" 
        fill={bodyLight}
      />
      
      {/* Main body */}
      <ellipse 
        cx="50" 
        cy="55" 
        rx="35" 
        ry="40" 
        fill={bodyColor}
      />
      
      {/* Belly patch */}
      <ellipse 
        cx="50" 
        cy="60" 
        rx="22" 
        ry="28" 
        fill={bellyColor}
      />
      
      {/* Belly feather pattern */}
      <g fill={bodyLight} opacity="0.5">
        <ellipse cx="42" cy="55" rx="5" ry="3" />
        <ellipse cx="58" cy="55" rx="5" ry="3" />
        <ellipse cx="50" cy="65" rx="6" ry="3" />
        <ellipse cx="42" cy="75" rx="4" ry="2.5" />
        <ellipse cx="58" cy="75" rx="4" ry="2.5" />
      </g>
      
      {/* Face disc */}
      <path 
        d="M25 50 Q25 30 50 28 Q75 30 75 50 Q75 70 50 70 Q25 70 25 50" 
        fill={bodyLight}
        opacity="0.6"
      />
      
      {/* Eyes */}
      {currentExpression.eyeShape}
      
      {/* Beak */}
      <path 
        d="M45 52 L50 60 L55 52 Z" 
        fill={beakColor}
      />
      
      {/* Cheeks */}
      <ellipse cx="25" cy="52" rx="6" ry="4" fill={cheekColor} opacity="0.6" />
      <ellipse cx="75" cy="52" rx="6" ry="4" fill={cheekColor} opacity="0.6" />
      
      {/* Mouth/Expression */}
      {currentExpression.mouth}
      
      {/* Wings */}
      <path 
        d="M15 55 Q5 60 10 75 Q15 85 20 80 Q25 75 20 55 Z" 
        fill={bodyColor}
      />
      <path 
        d="M85 55 Q95 60 90 75 Q85 85 80 80 Q75 75 80 55 Z" 
        fill={bodyColor}
      />
      
      {/* Wing details */}
      <path d="M15 65 Q12 70 15 75" fill="none" stroke={bodyLight} strokeWidth="2" />
      <path d="M85 65 Q88 70 85 75" fill="none" stroke={bodyLight} strokeWidth="2" />
      
      {/* Feet */}
      <g fill={beakColor}>
        <ellipse cx="40" cy="93" rx="8" ry="4" />
        <ellipse cx="60" cy="93" rx="8" ry="4" />
        <circle cx="35" cy="93" r="2" />
        <circle cx="40" cy="95" r="2" />
        <circle cx="45" cy="93" r="2" />
        <circle cx="55" cy="93" r="2" />
        <circle cx="60" cy="95" r="2" />
        <circle cx="65" cy="93" r="2" />
      </g>
      
      {/* Expression extras */}
      {currentExpression.extras}
    </svg>
  );
};

export default Mascot;

