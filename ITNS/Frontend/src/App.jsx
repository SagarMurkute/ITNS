import React from 'react';
import LiveScoreboard from './components/LiveScoreboard';

function App() {
  // Production Deployment: Extract contextually via your React Router configuration matrix
  const currentActiveMatchId = "663f10fd7c32bf143c8d19a2"; 

  return (
    <div className="App">
      <LiveScoreboard matchId={currentActiveMatchId} />
    </div>
  );
}

export default App;