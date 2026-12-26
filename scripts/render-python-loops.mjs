// Rebuild the original sample video on Windows with Node 22+, Edge and System.Speech.
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const temp = await mkdtemp(path.join(tmpdir(), 'sarmad-loops-'));
const storyboard = path.join(root, 'scripts/python-loops-storyboard.json');
const scenes = JSON.parse(await readFile(storyboard, 'utf8'));
execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File',
  path.join(root, 'scripts/synthesize-loops.ps1'), '-Storyboard', storyboard, '-OutputDirectory', temp]);
for (let i = 0; i < scenes.length; i++) {
  scenes[i].audio = (await readFile(path.join(temp, `scene-${i}.wav`))).toString('base64');
}

const edge = process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
let accept, fail;
const result = new Promise((resolve, reject) => { accept = resolve; fail = reject; });
const server = createServer((request, response) => {
  if (request.method === 'POST' && request.url === '/result') {
    const chunks = [];
    request.on('data', (chunk) => chunks.push(chunk));
    request.on('end', () => {
      try { accept(JSON.parse(Buffer.concat(chunks).toString())); }
      catch (error) { fail(error); }
      response.end('ok');
    });
  } else if (request.method === 'POST' && request.url === '/error') {
    const chunks = [];
    request.on('data', (chunk) => chunks.push(chunk));
    request.on('end', () => { fail(new Error(Buffer.concat(chunks).toString())); response.end('ok'); });
  } else {
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.end(`<html><body><script>(${render.toString()})(${JSON.stringify(scenes)})
      .then(result => fetch('/result', { method: 'POST', body: JSON.stringify(result) }))
      .catch(error => fetch('/error', { method: 'POST', body: String(error.stack || error) }));</script></body></html>`);
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const browser = spawn(edge, ['--headless=new', '--disable-gpu', '--autoplay-policy=no-user-gesture-required',
  `--user-data-dir=${path.join(temp, 'profile')}`, `http://127.0.0.1:${server.address().port}/`], { windowsHide: true, stdio: 'ignore' });
browser.on('error', fail);
const timeout = setTimeout(() => fail(new Error('Video rendering timed out')), 240000);
try {
  const { video, times } = await result;
  const output = path.join(root, 'public/lesson-media');
  await mkdir(output, { recursive: true });
  await writeFile(path.join(output, 'python-loops.webm'), Buffer.from(video, 'base64'));
  const stamp = (seconds) => {
    const ms = Math.round(seconds * 1000);
    return `${String(Math.floor(ms / 3600000)).padStart(2, '0')}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`;
  };
  const captions = scenes.map((scene, i) => `${i + 1}\n${stamp(times[i])} --> ${stamp(times[i + 1])}\n${scene.narration}\n`).join('\n');
  await writeFile(path.join(output, 'python-loops.vtt'), `WEBVTT\n\n${captions}`);
  console.log('Created public/lesson-media/python-loops.webm and captions.');
} finally {
  clearTimeout(timeout);
  server.close();
  browser.kill();
  console.log(`Temporary production files: ${temp}`);
}

async function render(scenes) {
  const canvas = document.createElement('canvas');
  canvas.width = 1280; canvas.height = 720;
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  const audio = new AudioContext();
  await audio.resume();
  const destination = audio.createMediaStreamDestination();
  const buffers = await Promise.all(scenes.map((scene) => audio.decodeAudioData(
    Uint8Array.from(atob(scene.audio), (c) => c.charCodeAt(0)).buffer)));
  const times = [0];
  for (const buffer of buffers) times.push(times.at(-1) + buffer.duration + 1.2);
  const stream = new MediaStream([...canvas.captureStream(24).getVideoTracks(), ...destination.stream.getAudioTracks()]);
  const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8,opus', videoBitsPerSecond: 1800000 });
  const chunks = [];
  recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
  const finished = new Promise((resolve) => { recorder.onstop = resolve; });
  const start = audio.currentTime + 0.3;
  buffers.forEach((buffer, i) => {
    const source = audio.createBufferSource(); source.buffer = buffer;
    source.connect(destination); source.start(start + times[i] + 0.2);
  });
  function box(x, y, w, h, color, radius = 16) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fill();
  }
  function label(value, x, y, size, color, font = 'Segoe UI') {
    ctx.fillStyle = color; ctx.font = `${size}px ${font}`; ctx.fillText(value, x, y);
  }
  function draw(index, progress) {
    const scene = scenes[index];
    ctx.fillStyle = '#101c39'; ctx.fillRect(0, 0, 1280, 720);
    box(48, 38, 36, 36, '#535be8', 10); label('S', 58, 64, 23, '#ffffff');
    label('SARMAD ACADEMY  /  PYTHON LAB', 98, 64, 19, '#aebcff');
    label(`0${index + 1} / 0${scenes.length}`, 1130, 64, 19, '#aebcff');
    label(scene.title, 48, 141, 42, '#ffffff');
    box(48, 174, 652, 392, '#1b2b4b');
    label('PYTHON EDITOR', 76, 216, 16, '#9eafff');
    scene.code.split('\n').forEach((line, n) => {
      label(String(n + 1).padStart(2, '0'), 78, 274 + n * 44, 20, '#8293b7', 'Consolas');
      label(line, 125, 274 + n * 44, 27, '#e4eaff', 'Consolas');
    });
    box(724, 174, 508, 392, '#f3f6ff');
    label(index === 0 ? 'INPUT COLLECTION' : 'LOOP TRACE', 754, 216, 16, '#404e8c');
    const active = index === 0 ? -1 : Math.min(2, Math.floor(progress * 3));
    scene.steps.forEach((step, n) => {
      const y = 240 + n * 82;
      box(754, y, 446, 66, n === active ? '#d6e0ff' : '#e5eafa', 10);
      box(768, y + 12, 42, 42, n === active ? '#373dbb' : '#c9d4ee', 10);
      label(String(n + 1), 781, y + 41, 22, n === active ? '#ffffff' : '#33436a');
      label(step, 828, y + 41, 24, '#17233b');
    });
    box(48, 590, 1184, 76, '#253758');
    label(scene.caption, 74, 638, 24, '#f9d27c');
    box(48, 686, 1184, 6, '#344464', 3);
    box(48, 686, Math.max(6, 1184 * (times[index] + progress * (times[index + 1] - times[index])) / times.at(-1)), 6, '#8999ff', 3);
  }
  draw(0, 0);
  recorder.start();
  await new Promise((resolve) => {
    function frame() {
      const elapsed = Math.max(0, audio.currentTime - start);
      if (elapsed >= times.at(-1)) { resolve(); return; }
      const index = Math.max(0, times.findIndex((time) => time > elapsed) - 1);
      draw(index, (elapsed - times[index]) / (times[index + 1] - times[index]));
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
  recorder.stop(); await finished; await audio.close();
  const blob = new Blob(chunks, { type: 'video/webm' });
  const video = await new Promise((resolve) => {
    const reader = new FileReader(); reader.onload = () => resolve(reader.result.split(',')[1]); reader.readAsDataURL(blob);
  });
  return { video, times };
}
