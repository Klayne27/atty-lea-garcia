
let interval = null;

self.onmessage = (e) => {
  if (e.data === "start") {
    if (interval) clearInterval(interval);
    interval = setInterval(() => self.postMessage("tick"), 1000);
  } else if (e.data === "stop") {
    clearInterval(interval);
    interval = null;
  }
};
