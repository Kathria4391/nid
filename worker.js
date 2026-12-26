// Cloudflare Worker — Birth Registration Verification API (Read-Only)
// Deploy: wrangler deploy (KV Namespace binding: BRN_DB)

export default {
  async fetch(request, env) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Content-Type': 'application/json; charset=utf-8'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    const brn = (url.searchParams.get('brn') || '').trim();

    if (!/^\d{17}$/.test(brn)) {
      return new Response(JSON.stringify({
        verified: false,
        error: 'INVALID_BRN',
        message: 'সঠিক ১৭ ডিজিটের জন্ম নিবন্ধন নম্বর দিন।'
      }), { status: 400, headers: corsHeaders });
    }

    const recordRaw = await env.BRN_DB.get(brn);
    if (!recordRaw) {
      return new Response(JSON.stringify({
        verified: false,
        brn,
        message: 'ডাটাবেসে এই নম্বরের কোনো তথ্য পাওয়া যায়নি।'
      }), { status: 404, headers: corsHeaders });
    }

    return new Response(JSON.stringify({
      verified: true,
      mode: 'verification_only',
      data: JSON.parse(recordRaw)
    }), { status: 200, headers: corsHeaders });
  }
};
