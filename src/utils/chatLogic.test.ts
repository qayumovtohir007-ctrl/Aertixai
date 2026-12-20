import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQuizScore,
  createConversation,
  deleteConversationById,
  deriveConversationTitle,
  filterAdminUsers,
  filterConversations,
  parseMarkdownBlocks,
  renameConversationById,
  validateEmail,
  validatePassword,
} from './chatLogic';
import type { AdminUserRecord } from '../types';

test('deriveConversationTitle trims and truncates long prompts', () => {
  assert.equal(deriveConversationTitle('   '), 'New Conversation');
  assert.equal(deriveConversationTitle('Explain JWT auth'), 'Explain JWT auth');
  const long = 'Design a multi-tenant PostgreSQL schema for an enterprise SaaS analytics platform';
  assert.equal(deriveConversationTitle(long).endsWith('...'), true);
  assert.equal(deriveConversationTitle(long).length <= 44, true);
});

test('parseMarkdownBlocks separates plain text and fenced code blocks', () => {
  const sample = 'Intro text\n```typescript\nconst x = 1;\n```\nOutro text';
  const blocks = parseMarkdownBlocks(sample);
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].type, 'text');
  assert.equal(blocks[1].type, 'code');
  assert.equal(blocks[1].language, 'typescript');
  assert.equal(blocks[1].content, 'const x = 1;');
  assert.equal(blocks[2].type, 'text');
});

test('conversation CRUD and search filter work predictably', () => {
  const c1 = createConversation('Django REST migration guide', 'chat', {
    id: 'm1',
    role: 'user',
    content: 'How should I configure JWT?',
    createdAt: new Date().toISOString(),
  });
  const c2 = createConversation('Tailwind grid layout', 'code');
  const list = [c1, c2];

  const renamed = renameConversationById(list, c1.id, 'DRF Auth Guide');
  assert.equal(renamed[0].title, 'DRF Auth Guide');

  const searched = filterConversations(renamed, 'jwt');
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, c1.id);

  const afterDelete = deleteConversationById(renamed, c2.id);
  assert.equal(afterDelete.length, 1);
  assert.equal(afterDelete[0].id, c1.id);
});

test('filterAdminUsers combines search, role, and status', () => {
  const users: AdminUserRecord[] = [
    {
      id: '1',
      name: 'Nadia Karim',
      email: 'nadia@example.com',
      role: 'Admin',
      plan: 'Enterprise',
      status: 'Active',
      requests30d: 1400,
      lastActive: '2m ago',
      joinedAt: '2026-01-12',
    },
    {
      id: '2',
      name: 'David Park',
      email: 'david@example.com',
      role: 'Viewer',
      plan: 'Starter',
      status: 'Pending',
      requests30d: 90,
      lastActive: '3d ago',
      joinedAt: '2026-09-01',
    },
  ];
  assert.equal(filterAdminUsers(users, 'nadia', 'All', 'All').length, 1);
  assert.equal(filterAdminUsers(users, '', 'Viewer', 'Pending').length, 1);
  assert.equal(filterAdminUsers(users, '', 'Admin', 'Pending').length, 0);
});

test('validation and quiz scoring return accurate results', () => {
  assert.equal(validateEmail('team@aertix.ai'), true);
  assert.equal(validateEmail('invalid-email'), false);
  assert.equal(validatePassword('123'), 'Password must be at least 6 characters.');
  assert.equal(validatePassword('secret123'), null);

  assert.deepEqual(calculateQuizScore([0, 2, 1], { 0: 0, 1: 1, 2: 1 }), {
    correct: 2,
    total: 3,
    percentage: 67,
  });
});
