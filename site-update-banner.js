(() => {
  'use strict';
  const time = document.getElementById('site-update-time');
  const source = document.getElementById('site-update-source');
  if (!time || !source) return;
  // Public GitHub repository and publishing branch. Change these if the site moves.
  const endpoint = 'https://api.github.com/repos/thelaw818/TheFuture/commits?sha=main&per_page=1';
  const packaged = Date.parse(time.dateTime);
  let busy = false;
  const formatter = new Intl.DateTimeFormat('en-US', {timeZone:'America/Los_Angeles',month:'long',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true,timeZoneName:'short'});
  async function check() {
    if (busy || !/^https?:$/.test(location.protocol)) return;
    busy = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(endpoint, {cache:'no-store',signal:controller.signal,headers:{Accept:'application/vnd.github+json'}});
      if (!response.ok) throw new Error('GitHub status '+response.status);
      const commits = await response.json();
      const stamp = commits[0]?.commit?.committer?.date;
      const parsed = Date.parse(stamp);
      if (!Number.isFinite(parsed)) throw new Error('Missing commit date');
      if (parsed < packaged) return;
      time.dateTime = new Date(parsed).toISOString();
      time.textContent = formatter.format(parsed);
      source.textContent = 'Latest GitHub main-branch commit · Pacific time';
    } catch (_) {
      // Keep the last known timestamp; never substitute the current clock time.
      source.textContent = time.dateTime === new Date(packaged).toISOString() || Date.parse(time.dateTime) === packaged ? 'Packaged website version · live check unavailable' : 'Last known GitHub update · live check unavailable';
    } finally {clearTimeout(timeout);busy = false;}
  }
  check();
  setInterval(check, 5 * 60 * 1000);
})();
