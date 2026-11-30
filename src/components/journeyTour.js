const openingStop = { at: 0, from: 0, label: "A little closer to nature", title: ["A forest.", "Within reach."], text: "A living world of fern, moss and stone. Shaped by you." };

export const tourStops = [
  openingStop,
  { at: .15, from: .10, label: "At the threshold", title: ["Look through", "the glass."], text: "Follow the curve of the bowl. Beyond the reflections, a small landscape opens up." },
  { at: .30, from: .235, label: "On the forest floor", title: ["A soft place", "to begin."], text: "Move closer to the moss. What looks like a green carpet resolves into hundreds of tiny leaflets.", image: "moss", focus: [.64, .68], pin: "Cushion moss", detail: "Look for the rounded mounds between the stones. Their fine, feathery surface gives the landscape its softness.", observation: "Notice the contrast between the bright tips and the shaded spaces beneath them." },
  { at: .43, from: .365, label: "Along the slate path", title: ["Follow the", "little pathway."], text: "Follow the stones through the moss. Each rough edge brings a change in scale and texture.", image: "moss", focus: [.28, .59], pin: "Slate stepping stones", detail: "Flat pieces of slate form a path through the planting. Their uneven edges and layered faces contrast with the soft moss.", observation: "Follow the gaps between the stones as the path narrows into the foliage." },
  { at: .55, from: .49, label: "Looking up", title: ["A canopy", "in miniature."], text: "Lift your gaze from the path. The fern opens above it, turning a small bowl into a woodland.", image: "moss", focus: [.61, .29], pin: "Fern fronds", detail: "The fronds arch above the moss and slate. Their repeating leaflets create a delicate silhouette against the light.", observation: "Trace a stem outwards and watch how the leaflets become smaller towards the tip." },
  { at: .70, from: .65, label: "Under the canopy", title: ["Pause beneath", "the leaves."], text: "From the moss floor, the fern becomes a canopy. A bead of water catches the light beneath one leaflet.", image: "fern", focus: [.49, .415], pin: "A bead of water", detail: "A small droplet hangs beneath the fern. Its curved surface catches bright highlights and bends the surrounding view.", observation: "Look just below the leaf edge for the clear outline of the drop." },
  { at: .84, from: .795, label: "A world in a drop", title: ["The forest,", "reflected."], text: "Move closer again. The smallest detail holds another view of the world you just explored.", image: "dew", focus: [.50, .52], pin: "The reflected clearing", detail: "Inside the droplet, the forest appears curved and inverted. The bright rim separates this tiny reflected world from the soft background.", observation: "Find the trunks and fern shapes inside the reflection." },
  { ...openingStop, at: 1, from: .972 },
];

// Repeated camera positions create time to look before the next movement begins.
const mossCameras = [
  { at: .20, focus: [.53, .50], zoom: 1.05 },
  { at: .27, focus: [.64, .68], zoom: 1.22 },
  { at: .33, focus: [.64, .68], zoom: 1.22 },
  { at: .40, focus: [.28, .59], zoom: 1.30 },
  { at: .46, focus: [.28, .59], zoom: 1.30 },
  { at: .53, focus: [.61, .29], zoom: 1.24 },
  { at: .555, focus: [.61, .29], zoom: 1.24 },
  { at: .67, focus: [.61, .29], zoom: 2.25 },
];

function cameraAt(cameras, progress) {
  const end = cameras.findIndex(camera => camera.at >= progress);
  if (end === 0) return cameras[0];
  if (end < 0) return cameras[cameras.length - 1];
  const a = cameras[end - 1], b = cameras[end];
  const t = (progress - a.at) / (b.at - a.at);
  const ease = t * t * (3 - 2 * t);
  return {
    focus: a.focus.map((value, index) => value + (b.focus[index] - value) * ease),
    zoom: a.zoom + (b.zoom - a.zoom) * ease,
  };
}


export const canopyTransition = [.615, .67];
export const dewTransition = [.765, .815];
const fernCameras = [
  { at: .615, focus: [.49, .415], zoom: 1.06 },
  { at: .70, focus: [.49, .415], zoom: 1.24 },
  { at: .705, focus: [.49, .415], zoom: 1.24 },
  { at: .815, focus: [.49, .415], zoom: 2.8 },
];
const dewCameras = [
  { at: .765, focus: [.50, .52], zoom: 1.04 },
  { at: .84, focus: [.50, .52], zoom: 1.22 },
  { at: .845, focus: [.50, .52], zoom: 1.22 },
  { at: .965, focus: [.50, .52], zoom: 5.8 },
];
export function detailCamerasAt(progress) {
  return {
    moss: cameraAt(mossCameras, progress),
    fern: cameraAt(fernCameras, progress),
    dew: cameraAt(dewCameras, progress),
  };
}

function smoothRange(value, start, end) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// The portal opens only after the camera has entered the reflected forest.
export function returnFlightAt(progress) {
  return {
    reveal: smoothRange(progress, .90, .965),
    settle: smoothRange(progress, .915, 1),
    copyOpacity: progress < .972
      ? 1 - smoothRange(progress, .85, .895)
      : smoothRange(progress, .972, 1),
  };
}

export const tourDuration = 20;
const timedStops = [
  { seconds: 0, progress: 0 },
  { seconds: .9, progress: 0 },
  { seconds: 2.4, progress: .15 },
  { seconds: 2.9, progress: .15 },
  { seconds: 4.35, progress: .30 },
  { seconds: 5.25, progress: .30 },
  { seconds: 6.65, progress: .43 },
  { seconds: 7.45, progress: .43 },
  { seconds: 8.9, progress: .55 },
  { seconds: 9.75, progress: .55 },
  { seconds: 11.6, progress: .70 },
  { seconds: 12.55, progress: .70 },
  { seconds: 14.45, progress: .84 },
  { seconds: 15.45, progress: .84 },
  { seconds: 18.9, progress: 1 },
  { seconds: tourDuration, progress: 1 },
];

export function tourProgressAt(seconds) {
  const time = ((seconds % tourDuration) + tourDuration) % tourDuration;
  const end = timedStops.findIndex(stop => stop.seconds > time);
  const a = timedStops[end - 1], b = timedStops[end];
  const t = (time - a.seconds) / (b.seconds - a.seconds);
  const ease = t * t * (3 - 2 * t);
  return a.progress + (b.progress - a.progress) * ease;
}

// Resume after a stop's dwell when the user has explicitly scrolled to it.
// The final clearing still gets its closing hold before the loop wraps.
export function tourTimeAtProgress(progress) {
  if (progress >= 1) return timedStops.find(stop => stop.progress === 1).seconds;
  const end = timedStops.findIndex(stop => stop.progress > Math.max(0, progress));
  const a = timedStops[end - 1], b = timedStops[end];
  const fraction = (Math.max(0, progress) - a.progress) / (b.progress - a.progress);
  let low = 0, high = 1;
  for (let i = 0; i < 24; i++) {
    const t = (low + high) / 2;
    if (t * t * (3 - 2 * t) < fraction) low = t;
    else high = t;
  }
  return a.seconds + (b.seconds - a.seconds) * (low + high) / 2;
}
