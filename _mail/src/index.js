// Пошта info@: лист приходить у Gmail, а "Відповісти" з Gmail іде адресату від info@.
import PostalMime from 'postal-mime';

const YEAR = 365 * 24 * 3600;
const NAME = 'Розмитнення.calc';
const WARN = '[Можлива підробка] ';
const low = s => String(s || '').trim().toLowerCase();
const reSubj = s => (/^(re|відп|ha)\s*:/i.test(s) ? s : 'Re: ' + s);

function b64(content) {
  const u = typeof content === 'string' ? new TextEncoder().encode(content) : new Uint8Array(content);
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}

function token() {
  return [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
}

const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const escHtml = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Адресат не має бачити ні особисту пошту, ні технічну адресу з цитати.
function scrub(s, env, addr) {
  return s && s.replace(new RegExp(escRe(addr) + '|' + escRe(env.OWNER), 'gi'), env.INFO);
}

// Cloudflare дописує результат перевірки першим полем, решту таких полів міг вписати відправник.
function dmarc(mail) {
  const h = (mail.headers || []).find(x => x.key === 'authentication-results');
  if (!h || !/^mx\.cloudflare\.net\s*;/i.test(h.value.trim())) return 'none';
  const m = h.value.match(/\bdmarc=(\w+)/i);
  return m ? m[1].toLowerCase() : 'none';
}

async function inbound(message, env, raw) {
  const mail = await PostalMime.parse(raw);
  const replyTo = (mail.replyTo && mail.replyTo[0]) || mail.from || {};
  const to = low(replyTo.address || message.from);
  const from = low((mail.from && mail.from.address) || message.from);
  const name = (mail.from && mail.from.name) || from;
  const subject = mail.subject || '(без теми)', check = dmarc(mail);
  const t = token();
  await env.THREADS.put(t, JSON.stringify({ to, subject, id: mail.messageId || '', refs: mail.references || '' }), { expirationTtl: YEAR });

  const head = `Від: ${name} <${from}>` + (to !== from ? `\nВідповідь піде на: ${to}` : '') +
    (check === 'pass' ? '' : check === 'fail' ? '\nУвага: адреса відправника може бути підробленою (DMARC fail).' : '\nВідправника не підтверджено: перевірка DMARC не пройдена або її немає.');
  await env.EMAIL.send({
    to: env.OWNER,
    from: { email: env.INFO, name: `${name} через сайт`.replace(/["<>\r\n]/g, '') },
    replyTo: `r-${t}@${env.INFO.split('@')[1]}`,
    // У темі попередження не сховати стилями самого листа.
    subject: (check === 'fail' ? WARN : '') + subject,
    text: `${head}\n\n${mail.text || (mail.html ? 'Лист у форматі HTML.' : '')}`,
    ...(mail.html ? { html: `<p style="color:#666">${escHtml(head).replace(/\n/g, '<br>')}</p>${mail.html}` } : {}),
    attachments: (mail.attachments || []).map((a, i) => ({
      content: b64(a.content), filename: a.filename || `file-${i + 1}`, type: a.mimeType || 'application/octet-stream',
      disposition: a.disposition === 'inline' && a.contentId ? 'inline' : 'attachment',
      ...(a.contentId ? { contentId: a.contentId.replace(/[<>]/g, '') } : {})
    }))
  });
}

async function outbound(message, env, raw, t) {
  const mail = await PostalMime.parse(raw);
  // Відповідати від info@ може лише власник: конверт, поле From і DMARC від Cloudflare, плюс випадковий ключ в адресі.
  if (low(message.from) !== low(env.OWNER) || low(mail.from && mail.from.address) !== low(env.OWNER) || dmarc(mail) !== 'pass') {
    message.setReject('Unknown address');
    return;
  }
  const th = JSON.parse((await env.THREADS.get(t)) || 'null');
  if (!th) {
    message.setReject('Посилання для відповіді застаріло (понад рік). Напишіть адресату напряму.');
    return;
  }
  const addr = message.to, text = scrub(mail.text, env, addr), html = scrub(mail.html, env, addr);
  const headers = {};
  if (th.id) {
    headers['In-Reply-To'] = th.id;
    headers.References = `${th.refs} ${th.id}`.trim();
  }
  const attachment = (mail.attachments || []).map((a, i) => ({ name: a.filename || `file-${i + 1}`, content: b64(a.content) }));
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { email: env.INFO, name: NAME }, to: [{ email: th.to }], replyTo: { email: env.INFO, name: NAME },
      subject: (mail.subject || '').replace(WARN, '') || reSubj(th.subject),
      ...(html ? { htmlContent: html } : {}), ...(text || !html ? { textContent: text || ' ' } : {}),
      ...(attachment.length ? { attachment } : {}), ...(th.id ? { headers } : {})
    })
  });
  // Відмова повернеться в Gmail листом про недоставку, тож відповідь не зникне непомітно.
  if (!res.ok) {
    console.error('brevo', res.status, await res.text());
    message.setReject(`Відповідь не надіслано, Brevo повернув ${res.status}`);
  }
}

export default {
  // Brevo вимикає API-ключ після 90 днів без запитів, тому раз на тиждень читаємо статистику.
  async scheduled(event, env) {
    const r = await fetch('https://api.brevo.com/v3/smtp/statistics/aggregatedReport?days=1', { headers: { 'api-key': env.BREVO_KEY, accept: 'application/json' } });
    if (!r.ok) console.error('brevo ping', r.status, await r.text());
  },

  async email(message, env) {
    const [local] = low(message.to).split('@');
    const m = local.match(/^r-([0-9a-f]{32})$/);
    if (m) {
      try {
        await outbound(message, env, await new Response(message.raw).arrayBuffer(), m[1]);
      } catch (e) {
        console.error(e);
        message.setReject('Відповідь не надіслано через помилку сервера');
      }
      return;
    }
    if (low(message.to) !== low(env.INFO)) {
      message.setReject('No such address');
      return;
    }
    try {
      await inbound(message, env, await new Response(message.raw).arrayBuffer());
    } catch (e) {
      // Краще звичайна пересилка без зручної відповіді, ніж втрачений лист.
      console.error('fallback', e);
      await message.forward(env.OWNER);
    }
  }
};
