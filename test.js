const url = 'https://www.facebook.com/reel/1257516396346300';

async function test() {
  const response = await fetch('https://api.siputzx.my.id/api/d/facebook?url=https://www.facebook.com/reel/1257516396346300');
  const text = await response.text();
  console.log(text);
}
test();
