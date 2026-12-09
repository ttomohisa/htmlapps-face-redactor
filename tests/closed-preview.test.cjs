const test = require('node:test');
const assert = require('node:assert/strict');
const resolve = require('../.github/scripts/closed-preview.cjs');
const repo = {full_name:'owner/app', id:101};
const pr = {number:9, state:'closed', merged:true, merge_commit_sha:'merge', head:{repo,sha:'head'}, base:{repo,ref:'main'}};
const signal = {path:'.github/workflows/preview-closed.yml', event:'pull_request', conclusion:'success', head_repository:repo, head_sha:'head', display_title:'Close preview for PR 9'};
async function check(payload, current=pr){
  const output = {};
  await resolve({
    context:{repo:{owner:'owner',repo:'app'},payload},
    github:{rest:{pulls:{get:async ({pull_number})=>{assert.equal(pull_number,9); return {data:current};}}}},
    core:{setOutput:(key,value)=>{output[key]=value;},notice(){}}
  });
  return output;
}
test('select the closed preview from a close signal or manual retry',async()=>{
  for(const payload of [{workflow_run:signal},{workflow_run:{...signal,head_sha:'merge'}},{inputs:{pr_number:'9'}}]){
    assert.deepEqual(await check(payload),{number:'9',preview_name:'r101-pr-9'});
  }
});
test('skip reopened, stale, wrong-base and foreign PRs and unrelated signals',async()=>{
  for(const current of [{...pr,state:'open'},{...pr,base:{repo,ref:'dev'}},{...pr,head:{repo:null,sha:'head'}}]){
    assert.deepEqual(await check({workflow_run:signal},current),{});
  }
  for(const override of [{head_sha:'old'},{conclusion:'failure'},{path:'other.yml'},{head_repository:{full_name:'else/app'}}]){
    assert.deepEqual(await check({workflow_run:{...signal,...override}}),{});
  }
  await assert.rejects(check({inputs:{pr_number:'-1'}}),/Invalid/);
});
