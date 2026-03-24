import React from 'react';
import { createRoot } from 'react-dom/client';

const App = () => {
  return <div>Web Marketing Site</div>;
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);