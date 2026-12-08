import type { NextApiRequest, NextApiResponse } from "next";

import {
  contactEmailText,
  contactFromAddress,
  contactToAddress,
  missingContactEnv,
  parseContactSubmission,
} from "@/lib/contact-message";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Method not allowed." });

    return;
  }

  const missing = missingContactEnv();

  if (missing) {
    console.error(`Contact form is not configured. Missing ${missing}.`);
    res.status(503).json({
      error: "Email is not configured.",
      missing,
    });

    return;
  }

  const parsed = parseContactSubmission(req.body);

  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });

    return;
  }

  const to = contactToAddress();
  const from = contactFromAddress();
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `Uncut Packaging <${from}>`,
      to: [to],
      reply_to: parsed.value.email,
      subject: parsed.value.productTitle
        ? `Quote request: ${parsed.value.productTitle}`
        : `Quote request from ${parsed.value.name}`,
      text: contactEmailText(parsed.value),
    }),
  });

  if (!response.ok) {
    const detail = await response.text();

    console.error(
      "Resend rejected the contact email",
      response.status,
      detail.slice(0, 500),
    );
    res.status(502).json({ error: "Could not send the message." });

    return;
  }

  res.status(200).json({ ok: true });
}
