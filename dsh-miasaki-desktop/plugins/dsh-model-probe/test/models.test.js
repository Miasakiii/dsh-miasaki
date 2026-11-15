/**
 * `listProbeModels` 覆盖（2026-11-15 新增）。
 *
 * 独立「模型连通性」设置页的清单来源：枚举官方 `llm` 服务的 provider × model。
 * 规矩只有四条，但每条都可能让页面变成一个错误的空态或抛错：
 *   ① 无 `llm` 服务 ⇒ 空数组（降级为空态，不抛）；
 *   ② `listProviders` 抛错 ⇒ 空数组；
 *   ③ 单个 provider 的 `listModels` 抛错 ⇒ 只缺它的行，其余照常；
 *   ④ `image` 只从 `inputModalities` 推导：含 `'image'` → true，显式列表不含 → false，
 *      缺省（未知）→ null（**不猜** false）。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { listProbeModels } from '../lib/index.js';

const fakeCtx = (llm) => ({ get: (name) => (name === 'llm' ? llm : undefined) });

test('无 llm 服务 → 空数组（降级，不抛）', async () => {
  assert.deepEqual(await listProbeModels(fakeCtx(undefined)), []);
});

test('枚举 provider × model 并映射 image 能力', async () => {
  const llm = {
    listProviders: () => [{ id: 'openai', name: 'OpenAI' }],
    listModels: async (provider) => provider === 'openai'
      ? [
        { provider: 'openai', id: 'gpt-vision', name: 'GPT Vision', inputModalities: ['text', 'image'] },
        { provider: 'openai', id: 'gpt-text', name: 'GPT Text', inputModalities: ['text'] },
        { provider: 'openai', id: 'gpt-unknown', name: 'Unknown' },
      ]
      : [],
  };
  const rows = await listProbeModels(fakeCtx(llm));
  assert.equal(rows.length, 3);
  assert.equal(rows[0].provider, 'openai');
  assert.equal(rows[0].providerName, 'OpenAI');
  assert.equal(rows[0].model, 'gpt-vision');
  assert.equal(rows[0].image, true);
  assert.equal(rows[1].image, false);
  assert.equal(rows[2].image, null);
});

test('provider 级失败被隔离，其余 provider 照常返回', async () => {
  const llm = {
    listProviders: () => [{ id: 'bad', name: 'Bad' }, { id: 'good', name: 'Good' }],
    listModels: async (provider) => {
      if (provider === 'bad') throw new Error('adapter down');
      return [{ provider, id: 'm', name: 'M' }];
    },
  };
  const rows = await listProbeModels(fakeCtx(llm));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].provider, 'good');
});

test('listProviders 抛错 → 空数组', async () => {
  const llm = {
    listProviders: () => { throw new Error('boom'); },
    listModels: async () => [],
  };
  assert.deepEqual(await listProbeModels(fakeCtx(llm)), []);
});

test('空 id 的 provider / model 被跳过', async () => {
  const llm = {
    listProviders: () => [{ id: '', name: 'Empty' }, { id: 'p', name: 'P' }],
    listModels: async () => [{ id: '', name: 'Empty model' }, { id: 'ok', name: 'OK' }],
  };
  const rows = await listProbeModels(fakeCtx(llm));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].provider, 'p');
  assert.equal(rows[0].model, 'ok');
});

test('缺 listModels 的 llm 服务 → 空数组（能力探测走 listProviders 的极端情形）', async () => {
  const llm = { listProviders: () => [{ id: 'p', name: 'P' }] };
  assert.deepEqual(await listProbeModels(fakeCtx(llm)), []);
});
