import React from 'react';
import { Box } from '@mui/material';

const Loader = ({ size = 48, minHeight = 150 }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        minHeight: minHeight,
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: size,
          height: size,
        }}
      >
        {[0, 1, 2].map((index) => (
          <Box
            key={index}
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              border: '3px solid',
              borderColor: index === 0 ? 'primary.main' : index === 1 ? 'secondary.main' : 'primary.light',
              borderTopColor: 'transparent',
              borderBottomColor: 'transparent',
              opacity: 0.8,
              animation: `spinPulse${index} ${1.5 + index * 0.4}s cubic-bezier(0.68, -0.55, 0.265, 1.55) infinite alternate`,
              '@keyframes spinPulse0': {
                '0%': { transform: 'rotate(0deg) scale(0.8)' },
                '100%': { transform: 'rotate(360deg) scale(1.1)' },
              },
              '@keyframes spinPulse1': {
                '0%': { transform: 'rotate(180deg) scale(1.1)' },
                '100%': { transform: 'rotate(-180deg) scale(0.8)' },
              },
              '@keyframes spinPulse2': {
                '0%': { transform: 'rotate(90deg) scale(0.9)' },
                '100%': { transform: 'rotate(-90deg) scale(1.2)' },
              },
            }}
          />
        ))}
      </Box>
    </Box>
  );
};

export default Loader;
