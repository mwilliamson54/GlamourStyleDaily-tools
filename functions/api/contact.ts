interface ContactPayload {
  name?: string;
  email?: string;
  topic?: string;
  message?: string;
}

interface Env {
  CONTACT_WEBHOOK_URL?: string;
}

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const body = (await context.request.json()) as ContactPayload;
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim();
    const topic = String(body.topic ?? 'general').trim();
    const message = String(body.message ?? '').trim();

    if (!name || !email || !email.includes('@') || message.length < 10) {
      return new Response(
        JSON.stringify({ ok: false, message: 'Please provide a valid name, email, and message.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (context.env.CONTACT_WEBHOOK_URL) {
      await fetch(context.env.CONTACT_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          topic,
          message,
          site: 'glamourstyledaily.com',
          submittedAt: new Date().toISOString(),
        }),
      });
    }

    return new Response(
      JSON.stringify({
        ok: true,
        message: 'Thank you! Your message has been received by Glamour Style Daily.',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false, message: 'Invalid request payload.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } },
    );
  }
};
