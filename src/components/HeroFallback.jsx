import React from 'react';

const HeroFallback = () => {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gray-900">
      <img src="/src/assets/images/fallback-hero.png" alt="Abstract geometric pattern" className="w-full h-full object-cover opacity-50" />
      <div className="absolute text-center text-white">
        <h2 className="text-2xl font-bold mb-2">3D Scene Unavailable</h2>
        <p>Your browser may not support WebGL or hardware acceleration is disabled.</p>
      </div>
    </div>
  );
};

export default HeroFallback;
