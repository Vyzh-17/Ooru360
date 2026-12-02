import { handleLiveNewsRequest } from '../server/liveNewsHandler.js';

export default async function handler(req, res) {
  try {
    const result = await handleLiveNewsRequest(req.query || {});
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Live news fetch failed.' });
  }
}
