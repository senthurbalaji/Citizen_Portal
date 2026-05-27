import React from 'react';
import './Grainient.css';

const Grainient = ({
  color1 = "#03055b",
  color2 = "#5227FF",
  color3 = "#03055b",
}) => {
  return (
    <div 
      className="grainient-container" 
      style={{
        '--color1': color1,
        '--color2': color2,
        '--color3': color3,
      }}
    >
      <div className="grainient-grain"></div>
    </div>
  );
};

export default Grainient;
