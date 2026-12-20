import test from 'node:test';
import assert from 'node:assert/strict';
import { validContact, validProject } from './validation.js';

test('contact validation accepts valid data and rejects invalid addresses or oversized messages', () => {
  const contact = {
    fullName: 'Alex Example',
    email: 'alex@example.com',
    subject: 'Portfolio enquiry',
    message: 'I would like to discuss a project opportunity.'
  };
  assert.equal(validContact(contact), true);
  assert.equal(validContact({ ...contact, email: 'invalid' }), false);
  assert.equal(validContact({ ...contact, subject: 'hello\nBcc: other@example.com' }), false);
  assert.equal(validContact({ ...contact, message: 'short' }), false);
  assert.equal(validContact({ ...contact, message: 'x'.repeat(2001) }), false);
});

test('project validation rejects oversized fields and malformed technology lists', () => {
  const project = { title: 'Project', status: 'In progress', summary: 'A project summary' };
  assert.equal(validProject(project), true);
  assert.equal(validProject({ ...project, title: 'x'.repeat(151) }), false);
  assert.equal(validProject({ ...project, technologies: ['Java', 42] }), false);
  assert.equal(validProject({ ...project, githubUrl: 'javascript:alert(1)' }), false);
  assert.equal(validProject({ ...project, visible: 'yes' }), false);
});
