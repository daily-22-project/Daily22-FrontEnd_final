import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {build} from 'esbuild';

const bundle = await build({entryPoints:['server/legalDocuments.ts'], bundle:true, platform:'node', format:'esm', write:false});
const {createLegalDocumentStore} = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`);
const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'daily22-legal-test-'));
const original = '<div id="iub-legalDoc"><h1>Termini e Condizioni di daily22.it</h1><p>' + 'Official legal text. '.repeat(100) + '</p></div>';
let clock = Date.now();
let calls = [];
let fail = false;
let transientFailures = 0;
let payload = original;
const options = {
  cacheDirectory: directory, now:() => clock,
  fetchDocument:async url => {
    calls.push(url);
    if (fail || transientFailures-- > 0) throw new Error('Temporary upstream outage');
    return new Response(JSON.stringify({success:true, content:payload}), {status:200, headers:{'Content-Type':'application/json'}});
  },
};
let checks = 0;
try {
  const store = createLegalDocumentStore(options);
  const [first, concurrent] = await Promise.all([store.get('it','terms'),store.get('it','terms')]);
  assert.equal(first.content,original); assert.equal(concurrent.content,original);
  assert.equal(calls.length,1); checks++;
  assert.equal(calls[0],'https://www.iubenda.com/api/terms-and-conditions/20074969/no-markup'); checks++;
  await store.get('it','terms'); assert.equal(calls.length,1); checks++;
  const restarted = createLegalDocumentStore(options);
  assert.equal((await restarted.get('it','terms')).content,original); assert.equal(calls.length,1); checks++;
  await store.get('en','cookie');
  assert.equal(calls.at(-1),'https://www.iubenda.com/api/privacy-policy/26236889/cookie-policy/no-markup'); checks++;
  await assert.rejects(store.get('fr','terms')); await assert.rejects(store.get('it','https://other.invalid')); assert.equal(calls.length,2); checks++;
  clock += 60*60*1000 + 1; fail=true;
  assert.equal((await store.get('it','terms')).content,original); checks++;
  await new Promise(setImmediate);
  const attempts = calls.length;
  await store.get('it','terms'); assert.equal(calls.length,attempts); checks++;
  clock += 24*60*60*1000;
  await assert.rejects(store.get('it','terms')); checks++;
  clock += 30001; fail=false; payload='<div>upstream error page</div>';
  await assert.rejects(store.get('it','terms')); checks++;
  clock += 30001; payload=original.replace('Official legal text.', 'Official updated text.');
  assert.equal((await store.get('it','terms')).content,payload); checks++;
  const helperBundle = await build({entryPoints:['src/lib/legalDocuments.ts'],bundle:true,platform:'node',format:'esm',write:false});
  const {localLegalHref} = await import('data:text/javascript;base64,'+Buffer.from(helperBundle.outputFiles[0].text).toString('base64'));
  assert.equal(localLegalHref('//www.iubenda.com/app/private/privacy-policy/3307704/cookie-policy'),'/preferenze-privacy#cookie-policy'); checks++;
  assert.equal(localLegalHref('//www.iubenda.com/app/private/privacy-policy/3329592/cookie-policy'),'/preferenze-privacy#cookie-policy'); checks++;
  const foreign='https://www.iubenda.com/app/private/privacy-policy/999999/cookie-policy';
  assert.equal(localLegalHref(foreign),foreign); checks++;
  transientFailures=2;
  const beforeRetry=calls.length;
  assert.equal((await store.get('en','terms')).content,payload);
  assert.equal(calls.length,beforeRetry+3); checks++;
  clock += 60*60*1000 + 1;
  const cachedText=payload;
  payload=original.replace('Official legal text.','Latest official text.');
  assert.equal((await store.get('it','terms')).content,cachedText); checks++;
  await new Promise(setImmediate);
  assert.equal((await store.get('it','terms')).content,payload); checks++;
  const callsBeforeSeed=calls.length;
  const seeded=createLegalDocumentStore({...options,initialDocuments:{'en-privacy':{content:original,updatedAt:clock}}});
  assert.equal((await seeded.get('en','privacy')).content,original);
  assert.equal(calls.length,callsBeforeSeed); checks++;
  const expiredSeed=createLegalDocumentStore({...options,initialDocuments:{'en-privacy':{content:original,updatedAt:clock-25*60*60*1000}}});
  assert.equal((await expiredSeed.get('en','privacy')).content,payload);
  assert.equal(calls.length,callsBeforeSeed+1); checks++;
  payload=original.replace('iub-legalDoc','iubenda_policy');
  assert.equal((await createLegalDocumentStore(options).get('it','cookie')).content,payload); checks++;
  const persisted=JSON.parse(await fs.readFile(path.join(directory,'it-terms.json'),'utf8'));
  const seededRestart=createLegalDocumentStore({...options,initialDocuments:{'it-terms':{content:original,updatedAt:clock-120000}}});
  assert.equal((await seededRestart.get('it','terms')).content,persisted.content); checks++;
  console.log(checks+' legal-document checks passed.');
} finally {
  // Only files created in this uniquely named temporary test directory are removed.
  assert.equal(path.dirname(directory),path.resolve(os.tmpdir()));
  assert.ok(path.basename(directory).startsWith('daily22-legal-test-'));
  for (const file of await fs.readdir(directory)) await fs.unlink(path.join(directory,file));
  await fs.rmdir(directory);
}
