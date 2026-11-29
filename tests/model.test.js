import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, plants, themes, parsePrompt, recommend, growthAt, previewDescription } from '../src/domain/model.js';

test('room prompt matches low-care moss', () => {
  const result = parsePrompt('Low light, cool room, low maintenance');
  assert.deepEqual(result.preferences, { light: 'low', temperature: 'cool', care: 'fortnightly' });
  assert.equal(result.recognized.length, 3);
  assert.deepEqual(recommend(result.preferences).map(p => p.id), ['moss']);
});

test('unknown, empty and HTML prompts preserve preferences without mutation', () => {
  const current = { light: 'low', temperature: 'cool', care: 'weekly' };
  for (const text of ['', 'a reading corner', '<script>alert(1)</script>']) {
    const result = parsePrompt(text, current);
    assert.deepEqual(result.preferences, current);
    assert.notEqual(result.preferences, current);
    assert.deepEqual(result.recognized, []);
  }
});

test('partial hints preserve unmatched fields and recognize aliases', () => {
  assert.deepEqual(parsePrompt('WARM and BUSY', { ...defaults, light: 'low' }).preferences,
    { light: 'low', temperature: 'warm', care: 'fortnightly' });
  assert.equal(parsePrompt('north-facing').preferences.light, 'low');
  assert.equal(parsePrompt('hands-on').preferences.care, 'weekly');
  assert.equal(parsePrompt('every 2 weeks').preferences.care, 'fortnightly');
});

test('typed selector labels and hyphenated hints apply the same conditions as the menus', () => {
  for (const text of ['Low indirect, Cool, Every 1–2 weeks', 'low indirect light, cool, every 1-2 weeks', 'low-light, cool, low-maintenance']) {
    const result = parsePrompt(text);
    assert.deepEqual(result.preferences, { light: 'low', temperature: 'cool', care: 'fortnightly' });
    assert.deepEqual(recommend(result.preferences).map(plant => plant.id), ['moss']);
  }
});

test('indirect is not direct sunlight; direct sun takes priority', () => {
  assert.equal(parsePrompt('bright indirect light').preferences.light, 'medium');
  assert.equal(parsePrompt('direct sunlight and indirect light').preferences.light, 'direct');
  assert.equal(parsePrompt('sunny').preferences.light, 'direct');
  assert.deepEqual(recommend({ ...defaults, light: 'direct' }), []);
});

test('all condition combinations filter by every criterion and have care notes', () => {
  assert.equal(recommend(defaults).length, 4);
  for (const light of ['low', 'medium', 'direct']) {
    for (const temperature of ['cool', 'warm']) {
      for (const care of ['weekly', 'fortnightly']) {
        const expected = plants.filter(p => p.light.includes(light) && p.temperature.includes(temperature) && p.care.includes(care));
        assert.deepEqual(recommend({ light, temperature, care }), expected);
        for (const plant of expected) assert.ok(plant.note.length > 30);
      }
    }
  }
  assert.deepEqual(recommend({ ...defaults, light: 'unknown' }), []);
});

test('moss increases each week and clamps safely at boundaries', () => {
  assert.equal(growthAt(0).coverage, 18);
  for (let week = 1; week <= 8; week++) {
    assert.ok(growthAt(week).coverage > growthAt(week - 1).coverage);
    assert.ok(growthAt(week).scale > growthAt(week - 1).scale);
  }
  assert.equal(growthAt(8).coverage, 82);
  assert.deepEqual(growthAt(99), growthAt(8));
  for (const value of [-1, NaN, Infinity, '3', undefined]) assert.deepEqual(growthAt(value), growthAt(0));
  assert.equal(growthAt(2.9).week, 2);
});

test('all 72 preview combinations have distinct accessible descriptions', () => {
  const descriptions = new Set();
  for (const theme of Object.keys(themes)) {
    for (const vessel of ['dome', 'round']) {
      for (const planting of ['veins', 'fern', 'round', 'moss']) {
        for (const accent of ['stone', 'sand', 'bark']) {
          const state = { theme, vessel, planting, accent, week: 0 };
          const description = previewDescription(state);
          assert.ok(!description.includes('undefined'));
          assert.match(description, /18% illustrative moss coverage at week 0/);
          assert.notEqual(description, previewDescription({ ...state, week: 8 }));
          descriptions.add(description);
        }
      }
    }
  }
  assert.equal(descriptions.size, 72);
});
