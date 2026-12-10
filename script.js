// Handles loading the events for <model-viewer>'s slotted progress bar
const onProgress = (event) => {
  const progressBar = event.target.querySelector('.progress-bar');
  const updatingBar = event.target.querySelector('.update-bar');
  updatingBar.style.width = `${event.detail.totalProgress * 100}%`;
  if (event.detail.totalProgress === 1) {
    progressBar.classList.add('hide');
    event.target.removeEventListener('progress', onProgress);
  } else {
    progressBar.classList.remove('hide');
  }
};
document.querySelector('model-viewer').addEventListener('progress', onProgress);
const viewer = document.querySelector('model-viewer');
const controls = document.querySelector('#controls');
const pause = document.querySelector('#pause');
const markers = [...viewer.querySelectorAll('.Hotspot')];
function mark(group, value) {
  for (const button of controls.querySelectorAll('[data-' + group + ']')) {
    button.setAttribute('aria-pressed', String(button.dataset[group] === value));
  }
}
const views = {Front: '-90deg 90deg', Side: '0deg 90deg', Top: '0deg 0deg', '3D': '15.3deg 74.74deg'};
let motion = 'Idle';

new ResizeObserver(() => {
  document.body.style.setProperty('--controls-height', controls.offsetHeight + 'px');
}).observe(controls);

let trackingFrame = 0;

function clearFeature() {
  cancelAnimationFrame(trackingFrame);
  markers.forEach(marker => marker.classList.remove('selected'));
  mark('part', '');
}

function setView(name, spin = false) {
  viewer.autoRotate = spin;
  viewer.resetTurntableRotation();
  viewer.cameraTarget = 'auto auto auto';
  const exploded = motion === 'Move';
  // Allow the camera to ease past the assembled model's usual zoom limit.
  if (exploded) viewer.maxCameraOrbit = 'auto auto 240%';
  else viewer.removeAttribute('max-camera-orbit');
  const distance = exploded ? '200%' : '105%';
  viewer.cameraOrbit = views[name] + ' ' + distance;
  mark('view', name);
  clearFeature();
}

function selectMotion(name) {
  motion = name;
  viewer.pause();
  viewer.animationName = name;
  viewer.currentTime = 0;
  pause.disabled = name === 'Idle';
  pause.textContent = 'Pause';
  setView(name === 'Idle' ? '3D' : 'Front', name === 'Idle');
  if (name !== 'Idle') viewer.play();
  mark('motion', name);
}

function focusPart(number) {
  setView('Front');
  const marker = markers[Number(number) - 1];
  const distances = {1: '55%', 2: '42%', 3: '62%'};
  viewer.cameraOrbit = views.Front + ' ' + distances[number];
  function targetFeature() {
    const point = viewer.queryHotspot(marker.slot);
    if (point) {
      const target = point.position.toString();
      if (target !== viewer.cameraTarget) viewer.cameraTarget = target;
    }
    if (motion !== 'Idle') trackingFrame = requestAnimationFrame(targetFeature);
  }
  targetFeature();
  marker.classList.add('selected');
  mark('part', number);
}

viewer.addEventListener('load', () => {
  controls.disabled = false;
  viewer.variantName = 'V1';
  mark('colour', 'V1');
  selectMotion('Idle');
  document.querySelector('#launch-ar').hidden = !viewer.canActivateAR;
});
markers.forEach((marker, i) => marker.addEventListener('click', () => focusPart(String(i + 1))));
controls.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const {colour, motion: clip, part, view: preset} = button.dataset;
  if (colour) {
    viewer.variantName = colour;
    mark('colour', colour);
  } else if (clip) selectMotion(clip);
  else if (preset) setView(preset, preset === '3D' && motion === 'Idle');
  else if (part) focusPart(part);
  else if (button.id === 'launch-ar') viewer.activateAR();
  else if (button === pause) {
    if (viewer.paused) viewer.play();
    else viewer.pause();
    pause.textContent = viewer.paused ? 'Resume' : 'Pause';
  }
});
