import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  HERO_SKILL_BLOCKS,
  PROFILE,
  PROJECTS,
  RESEARCH,
  STACK_MATRIX,
} from '../data/portfolio';

test('profile contact details match required values exactly', () => {
  assert.equal(PROFILE.name, 'Harsh Deshwal');
  assert.equal(PROFILE.email, 'deshwalharsh24@gmail.com');
  assert.equal(PROFILE.phone, '+91 79822 87011');
  assert.equal(PROFILE.githubUrl, 'https://github.com/Harshuu-04');
});

test('hero has 3 interactive skill blocks with exact 6 faces each', () => {
  assert.equal(HERO_SKILL_BLOCKS.length, 3);
  assert.deepEqual(HERO_SKILL_BLOCKS[0].faces, [
    'Python',
    'FastAPI',
    'PostgreSQL',
    'SQLAlchemy',
    'Prisma',
    'REST APIs',
  ]);
  assert.deepEqual(HERO_SKILL_BLOCKS[1].faces, [
    'Docker',
    'Kubernetes',
    'Jenkins',
    'Linux',
    'AWS CLI',
    'Prometheus',
  ]);
  assert.deepEqual(HERO_SKILL_BLOCKS[2].faces, [
    'TypeScript',
    'Next.js',
    'React',
    'Bash',
    'Grafana',
    'SQL',
  ]);
});

test('projects include FaultForge and MSIT College Placement Portal with exact metrics', () => {
  assert.equal(PROJECTS.length, 2);
  const faultForge = PROJECTS.find((p) => p.id === 'faultforge');
  const portal = PROJECTS.find((p) => p.id === 'msit-placement-portal');
  assert.ok(faultForge);
  assert.ok(portal);

  const ffMetrics = faultForge.metrics.map((m) => m.value);
  assert.ok(ffMetrics.includes('2.379s'));
  assert.ok(ffMetrics.includes('21/21'));
  assert.ok(ffMetrics.includes('48'));
  assert.ok(ffMetrics.includes('12 skips'));
  assert.ok(ffMetrics.includes('SHA-256'));

  const portalMetrics = portal.metrics.map((m) => m.value);
  assert.ok(portalMetrics.includes('9'));
  assert.ok(portalMetrics.includes('12 tests'));
});

test('all 6 skill categories have 6 cube faces and complete resume items', () => {
  assert.equal(EXPERIENCE.length, 3);
  assert.equal(CERTIFICATIONS.length, 2);
  assert.equal(EDUCATION.length, 2);
  assert.equal(STACK_MATRIX.length, 6);
  for (const cat of STACK_MATRIX) {
    assert.equal(cat.faces.length, 6, `${cat.category} must define 6 cube faces`);
    assert.ok(cat.items.length >= 3);
  }
  assert.match(RESEARCH.award, /Lalati Devi Memorial Award/);
});
