export const tourStops = [
  { at: 0, from: 0, label: "A little closer to nature", title: ["A forest.", "Within reach."], text: "A living world of fern, moss and stone. Shaped by you." },
  { at: .15, from: .10, label: "At the threshold", title: ["Look through", "the glass."], text: "Follow the curve of the bowl. Beyond the reflections, a small landscape opens up." },
  { at: .30, from: .235, label: "On the forest floor", title: ["A soft place", "to begin."], text: "Move closer to the moss. What looks like a green carpet resolves into hundreds of tiny leaflets.", image: "moss", focus: [.64, .68], pin: "Cushion moss", detail: "Look for the rounded mounds between the stones. Their fine, feathery surface gives the landscape its softness.", observation: "Notice the contrast between the bright tips and the shaded spaces beneath them." },
  { at: .43, from: .365, label: "Along the slate path", title: ["Follow the", "little pathway."], text: "Follow the stones through the moss. Each rough edge brings a change in scale and texture.", image: "moss", focus: [.28, .59], pin: "Slate stepping stones", detail: "Flat pieces of slate form a path through the planting. Their uneven edges and layered faces contrast with the soft moss.", observation: "Follow the gaps between the stones as the path narrows into the foliage." },
  { at: .55, from: .49, label: "Looking up", title: ["A canopy", "in miniature."], text: "Lift your gaze from the path. The fern opens above it, turning a small bowl into a woodland.", image: "moss", focus: [.61, .29], pin: "Fern fronds", detail: "The fronds arch above the moss and slate. Their repeating leaflets create a delicate silhouette against the light.", observation: "Trace a stem outwards and watch how the leaflets become smaller towards the tip." },
  { at: .70, from: .63, label: "Under the canopy", title: ["Pause beneath", "the leaves."], text: "From the moss floor, the fern becomes a canopy. A bead of water catches the light beneath one leaflet.", image: "fern", focus: [.49, .415], pin: "A bead of water", detail: "A small droplet hangs beneath the fern. Its curved surface catches bright highlights and bends the surrounding view.", observation: "Look just below the leaf edge for the clear outline of the drop." },
  { at: .84, from: .775, label: "A world in a drop", title: ["The forest,", "reflected."], text: "Move closer again. The smallest detail holds another view of the world you just explored.", image: "dew", focus: [.50, .52], pin: "The reflected clearing", detail: "Inside the droplet, the forest appears curved and inverted. The bright rim separates this tiny reflected world from the soft background.", observation: "Find the trunks and fern shapes inside the reflection." },
  { at: 1, from: .95, label: "Your own small world", title: ["Bring the", "outside in."], text: "Glass for the light. Moss for softness. Slate for a path. Ferns for a canopy. Shape your own landscape in the studio." },
];

// Repeated camera positions create time to look before the next movement begins.
const mossCameras = [
  { at: .20, focus: [.53, .50], zoom: 1.05 },
  { at: .27, focus: [.64, .68], zoom: 1.22 },
  { at: .33, focus: [.64, .68], zoom: 1.22 },
  { at: .40, focus: [.28, .59], zoom: 1.30 },
  { at: .46, focus: [.28, .59], zoom: 1.30 },
  { at: .53, focus: [.61, .29], zoom: 1.24 },
  { at: .60, focus: [.61, .29], zoom: 1.24 },
];

export function mossCameraAt(progress) {
  const end = mossCameras.findIndex(camera => camera.at >= progress);
  if (end === 0) return mossCameras[0];
  if (end < 0) return mossCameras[mossCameras.length - 1];
  const a = mossCameras[end - 1], b = mossCameras[end];
  const t = (progress - a.at) / (b.at - a.at);
  const ease = t * t * (3 - 2 * t);
  return {
    focus: a.focus.map((value, index) => value + (b.focus[index] - value) * ease),
    zoom: a.zoom + (b.zoom - a.zoom) * ease,
  };
}


export const tourDuration = 64;
const timedStops = [
  { seconds: 0, progress: 0 },
  { seconds: 5, progress: 0 },
  { seconds: 9, progress: .15 },
  { seconds: 12, progress: .15 },
  { seconds: 16, progress: .30 },
  { seconds: 21, progress: .30 },
  { seconds: 25, progress: .43 },
  { seconds: 29, progress: .43 },
  { seconds: 33, progress: .55 },
  { seconds: 37, progress: .55 },
  { seconds: 41, progress: .70 },
  { seconds: 46, progress: .70 },
  { seconds: 50, progress: .84 },
  { seconds: 55, progress: .84 },
  { seconds: 59, progress: 1 },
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
