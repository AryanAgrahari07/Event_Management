import './App.css'
import { useState } from 'react'
import Event from './pages/Event'
import EventProvider from './context/EventContext';

function App() {

  return (
    <EventProvider>
      <Event />
    </EventProvider>
  );
}

export default App;
