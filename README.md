# Code Quest Vibed 🎮

A React TypeScript game where you control a character on a 10x10 grid using text commands instead of arrow keys.

## 🚀 Features

- **10x10 Grid Game Board**: Visual representation of the game world
- **Text Command Movement**: Control your character with commands like `moveUp`, `moveDown`, `moveLeft`, `moveRight`
- **Real-time Position Display**: See your character's current coordinates
- **Command History**: Track all your previous commands
- **Smooth Animations**: Beautiful visual feedback for character movement
- **Responsive Design**: Works on both desktop and mobile devices

## 🎯 How to Play

1. **Start Position**: Your character (🧙‍♂️) begins at position (0, 0) - the top-left corner
2. **Movement Commands**: Use these text commands to move:
   - `moveUp` - Move one cell up
   - `moveDown` - Move one cell down
   - `moveLeft` - Move one cell left
   - `moveRight` - Move one cell right
3. **Boundaries**: You cannot move outside the 10x10 grid
4. **Goal**: Explore the grid and try to reach different positions!

## 🛠️ Installation & Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Development Server**:
   ```bash
   npm start
   ```

3. **Open Your Browser**: Navigate to `http://localhost:3000`

## 🎨 Game Controls

- **Text Input**: Type your movement commands in the input field
- **Execute Button**: Click to execute your command
- **Suggestion Buttons**: Click any of the available command buttons for quick input
- **Reset Button**: Reset the game and return to starting position

## 🏗️ Project Structure

```
src/
├── components/
│   ├── GameGrid.tsx      # 10x10 grid component
│   ├── GameGrid.css      # Grid styling
│   ├── CommandInput.tsx  # Command input interface
│   └── CommandInput.css  # Input styling
├── types.ts              # TypeScript type definitions
├── App.tsx              # Main game component
├── App.css              # Main app styling
├── index.tsx            # App entry point
└── index.css            # Global styles
```

## 🎮 Game Mechanics

- **Grid System**: 10x10 coordinate system (0-9 for both X and Y)
- **Movement Validation**: Commands are validated to prevent out-of-bounds movement
- **Animation Timing**: 300ms delay between command execution and visual update
- **State Management**: React hooks manage character position and command history

## 🎨 Styling Features

- **Dark Theme**: Modern dark UI with blue accents
- **Gradient Effects**: Beautiful gradients for buttons and headers
- **Hover Animations**: Interactive elements with smooth transitions
- **Responsive Grid**: Adapts to different screen sizes
- **Character Effects**: Glowing and bouncing character animations

## 🚀 Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm eject` - Ejects from Create React App (one-way operation)

## 🎯 Future Enhancements

- Multiple characters
- Obstacles and collectibles
- Level progression
- Score system
- Multiplayer support
- Custom grid sizes

## 🛠️ Built With

- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe JavaScript
- **CSS3** - Modern styling with animations
- **Create React App** - Zero-configuration build tool

Enjoy playing Code Quest Vibed! 🎮✨
