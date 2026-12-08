# Anaira AI Growth Worker Setup

## Vercel Hobby deployment
The `vercel.json` configuration schedules `/api/growth/worker` once daily at 03:00 UTC. It uses one Cron Job, within the Vercel Hobby limit of at most two Cron Jobs per project and the Hobby once-per-day cadence restriction. Do not add a more frequent Vercel Cron schedule to this project.

## More frequent worker runs through GitHub Actions
The workflow `.github/workflows/anaira-growth-worker.yml` invokes the worker every five minutes and supports manual dispatch. This schedule runs through GitHub Actions, not Vercel Cron. Configure these repository secrets:

- `ANAIRA_APP_URL`: the deployed application origin, e.g. `https://example.com`.
- `ANAIRA_GROWTH_CRON_SECRET`: the same secret configured as `CRON_SECRET` in the Vercel deployment environment.

The worker endpoint must remain protected by `CRON_SECRET`. Never commit secret values. GitHub Actions schedule availability and usage are subject to the repository's GitHub plan and GitHub's scheduled-workflow limits.
