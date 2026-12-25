import { plan } from './charts.js';

// Muted, and with different dashes, so that lines are neither too loud nor told apart by color alone; `default.css` repeats these for the key
const LINES = {
  cooperated: { color: '#86a9cf', dash: [] },
  exploited: { color: '#dd8c66', dash: [6, 4] },
  mutinies: { color: '#eba9c8', dash: [], width: 2 },
  shared: { color: '#74bfae', dash: [1.5, 4] }
};
// default.css repeats these for the key, too
const BORDER = '#c3cbcf';
const OPACITY_LINES = 0.75;
const LAND_LOW = [32, 38, 42];
const LAND_HIGH = [52, 98, 62];
const SCALE = [[124, 138, 146], [190, 197, 201], [255, 255, 255]];
const SCALE_WELLBEING = [[140, 155, 255], [201, 201, 196], [255, 211, 79]];

const mix = (a, b, t) => a.map((value, i) => Math.round(value + (b[i] - value) * t));

function colorize(scale, t) {
  const [low, middle, high] = scale;
  return `rgb(${t < 0.5 ? mix(low, middle, t * 2) : mix(middle, high, t * 2 - 1)})`;
}

// Matches the canvas to a size on the page, and returns a context that works in CSS pixels
function prepare(canvas, width, height) {
  const ratio = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const context = canvas.getContext('2d');
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  return { context, height, width };
}

const readers = {
  wellbeing: ({ wellbeing }) => wellbeing / 100,
  reach: ({ reach }) => reach / 5,
  stock: ({ stock }, simulation) => Math.min(1, stock / (simulation.reserve() * 3)),
  strain: ({ strain }) => strain,
  resentment: ({ grudges }) => Math.min(1, [...grudges.values()].reduce((a, b) => a + b, 0))
};

// Moves the visible map toward the scene; at a strength of 1, it matches it
export function blendMap(canvas, scene, strength) {
  const isNew = canvas.width !== scene.width;
  if (isNew) canvas.width = canvas.height = scene.width;
  const context = canvas.getContext('2d');
  context.globalAlpha = isNew ? 1 : strength;
  context.drawImage(scene, 0, 0);
}

export function drawMap(scene, width, simulation, { batches, selected, showBorders, view }) {
  const { context } = prepare(scene, width, width);
  const { land, people, size } = simulation;
  const cell = width / size;
  const center = (value) => (value + 0.5) * cell;
  // Compared with twice the average limit, so that rich places and growth stay visible
  const full = simulation.settings.capacity * 2;
  for (let i = 0; i < land.length; i++) {
    const t = Math.min(1, land[i] / full);
    context.fillStyle = `rgb(${mix(LAND_LOW, LAND_HIGH, t)})`;
    context.fillRect((i % size) * cell, Math.floor(i / size) * cell, cell + 0.5, cell + 0.5);
  }
  if (showBorders) {
    context.strokeStyle = BORDER;
    for (const { at, isContinent } of simulation.borders()) {
      context.lineWidth = isContinent ? 2 : 1;
      context.setLineDash(isContinent ? [] : [3, 5]);
      context.beginPath();
      context.moveTo(at * cell, 0);
      context.lineTo(at * cell, width);
      context.moveTo(0, at * cell);
      context.lineTo(width, at * cell);
      context.stroke();
    }
  }
  for (const { interactions, strength } of batches) {
    context.globalAlpha = OPACITY_LINES * strength;
    for (const { from, to, type } of interactions) {
      const { color, dash, width: factor = 1 } = LINES[type];
      context.lineWidth = Math.min(3, Math.max(1.25, cell / 10)) * factor;
      context.setLineDash(dash);
      context.strokeStyle = color;
      context.beginPath();
      context.moveTo(center(from.x), center(from.y));
      context.lineTo(center(to.x), center(to.y));
      context.stroke();
    }
  }
  context.setLineDash([]);
  const scale = view === 'wellbeing' ? SCALE_WELLBEING : SCALE;
  for (const person of people) {
    context.globalAlpha = selected && person !== selected && !simulation.isInReach(selected, person) ? 0.2 : 1;
    context.fillStyle = colorize(scale, readers[view](person, simulation));
    context.beginPath();
    context.arc(center(person.x), center(person.y), cell * 0.38, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
  if (!selected) return;
  context.lineWidth = 2;
  context.strokeStyle = '#fff';
  context.beginPath();
  context.arc(center(selected.x), center(selected.y), cell * 0.8, 0, Math.PI * 2);
  context.stroke();
}

export function drawChart(canvas, { max, series }, history, previous, hovered) {
  const { context, height, width } = prepare(canvas, canvas.clientWidth, 104);
  if (!width) return;
  const styles = getComputedStyle(canvas);
  const color = (name) => styles.getPropertyValue(`--chart-${name}`);
  const { bottom, last, limit, lines, top, x, y } = plan({ max, series }, history, { bottom: height - 16, previous, top: 16, width });

  context.font = `11px ${styles.fontFamily}`;
  context.lineWidth = 1;
  for (const value of [0, limit / 2, limit]) {
    context.strokeStyle = color('grid');
    context.beginPath();
    context.moveTo(0, Math.round(y(value)) + 0.5);
    context.lineTo(width, Math.round(y(value)) + 0.5);
    context.stroke();
  }
  context.lineJoin = 'round';
  context.lineWidth = 2;
  for (const { entry, isPrevious, points } of lines) {
    context.strokeStyle = color(isPrevious ? 'previous' : entry.color);
    context.lineWidth = isPrevious ? 1 : 2;
    context.setLineDash(entry.dashed ? [6, 4] : []);
    context.beginPath();
    for (const [step, value] of points) context.lineTo(x(step), y(value));
    context.stroke();
  }
  context.setLineDash([]);
  context.fillStyle = color('ink');
  context.textBaseline = 'bottom';
  context.fillText(limit.toLocaleString('en'), 0, top - 2);
  context.textBaseline = 'top';
  context.fillText('0', 0, bottom + 4);
  context.textAlign = 'right';
  context.fillText(`Step ${last.toLocaleString('en')}`, width, bottom + 4);
  context.textAlign = 'left';
  if (hovered === null) return;
  context.lineWidth = 1;
  context.strokeStyle = color('ink');
  context.beginPath();
  context.moveTo(x(hovered), top);
  context.lineTo(x(hovered), bottom);
  context.stroke();
}