import { runScheduler } from '@/actions/scheduler';

// Called by Vercel Cron or external cron every minute.
// Vercel sends: Authorization: Bearer <CRON_SECRET>
// Manual/dev calls can use: x-cron-secret: <CRON_SECRET>
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const authHeader = request.headers.get('authorization');
    const customHeader = request.headers.get('x-cron-secret');
    const isAuthorized =
      authHeader === `Bearer ${secret}` || customHeader === secret;
    if (!isAuthorized) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const result = await runScheduler();
    return Response.json(result);
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : 'Error' },
      { status: 500 }
    );
  }
}
