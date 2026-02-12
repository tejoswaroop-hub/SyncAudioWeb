const media = document.getElementById("media");
const ws = new WebSocket(`ws://${location.host}`);
const seekbar = document.getElementById("seekbar");
const timeDisplay = document.getElementById("time");
const playBtn = document.getElementById("playBtn");

// Toggle Play/Pause
function togglePlay() {
  if (media.paused) {
    const startTime = Date.now() + 1500; // 1.5s sync buffer
    ws.send(JSON.stringify({ type: "play", time: startTime }));
  } else {
    ws.send(JSON.stringify({ type: "pause" }));
  }
}

ws.onmessage = e => {
  const msg = JSON.parse(e.data);

  if (msg.type === "play") {
    const delay = msg.time - Date.now();
    setTimeout(() => {
      media.play();
      playBtn.innerText = "Pause All";
    }, Math.max(0, delay));
  }

  if (msg.type === "pause") {
    media.pause();
    playBtn.innerText = "Play All";
  }
  
  if (msg.type === "seek") {
    media.currentTime = msg.time;
  }
};

// Sync Seekbar
seekbar.oninput = () => {
  ws.send(JSON.stringify({ type: "seek", time: seekbar.value }));
};

// Update Seekbar UI
media.ontimeupdate = () => {
  seekbar.max = media.duration;
  seekbar.value = media.currentTime;
  let mins = Math.floor(media.currentTime / 60);
  let secs = Math.floor(media.currentTime % 60);
  timeDisplay.innerText = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

// YouTube-style Spacebar Support
window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault(); 
    togglePlay();
  }
});