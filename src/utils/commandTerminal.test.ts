import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeCommand,
  QUICK_COMMANDS,
  runPortfolioCommand,
} from './commandTerminal';

test('normalizeCommand strips prompt prefixes and normalizes case', () => {
  assert.equal(normalizeCommand('  WHOAMI '), 'whoami');
  assert.equal(normalizeCommand('> projects'), 'projects');
  assert.equal(normalizeCommand('$ /Skills extra'), 'skills');
  assert.equal(normalizeCommand('   '), '');
});

test('all quick commands return non-empty, crisp single-line outputs', () => {
  for (const cmd of QUICK_COMMANDS) {
    const res = runPortfolioCommand(cmd);
    assert.equal(res.command, cmd);
    assert.equal(res.isError, undefined);
    assert.ok(res.output.length > 0, `${cmd} must return output`);
    assert.equal(res.output.includes('\n'), false, `${cmd} output must be single-line`);
  }
});

test('command interpreter includes exact portfolio data and handles aliases/unknowns', () => {
  assert.match(runPortfolioCommand('contact').output, /deshwalharsh24@gmail\.com/);
  assert.match(runPortfolioCommand('contact').output, /\+91 79822 87011/);
  assert.match(runPortfolioCommand('projects').output, /FaultForge/);
  assert.match(runPortfolioCommand('projects').output, /MSIT College Placement Portal/);
  assert.equal(runPortfolioCommand('work').command, 'projects');
  assert.equal(runPortfolioCommand('clear').cleared, true);
  assert.equal(runPortfolioCommand('nonexistent').isError, true);
});
