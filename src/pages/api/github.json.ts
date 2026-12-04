import type { APIRoute } from 'astro';
import { getGitHubRateLimitInfo, getOrgMembers, getOrgOverview, getOrgRepos } from '../../lib/github';

export const GET: APIRoute = async ({ url }) => {
  const bypassCache = url.searchParams.get('fresh') === '1';

  const [org, reposData, membersData] = await Promise.all([
    getOrgOverview({ bypassCache }),
    getOrgRepos({ bypassCache }),
    getOrgMembers({ bypassCache }),
  ]);

  return new Response(
    JSON.stringify({
      org,
      repos: reposData.repos,
      ecosystemRepos: reposData.ecosystemRepos,
      members: membersData.members,
      source: reposData.source,
      fetchedAt: reposData.fetchedAt,
      rateLimit: getGitHubRateLimitInfo(),
      error: reposData.error,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': bypassCache ? 'no-store' : 'public, max-age=60, s-maxage=300, stale-while-revalidate=600',
      },
    },
  );
};
