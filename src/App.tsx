import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import VideoDownloader from './pages/VideoDownloader';
import HexColorPicker from './pages/HexColorPicker';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<VideoDownloader />} />
          <Route path="hex-color-picker" element={<HexColorPicker />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
