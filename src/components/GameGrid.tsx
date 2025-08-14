import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { Position } from '../types';
import { portalConfig, GRID_SIZE, CELL_SIZE } from '../config';
import { obstaclePositions } from '../obstacles';

interface GameGridProps {
  characterPosition: Position;
  isExecuting: boolean;
  isDebugMode: boolean;
}

const GameGrid: React.FC<GameGridProps> = ({ characterPosition, isExecuting, isDebugMode }) => {
  const gridSize = GRID_SIZE;
  const cellSize = CELL_SIZE; // Size of each "cell" in pixels
  
  // Calculate character position in pixels
  const characterX = characterPosition.x * cellSize;
  const characterY = characterPosition.y * cellSize;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      {/* Grid Info */}
      {isDebugMode && (
        <Paper 
          sx={{ 
            p: 2, 
            bgcolor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'rgba(255, 255, 255, 0.2)'
          }}
        >
          <Typography sx={{ 
            fontFamily: 'monospace', 
            fontSize: '1.1rem', 
            color: 'primary.main', 
            fontWeight: 600,
            textAlign: 'center'
          }}>
            Character Position: ({characterPosition.x}, {characterPosition.y})
          </Typography>
          <Typography sx={{ 
            color: '#ff6b6b', 
            fontWeight: 'bold', 
            mt: 1,
            textAlign: 'center'
          }}>
            Debug Mode: Grid coordinates visible
          </Typography>
        </Paper>
      )}
      
      {/* Game World */}
      <Box sx={{
        position: 'relative',
        width: 500,
        height: 500,
        background: 'linear-gradient(135deg, #87CEEB 0%, #98FB98 50%, #F0E68C 100%)',
        borderRadius: 2,
        border: '3px solid #8B4513',
        boxShadow: '0 15px 35px rgba(0, 0, 0, 0.3)',
        overflow: 'hidden'
      }}>
        {/* Background sprites and environment */}
        <Box sx={{ position: 'absolute', width: '100%', height: '100%', pointerEvents: 'none' }}>
          {/* Trees scattered around */}
          <Box sx={{ position: 'absolute', left: '100px', top: '50px', fontSize: '2rem', filter: 'drop-shadow(3px 3px 6px rgba(0, 0, 0, 0.4))' }}>🌳</Box>
          <Box sx={{ position: 'absolute', left: '300px', top: '150px', fontSize: '2rem', filter: 'drop-shadow(3px 3px 6px rgba(0, 0, 0, 0.4))' }}>🌳</Box>
          <Box sx={{ position: 'absolute', left: '200px', top: '300px', fontSize: '2rem', filter: 'drop-shadow(3px 3px 6px rgba(0, 0, 0, 0.4))' }}>🌳</Box>
          <Box sx={{ position: 'absolute', left: '400px', top: '100px', fontSize: '2rem', filter: 'drop-shadow(3px 3px 6px rgba(0, 0, 0, 0.4))' }}>🌳</Box>
          <Box sx={{ position: 'absolute', left: '150px', top: '400px', fontSize: '2rem', filter: 'drop-shadow(3px 3px 6px rgba(0, 0, 0, 0.4))' }}>🌳</Box>
          
          {/* Rocks */}
          <Box sx={{ position: 'absolute', left: '250px', top: '200px', fontSize: '1.2rem', filter: 'drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.5))' }}>🪨</Box>
          <Box sx={{ position: 'absolute', left: '350px', top: '350px', fontSize: '1.2rem', filter: 'drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.5))' }}>🪨</Box>
          <Box sx={{ position: 'absolute', left: '50px', top: '250px', fontSize: '1.2rem', filter: 'drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.5))' }}>🪨</Box>
          
          {/* Flowers */}
          <Box sx={{ position: 'absolute', left: '180px', top: '120px', fontSize: '1.3rem', filter: 'drop-shadow(1px 1px 3px rgba(0, 0, 0, 0.2))' }}>🌸</Box>
          <Box sx={{ position: 'absolute', left: '320px', top: '280px', fontSize: '1.3rem', filter: 'drop-shadow(1px 1px 3px rgba(0, 0, 0, 0.2))' }}>🌺</Box>
          <Box sx={{ position: 'absolute', left: '80px', top: '380px', fontSize: '1.3rem', filter: 'drop-shadow(1px 1px 3px rgba(0, 0, 0, 0.2))' }}>🌻</Box>
          <Box sx={{ position: 'absolute', left: '420px', top: '180px', fontSize: '1.3rem', filter: 'drop-shadow(1px 1px 3px rgba(0, 0, 0, 0.2))' }}>🌷</Box>
          
          {/* Grass patches */}
          <Box sx={{ position: 'absolute', left: '120px', top: '80px', fontSize: '1rem', filter: 'drop-shadow(1px 1px 2px rgba(0, 0, 0, 0.3))' }}>🌱</Box>
          <Box sx={{ position: 'absolute', left: '280px', top: '220px', fontSize: '1rem', filter: 'drop-shadow(1px 1px 2px rgba(0, 0, 0, 0.3))' }}>🌱</Box>
          <Box sx={{ position: 'absolute', left: '380px', top: '320px', fontSize: '1rem', filter: 'drop-shadow(1px 1px 2px rgba(0, 0, 0, 0.3))' }}>🌱</Box>
        </Box>
        
        {/* River - fixed visual at current design row; obstacles enforce blocking regardless of visuals */}
        <Box sx={{ 
          position: 'absolute', 
          top: `${4 * cellSize}px`, 
          left: '0px', 
          width: '100%', 
          height: '50px',
          background: 'linear-gradient(180deg, #4A90E2 0%, #87CEEB 50%, #4A90E2 100%)',
          borderTop: '2px solid #2E5C8A',
          borderBottom: '2px solid #2E5C8A',
          zIndex: 2,
          pointerEvents: 'none'
        }}>
          {/* Removed boundary signs to keep canvas clean */}
          {/* River water effect */}
          <Box sx={{ 
            position: 'absolute', 
            top: '0px', 
            left: '0px', 
            width: '100%', 
            height: '100%',
            background: 'repeating-linear-gradient(90deg, transparent, transparent 20px, rgba(255, 255, 255, 0.1) 20px, rgba(255, 255, 255, 0.1) 40px)',
            animation: 'riverFlow 3s linear infinite'
          }} />
          
          {/* River banks */}
          <Box sx={{ 
            position: 'absolute', 
            top: '-2px', 
            left: '0px', 
            width: '100%', 
            height: '4px',
            background: 'linear-gradient(90deg, #8B4513 0%, #A0522D 50%, #8B4513 100%)',
            borderRadius: '2px'
          }} />
          <Box sx={{ 
            position: 'absolute', 
            bottom: '-2px', 
            left: '0px', 
            width: '100%', 
            height: '4px',
            background: 'linear-gradient(90deg, #8B4513 0%, #A0522D 50%, #8B4513 100%)',
            borderRadius: '2px'
          }} />
          
          {/* River crossing warning text (only in debug mode) */}
          {isDebugMode && (
            <Box sx={{ 
              position: 'absolute', 
              top: '50%', 
              left: '50%', 
              transform: 'translate(-50%, -50%)',
              color: '#FF6B6B',
              fontWeight: 'bold',
              fontSize: '0.8rem',
              textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8)',
              textAlign: 'center',
              zIndex: 3,
              pointerEvents: 'none'
            }}>
              RIVER<br/>ROW 4<br/>COMPLETELY<br/>BLOCKED
            </Box>
          )}
        </Box>
        
        {/* Debug Grid Overlay */}
        {isDebugMode && (
          <Box sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5 }}>
            {/* Grid lines */}
            {Array.from({ length: gridSize + 1 }).map((_, i) => (
              <React.Fragment key={i}>
                {/* Vertical lines */}
                <Box 
                  sx={{
                    position: 'absolute',
                    left: `${i * cellSize}px`,
                    width: '1px',
                    height: '100%',
                    bgcolor: 'rgba(255, 255, 255, 0.3)',
                    border: '1px solid rgba(255, 255, 255, 0.5)'
                  }}
                />
                {/* Horizontal lines */}
                <Box 
                  sx={{
                    position: 'absolute',
                    top: `${i * cellSize}px`,
                    height: '1px',
                    width: '100%',
                    bgcolor: 'rgba(255, 255, 255, 0.3)',
                    border: '1px solid rgba(255, 255, 255, 0.5)'
                  }}
                />
              </React.Fragment>
            ))}
            
            {/* Grid coordinates */}
            {Array.from({ length: gridSize }).map((_, y) =>
              Array.from({ length: gridSize }).map((_, x) => (
                <Box
                  key={`${x}-${y}`}
                  sx={{
                    position: 'absolute',
                    left: `${x * cellSize + cellSize / 2}px`,
                    top: `${y * cellSize + cellSize / 2}px`,
                    transform: 'translate(-50%, -50%)',
                    bgcolor: 'rgba(0, 0, 0, 0.7)',
                    color: 'white',
                    fontSize: '10px',
                    fontFamily: 'monospace',
                    p: '2px 4px',
                    borderRadius: '3px',
                    whiteSpace: 'nowrap',
                    zIndex: 6
                  }}
                >
                  {x},{y}
                </Box>
              ))
            )}
          </Box>
        )}

        {/* Obstacle overlay (debug): draw red borders on obstacle cells */}
        {isDebugMode && (
          <>
            {obstaclePositions.map((pos, index) => (
              <Box
                key={`obstacle-${index}`}
                sx={{
                  position: 'absolute',
                  left: `${pos.x * cellSize}px`,
                  top: `${pos.y * cellSize}px`,
                  width: `${cellSize}px`,
                  height: `${cellSize}px`,
                  border: '2px solid #ff4d4f',
                  borderRadius: '4px',
                  boxShadow: 'inset 0 0 0 1px rgba(255, 0, 0, 0.35)',
                  pointerEvents: 'none',
                  zIndex: 7
                }}
              />
            ))}
          </>
        )}
        
        {/* Character */}
        <Box 
          sx={{
            position: 'absolute',
            left: `${characterX + cellSize / 2}px`,
            top: `${characterY + cellSize / 2}px`,
            width: 50,
            height: 50,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            filter: 'drop-shadow(0 0 15px rgba(255, 255, 255, 0.8))',
            transition: 'all 0.3s ease',
            zIndex: 10,
            transform: isExecuting ? 'translate(-50%, -50%) scale(1.1)' : 'translate(-50%, -50%)',
            animation: isExecuting ? 'executingMove 0.3s ease-in-out' : 'none'
          }}
        >
          <Box 
            component="span" 
            role="img" 
            aria-label="character"
            sx={{
              animation: 'characterBounce 1s ease-in-out infinite'
            }}
          >
            🧙‍♂️
          </Box>
        </Box>
        
        {/* Portal Entrance at (2,0) */}
        <Box sx={{
          position: 'absolute',
          left: `${portalConfig.entrance.x * cellSize + cellSize / 2}px`,
          top: `${portalConfig.entrance.y * cellSize + cellSize / 2}px`,
          width: 50,
          height: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2.5rem',
          filter: 'drop-shadow(0 0 20px rgba(138, 43, 226, 0.8))',
          zIndex: 8,
          transform: 'translate(-50%, -50%)',
          animation: 'portalGlow 2s ease-in-out infinite alternate'
        }}>
          <Box 
            component="span" 
            role="img" 
            aria-label="portal entrance"
          >
            🔮
          </Box>
        </Box>

        {/* Portal Exit at (2,6) */}
        <Box sx={{
          position: 'absolute',
          left: `${portalConfig.exit.x * cellSize + cellSize / 2}px`,
          top: `${portalConfig.exit.y * cellSize + cellSize / 2}px`,
          width: 50,
          height: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2.5rem',
          filter: 'drop-shadow(0 0 20px rgba(138, 43, 226, 0.6))',
          zIndex: 8,
          transform: 'translate(-50%, -50%)',
          opacity: 0.7
        }}>
          <Box 
            component="span" 
            role="img" 
            aria-label="portal exit"
          >
            💎
          </Box>
        </Box>

        {/* Portal Labels (only in debug mode) */}
        {isDebugMode && (
          <>
            <Box sx={{
              position: 'absolute',
              left: `${portalConfig.entrance.x * cellSize + cellSize / 2}px`,
              top: `${portalConfig.entrance.y * cellSize - 15}px`,
              transform: 'translate(-50%, -100%)',
              color: '#8A2BE2',
              fontWeight: 'bold',
              fontSize: '0.7rem',
              textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8)',
              zIndex: 9,
              textAlign: 'center'
            }}>
              PORTAL A<br/>(2,0)
            </Box>

            <Box sx={{
              position: 'absolute',
              left: `${portalConfig.exit.x * cellSize + cellSize / 2}px`,
              top: `${portalConfig.exit.y * cellSize - 15}px`,
              transform: 'translate(-50%, -100%)',
              color: '#8A2BE2',
              fontWeight: 'bold',
              fontSize: '0.7rem',
              textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8)',
              zIndex: 9,
              textAlign: 'center'
            }}>
              PORTAL B<br/>(2,6)
            </Box>
          </>
        )}

        {/* Grid boundary (invisible but functional) */}
        <Box sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
      </Box>
    </Box>
  );
};

export default GameGrid;
