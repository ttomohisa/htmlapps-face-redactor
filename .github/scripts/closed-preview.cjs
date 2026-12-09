// Only closed same-repository PRs targeting main are eligible for deletion.
module.exports = async ({github, context, core}) => {
  const {owner, repo} = context.repo;
  const fullName = owner + '/' + repo;
  const run = context.payload.workflow_run;
  let number = context.payload.inputs?.pr_number;
  if (run) {
    if (run.path !== '.github/workflows/preview-closed.yml' ||
        run.event !== 'pull_request' || run.conclusion !== 'success' ||
        run.head_repository?.full_name !== fullName) return;
    number = /^Close preview for PR ([1-9][0-9]*)$/.exec(run.display_title)?.[1];
  }
  if (!/^[1-9][0-9]*$/.test(number)) throw new Error('Invalid closed PR number');
  const {data: pr} = await github.rest.pulls.get({owner, repo, pull_number: Number(number)});
  if (pr.state !== 'closed' || pr.base.ref !== 'main' ||
      pr.base.repo.full_name !== fullName || pr.head.repo?.full_name !== fullName ||
      (run && run.head_sha !== pr.head.sha && !(pr.merged && run.head_sha === pr.merge_commit_sha))) {
    core.notice('PR is open, stale, or outside this repository. Skipping cleanup.');
    return;
  }
  core.setOutput('number', String(pr.number));
  core.setOutput('preview_name', 'r' + pr.base.repo.id + '-pr-' + pr.number);
};
