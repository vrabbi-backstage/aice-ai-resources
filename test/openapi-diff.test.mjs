import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diffOpenApi } from '../harness/hooks/lib/openapi-diff.mjs';

const base = {
  paths: {
    '/items/{sku}': {
      get: {
        responses: { 200: { content: { 'application/json': { schema: { $ref: '#/components/schemas/Item' } } } } },
      },
    },
    '/reservations': {
      post: {
        requestBody: { content: { 'application/json': { schema: { type: 'object', required: ['sku'], properties: { sku: { type: 'string' }, note: { type: 'string' } } } } } },
        responses: { 201: { content: { 'application/json': { schema: { type: 'object', properties: { id: { type: 'string' } } } } } } },
      },
    },
  },
  components: { schemas: { Item: { type: 'object', properties: { sku: { type: 'string' }, available: { type: 'integer' } } } } },
};
const clone = o => JSON.parse(JSON.stringify(o));

test('removed response field is breaking', () => {
  const next = clone(base);
  delete next.components.schemas.Item.properties.available;
  next.components.schemas.Item.properties.availableQuantity = { type: 'integer' };
  const changes = diffOpenApi(base, next);
  assert.ok(changes.some(c => c.breaking && c.change === 'response-field-removed' && c.detail === 'available'));
  assert.ok(changes.some(c => !c.breaking && c.change === 'response-field-added'));
});

test('removed operation is breaking, added operation is not', () => {
  const next = clone(base);
  delete next.paths['/reservations'];
  next.paths['/health'] = { get: { responses: { 200: {} } } };
  const changes = diffOpenApi(base, next);
  assert.ok(changes.some(c => c.breaking && c.change === 'operation-removed'));
  assert.ok(changes.some(c => !c.breaking && c.change === 'operation-added'));
});

test('newly required request field is breaking', () => {
  const next = clone(base);
  next.paths['/reservations'].post.requestBody.content['application/json'].schema.required.push('note');
  assert.ok(diffOpenApi(base, next).some(c => c.breaking && c.change === 'request-field-now-required'));
});

test('type change is breaking', () => {
  const next = clone(base);
  next.components.schemas.Item.properties.available.type = 'string';
  assert.ok(diffOpenApi(base, next).some(c => c.breaking && c.change === 'response-field-type-changed'));
});
