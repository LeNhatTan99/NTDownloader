import React, { useState, useEffect } from 'react';
import { Copy, CheckCircle2 } from 'lucide-react';

export default function HexColorPicker() {
  const [color, setColor] = useState('#4f46e5');
  const [copied, setCopied] = useState(false);

  // Convert HEX to RGB
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  // Convert HEX to HSL
  const hexToHsl = (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return null;
    let { r, g, b } = rgb;
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0; // achromatic
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  };

  const rgb = hexToRgb(color);
  const hsl = hexToHsl(color);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:py-20">
      <div className="text-center mb-10">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 mb-4">
          HEX Color Picker
        </h1>
        <p className="text-lg text-zinc-600 max-w-xl mx-auto">
          Công cụ chọn mã màu chuẩn HEX, RGB, HSL trực tuyến dễ dàng.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Color Picker Area */}
          <div className="flex flex-col items-center justify-center space-y-6">
            <div 
              className="w-full aspect-square max-w-[240px] rounded-2xl shadow-inner border border-zinc-200 transition-colors duration-200"
              style={{ backgroundColor: color }}
            />
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full h-12 rounded cursor-pointer"
            />
          </div>

          {/* Color Values Area */}
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-500 uppercase tracking-wider">HEX</label>
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  value={color.toUpperCase()} 
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^#[0-9A-F]{0,6}$/i.test(val)) {
                      setColor(val);
                    }
                  }}
                  className="flex-1 px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl font-mono text-lg focus:ring-2 focus:ring-indigo-600 outline-none"
                />
                <button 
                  onClick={() => copyToClipboard(color.toUpperCase())}
                  className="p-3 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-xl transition-colors"
                  title="Copy HEX"
                >
                  {copied ? <CheckCircle2 className="w-6 h-6" /> : <Copy className="w-6 h-6" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-500 uppercase tracking-wider">RGB</label>
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  readOnly
                  value={rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : ''} 
                  className="flex-1 px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl font-mono text-lg outline-none text-zinc-600"
                />
                <button 
                  onClick={() => rgb && copyToClipboard(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)}
                  className="p-3 bg-zinc-100 text-zinc-600 hover:bg-zinc-200 rounded-xl transition-colors"
                  title="Copy RGB"
                >
                  <Copy className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-500 uppercase tracking-wider">HSL</label>
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  readOnly
                  value={hsl ? `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` : ''} 
                  className="flex-1 px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl font-mono text-lg outline-none text-zinc-600"
                />
                <button 
                  onClick={() => hsl && copyToClipboard(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`)}
                  className="p-3 bg-zinc-100 text-zinc-600 hover:bg-zinc-200 rounded-xl transition-colors"
                  title="Copy HSL"
                >
                  <Copy className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
