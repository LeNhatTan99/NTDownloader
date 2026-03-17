import express from 'express';
import fetch from 'node-fetch';

async function test() {
  const url = '这让我还怎么教…🤣#宝宝识字 #人类幼崽迷惑行为 #内容过于真实 #小煤气罐罐 https://v.douyin.com/CjJ8Pcmr1b0/ 复制此链接，打开Douyin搜索，直接观看视频！';
  
  try {
    const res = await fetch('http://localhost:3000/api/download', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: url,
        format: 'video',
        quality: '1080'
      }),
    });
    const text = await res.text();
    console.log('/api/download response:', text);
  } catch (e) {
    console.error('error:', e);
  }
}
test();
