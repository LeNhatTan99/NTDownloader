import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// API routes
app.get('/api/proxy-download', async (req, res) => {
  try {
    const targetUrl = req.query.url as string;
    const format = req.query.format as string || 'video';
    
    if (!targetUrl) {
      return res.status(400).send('URL is required');
    }

    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://www.tiktok.com/'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status}`);
    }

    const ext = format === 'audio' ? 'mp3' : 'mp4';
    const filename = `AnyDownloader_${Date.now()}.${ext}`;

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/octet-stream');

    if (response.body) {
      Readable.fromWeb(response.body as any).pipe(res);
    } else {
      res.status(500).send('Empty response body');
    }
  } catch (error) {
    console.error('Proxy download error:', error);
    res.status(500).send('Error downloading file');
  }
});

app.post('/api/download', async (req, res) => {
  try {
    const { url, format, quality } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const isAudioOnly = format === 'audio';

    // Tiền xử lý URL: Trích xuất URL thực sự nếu người dùng paste cả đoạn text
    let cleanUrl = url;
    const urlMatch = url.match(/(https?:\/\/[^\s]+)/);
    if (urlMatch) {
      cleanUrl = urlMatch[1];
    }

    // Fix lỗi link Douyin có chứa modal_id
    const douyinModalMatch = cleanUrl.match(/douyin\.com\/.*modal_id=(\d+)/);
    if (douyinModalMatch) {
      cleanUrl = `https://www.douyin.com/video/${douyinModalMatch[1]}`;
    }

    const isTikTokOrDouyin = cleanUrl.includes('tiktok.com') || cleanUrl.includes('douyin.com');
    const isFacebook = cleanUrl.includes('facebook.com') || cleanUrl.includes('fb.watch') || cleanUrl.includes('fb.com');

    // Sử dụng API chuyên dụng cho Facebook
    if (isFacebook) {
      try {
        const fbResponse = await fetch(`https://api.siputzx.my.id/api/d/facebook?url=${encodeURIComponent(cleanUrl)}`);
        const fbText = await fbResponse.text();
        let fbData;
        try {
          fbData = JSON.parse(fbText);
        } catch (e) {
          console.error('Facebook API Parse Error:', fbText);
          return res.status(500).json({ error: 'Dịch vụ tải Facebook đang gặp sự cố.' });
        }

        if (fbData.status && fbData.data && fbData.data.downloads && fbData.data.downloads.length > 0) {
          // Tìm link theo chất lượng hoặc audio
          let selectedDownload = fbData.data.downloads[0];
          
          if (isAudioOnly) {
            const audioDownload = fbData.data.downloads.find((d: any) => d.type === 'audio');
            if (audioDownload) selectedDownload = audioDownload;
          } else {
            // Ưu tiên HD nếu chọn max hoặc 1080/720
            const wantsHD = quality === 'max' || parseInt(quality) >= 720;
            const hdDownload = fbData.data.downloads.find((d: any) => d.quality.toLowerCase().includes('hd'));
            const sdDownload = fbData.data.downloads.find((d: any) => d.quality.toLowerCase().includes('sd'));
            
            if (wantsHD && hdDownload) {
              selectedDownload = hdDownload;
            } else if (!wantsHD && sdDownload) {
              selectedDownload = sdDownload;
            }
          }

          if (selectedDownload && selectedDownload.url) {
            return res.json({ url: selectedDownload.url });
          }
        }
        
        return res.status(400).json({ error: 'Không thể tải video này từ Facebook. Video có thể ở chế độ riêng tư.' });
      } catch (error) {
        console.error('Facebook API Error:', error);
        return res.status(500).json({ error: 'Lỗi kết nối đến dịch vụ tải Facebook.' });
      }
    }

    // Sử dụng Siputzx API chuyên dụng cho TikTok/Douyin
    if (isTikTokOrDouyin) {
      try {
        const platform = cleanUrl.includes('douyin.com') ? 'douyin' : 'tiktok';
        const siputzxResponse = await fetch(`https://api.siputzx.my.id/api/d/${platform}?url=${encodeURIComponent(cleanUrl)}`);
        const text = await siputzxResponse.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch (e) {
          console.error(`${platform} API Parse Error:`, text);
          return res.status(500).json({ error: `Dịch vụ tải ${platform} đang gặp sự cố.` });
        }

        if (data.status && data.data) {
          let selectedDownload;
          
          console.log('Douyin/TikTok API response data:', JSON.stringify(data.data).substring(0, 200));
          
          // Handle Douyin format (data.downloads)
          if (data.data.downloads && Array.isArray(data.data.downloads)) {
            if (isAudioOnly) {
              const audioDownload = data.data.downloads.find((d: any) => d.url.includes('.mp3') || d.quality.includes('3'));
              if (audioDownload) selectedDownload = audioDownload;
            } else {
              const wantsHD = quality === 'max' || parseInt(quality) >= 720;
              const hdDownload = data.data.downloads.find((d: any) => d.quality.includes('2'));
              const sdDownload = data.data.downloads.find((d: any) => d.quality.includes('1'));
              
              if (wantsHD && hdDownload) {
                selectedDownload = hdDownload;
              } else if (!wantsHD && sdDownload) {
                selectedDownload = sdDownload;
              } else {
                selectedDownload = data.data.downloads[0];
              }
            }
          } 
          // Handle TikTok format (data.media)
          else if (data.data.media && Array.isArray(data.data.media)) {
            if (isAudioOnly) {
              const audioDownload = data.data.media.find((m: any) => m.type === 'audio');
              if (audioDownload) selectedDownload = audioDownload;
            } else {
              const wantsHD = quality === 'max' || parseInt(quality) >= 720;
              const hdDownload = data.data.media.find((m: any) => m.quality === 'HD' || m.type === 'video_hd');
              const sdDownload = data.data.media.find((m: any) => m.quality === 'SD' || m.type === 'video');
              
              if (wantsHD && hdDownload) {
                selectedDownload = hdDownload;
              } else if (!wantsHD && sdDownload) {
                selectedDownload = sdDownload;
              } else {
                selectedDownload = data.data.media[0];
              }
            }
          }

          if (selectedDownload && selectedDownload.url) {
            return res.json({ url: selectedDownload.url });
          }
        }
        
        return res.status(400).json({ error: data.error || `Không thể tải video này từ ${platform}.` });
      } catch (error) {
        console.error('TikTok/Douyin API Error:', error);
        return res.status(500).json({ error: 'Lỗi kết nối đến dịch vụ tải TikTok/Douyin.' });
      }
    }

    // Call Cobalt API (Public Instances - v10) cho các nền tảng khác
    const cobaltInstances = [
      'https://api.dl.woof.monster',
      'https://cobalt-api.kwiatekmiki.com',
      'https://api.qwkuns.me',
      'https://api.kektube.com',
      'https://cobaltapi.cjs.nz',
      'https://cobaltapi.squair.xyz',
      'https://api.cobalt.blackcat.sweeux.org'
    ];

    let cobaltData = null;
    let cobaltError = null;
    let cobaltStatus = 500;

    for (const instance of cobaltInstances) {
      try {
        const response = await fetch(instance, {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Origin': instance.replace('api.', '').replace('cobaltapi.', 'cobalt.').replace('cobalt-api.', 'cobalt.'),
            'Referer': instance.replace('api.', '').replace('cobaltapi.', 'cobalt.').replace('cobalt-api.', 'cobalt.') + '/',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          },
          body: JSON.stringify({
            url: cleanUrl,
            videoQuality: quality === 'max' ? 'max' : quality,
            downloadMode: isAudioOnly ? 'audio' : 'auto',
            audioFormat: isAudioOnly ? 'mp3' : 'best',
            filenameStyle: 'classic',
          }),
        });

        const text = await response.text();
        
        if (response.ok) {
          const data = JSON.parse(text);
          if (data.status !== 'error' && data.status !== 'rate-limit') {
            cobaltData = data;
            break; // Thành công, thoát khỏi vòng lặp
          }
        } else {
          console.error(`Cobalt API Error (${instance}):`, response.status, text);
          cobaltStatus = response.status;
          try {
            const errorData = JSON.parse(text);
            if (errorData.error && errorData.error.code) {
              cobaltError = errorData.error.code;
            }
          } catch (e) {}
        }
      } catch (error) {
        console.error(`Cobalt Instance Error (${instance}):`, error);
      }
    }

    if (!cobaltData) {
      let errorMessage = 'Không thể xử lý link này. Dịch vụ có thể đang quá tải hoặc link không được hỗ trợ.';
      if (cobaltError === 'error.api.youtube.login') {
        errorMessage = 'Video này yêu cầu đăng nhập để xem, không thể tải xuống.';
      } else if (cobaltError) {
        errorMessage = `Lỗi từ máy chủ tải xuống: ${cobaltError}`;
      }
      return res.status(400).json({ error: errorMessage });
    }

    if (cobaltData.url) {
      res.json({ url: cobaltData.url });
    } else {
      res.status(400).json({ error: 'Không tìm thấy link tải xuống. Định dạng này có thể không được hỗ trợ.' });
    }
  } catch (error: any) {
    console.error('Download proxy error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ. Vui lòng thử lại sau.' });
  }
});

// Setup Vite or static serving
async function setupApp() {
  if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

setupApp();

// Export for Vercel
export default app;

// Listen if not on Vercel
if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

