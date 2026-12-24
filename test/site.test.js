import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import assert from 'node:assert';

const read = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), 'utf8');

const html = read('index.html');
const js = read('default.js');

describe('Site', () => {
  test('Loads no third-party scripts or styles', () => {
    assert.doesNotMatch(html, /<(script|link)[^>]+(src|href)="https?:/);
  });

  test('Uses only attribute names that validate as HTML', () => {
    for (const [tag] of html.matchAll(/<[a-z][^>]*>/g)) {
      const names = tag.replace(/"[^"]*"/g, '').matchAll(/\s([^\s=/>]+)/g);
      for (const [, name] of names) {
        assert.match(name, /^(?!x-)[a-z][a-z0-9-]*$/, `Invalid attribute “${name}” in ${tag}`);
      }
    }
  });

  test('Avoids Alpine shorthands, which ignore a custom prefix', () => {
    assert.match(js, /Alpine\.prefix\('data-x-'\)/);
    assert.doesNotMatch(js, /^\s*'[:@]/m);
  });

  test('Defines every binding and action that the page uses', () => {
    for (const [, name] of html.matchAll(/data-x-bind="(\w+)/g)) assert.match(js, new RegExp(`^  ${name}(:|\\()`, 'm'), name);
    for (const [, name] of html.matchAll(/on\('click', '(\w+)'\)/g)) assert.match(js, new RegExp(`^  (async )?${name}\\(\\)`, 'm'), name);
  });

  test('Keeps values that change with every step out of live regions', () => {
    for (const [element] of html.matchAll(/<[^>]+role="status"[^>]*>/g)) assert.match(element, /data-x-text="(announcement|notice)"/);
  });

  test('Changes the map too rarely for more than three flashes per second', () => {
    const [, milliseconds] = js.match(/MILLISECONDS_PER_MAP = (\d+)/);
    // A flash takes two changes, and one more change can fall into the same second
    assert.ok((1000 / milliseconds + 1) / 2 <= 3);
  });

  test('Simulates without functions whose results vary by browser', () => {
    assert.doesNotMatch(read('lib/simulation.js').replace(/\/\/.*/g, ''), /Math\.(cbrt|cos|exp|hypot|log|pow|random|sin|tan)|\*\*/);
  });
});