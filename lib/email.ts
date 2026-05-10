export async function sendTransactionalEmail(props: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !from) {
    console.log('[MOCK EMAIL]', `From: ${from || 'no-from@example.com'}`);
    console.log('[MOCK EMAIL]', `To: ${props.to}`);
    console.log('[MOCK EMAIL]', `Subject: ${props.subject}`);
    console.log('[MOCK EMAIL]', props.text);
    return;
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from,
      to: props.to,
      subject: props.subject,
      html: props.html,
      text: props.text,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Transactional email failed: ${res.status} ${body}`);
  }
}
