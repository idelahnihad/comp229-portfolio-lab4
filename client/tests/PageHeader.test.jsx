import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import PageHeader from '../src/components/PageHeader.jsx';

const props = {
  eyebrow: 'Portfolio',
  title: 'Projects',
  description: 'Selected work',
  count: 1,
};

test('PageHeader renders the page heading and a singular record count', () => {
  const html = renderToStaticMarkup(<PageHeader {...props} isAdmin />);
  assert.match(html, /<h1[^>]*>Projects<\/h1>/);
  assert.match(html, />1 record</);
  assert.match(html, /<button[^>]*>.*Add record.*<\/button>/);
});

test('PageHeader shows a plural count and hides editing from viewers', () => {
  const html = renderToStaticMarkup(<PageHeader {...props} count={0} isAdmin={false} />);
  assert.match(html, />0 records</);
  assert.doesNotMatch(html, /Add record/);
});
