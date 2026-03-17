import React, { useState } from 'react';
import { Download, Link as LinkIcon, Music, Video, Loader2, AlertCircle, CheckCircle2, Settings2 } from 'lucide-react';

export default function VideoDownloader() {
  const [url, setUrl] = useState('');
  const [format, setFormat] = useState<'video' | 'audio'>('video');
  const [quality, setQuality] = useState('1080');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setStatus('loading');
    setErrorMessage('');
    setDownloadUrl('');

    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url,
          format,
          quality,
        }),
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Raw response:', text);
        if (text.includes('<!DOCTYPE html>') || text.includes('<html')) {
          throw new Error(`Lỗi máy chủ (${response.status}): Trang không tìm thấy hoặc lỗi cấu hình (404 Not Found).`);
        }
        throw new Error(`Lỗi máy chủ (${response.status}): Phản hồi không hợp lệ. Chi tiết: ${text.substring(0, 100)}`);
      }

      if (!response.ok) {
        throw new Error(data.error || 'Đã xảy ra lỗi không xác định.');
      }

      if (data.url) {
        setDownloadUrl(data.url);
        setStatus('success');
      } else {
        throw new Error('Không nhận được link tải xuống.');
      }
    } catch (error: any) {
      console.error(error);
      setStatus('error');
      setErrorMessage(error.message || 'Đã xảy ra lỗi không mong muốn.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 sm:py-20">
      <div className="text-center mb-10">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 mb-4">
          Tải Video & Âm Thanh
        </h1>
        <p className="text-lg text-zinc-600 max-w-xl mx-auto">
          Hỗ trợ tải từ YouTube, TikTok, Facebook, Douyin và nhiều nền tảng khác. Miễn phí, nhanh chóng và chất lượng cao.
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden">
        <form onSubmit={handleDownload} className="p-6 sm:p-8">
          {/* URL Input */}
          <div className="mb-6">
            <label htmlFor="url" className="block text-sm font-medium text-zinc-700 mb-2">
              Đường dẫn (URL)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LinkIcon className="h-5 w-5 text-zinc-400" />
              </div>
              <input
                type="text"
                id="url"
                required
                placeholder="Dán link video vào đây (VD: https://v.douyin.com/...)"
                className="block w-full pl-10 pr-3 py-3 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-shadow outline-none text-zinc-900 placeholder:text-zinc-400"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
            {/* Format Selection */}
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                Định dạng
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormat('video')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border text-sm font-medium transition-colors ${
                    format === 'video'
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                      : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  <Video className="w-4 h-4" />
                  Video
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('audio')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border text-sm font-medium transition-colors ${
                    format === 'audio'
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                      : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  <Music className="w-4 h-4" />
                  Âm thanh (MP3)
                </button>
              </div>
            </div>

            {/* Quality Selection */}
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                Chất lượng {format === 'audio' ? '(Không áp dụng)' : ''}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Settings2 className="h-4 w-4 text-zinc-400" />
                </div>
                <select
                  disabled={format === 'audio'}
                  value={quality}
                  onChange={(e) => setQuality(e.target.value)}
                  className="block w-full pl-9 pr-10 py-2.5 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-zinc-900 appearance-none bg-white disabled:bg-zinc-100 disabled:text-zinc-400 transition-colors"
                >
                  <option value="max">Tốt nhất (Max)</option>
                  <option value="1080">1080p</option>
                  <option value="720">720p</option>
                  <option value="480">480p</option>
                  <option value="360">360p</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                  <svg className="h-4 w-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={status === 'loading' || !url}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 px-4 rounded-xl font-medium transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {status === 'loading' ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Đang xử lý...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Tải xuống ngay
              </>
            )}
          </button>
        </form>

        {/* Results Area */}
        {status === 'error' && (
          <div className="px-6 pb-6 sm:px-8 sm:pb-8">
            <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-start gap-3 text-red-800">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium mb-1">Lỗi tải xuống</h4>
                <p className="text-sm text-red-700/90">{errorMessage}</p>
              </div>
            </div>
          </div>
        )}

        {status === 'success' && downloadUrl && (
          <div className="px-6 pb-6 sm:px-8 sm:pb-8">
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-6 text-center">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <h4 className="font-medium text-emerald-900 mb-2">Xử lý thành công!</h4>
              <p className="text-sm text-emerald-700 mb-6">
                File của bạn đã sẵn sàng để tải xuống.
              </p>
              <a
                href={`/api/proxy-download?url=${encodeURIComponent(downloadUrl)}&format=${format}`}
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-6 rounded-lg font-medium transition-colors"
              >
                <Download className="w-4 h-4" />
                Lưu file về máy
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Supported Platforms */}
      <div className="mt-12 text-center">
        <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider mb-6">
          Hỗ trợ các nền tảng phổ biến
        </p>
        <div className="flex flex-wrap justify-center gap-4 sm:gap-8 opacity-60 grayscale">
          <span className="font-bold text-xl">YouTube</span>
          <span className="font-bold text-xl">TikTok</span>
          <span className="font-bold text-xl">Facebook</span>
          <span className="font-bold text-xl">Douyin</span>
          <span className="font-bold text-xl">Instagram</span>
          <span className="font-bold text-xl">Twitter</span>
        </div>
      </div>
    </div>
  );
}
