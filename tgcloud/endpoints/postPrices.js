import { api, EndpointError } from 'sdk';
import { CHANNEL_ID, fetchPrices, buildMessage } from '../lib/prices.js';

// Triggered by `npx tgcloud run endpoints/postPrices` on a schedule.
// Refuse calls coming from a Mini App user, so nobody can spam the channel.
export default async function (input, ctx) {
  if (ctx?.initData?.user) throw new EndpointError('Forbidden');

  const text = buildMessage(await fetchPrices());
  if (input?.dryRun) return text;

  await api.sendMessage({ chat_id: CHANNEL_ID, text, parse_mode: 'HTML' });
  return text;
}
