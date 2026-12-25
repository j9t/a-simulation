// Finds the entries in which something first happened, or peaked
export function pickMilestones(history) {
  const milestones = [];
  const add = (label, entry, key) => {
    if (entry) milestones.push({ label, entry, key });
  };
  const start = history[0].people;
  // Well-being begins at the baseline for everyone, which says nothing about the run
  const lived = history.filter(({ people, step }) => step > 0 && people > 0);
  const pick = (entries, key, isBetter) => entries.reduce((best, entry) => !best || isBetter(entry[key], best[key]) ? entry : best, null);
  const isHigher = (a, b) => a > b;
  const isLower = (a, b) => a < b;
  add('First mutiny', history.find(({ mutinies }) => mutinies > 0));
  add('Population doubled', history.find(({ people }) => people >= start * 2), 'people');
  add('Population halved', history.find(({ people }) => people <= start / 2), 'people');
  add('Everyone had died', history.find(({ people }) => people === 0));
  add('Largest population', pick(history, 'people', isHigher), 'people');
  add('Smallest population', pick(history, 'people', isLower), 'people');
  add('Highest average well-being', pick(lived, 'wellbeing', isHigher), 'wellbeing');
  add('Lowest average well-being', pick(lived, 'wellbeing', isLower), 'wellbeing');
  add('Highest inequality (Gini index)', pick(lived, 'inequality', isHigher), 'inequality');
  add('Fewest resources on the land', pick(history, 'land', isLower), 'land');
  return milestones.sort((a, b) => a.entry.step - b.entry.step);
}