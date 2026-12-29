"use client";
import { useRef, useState } from "react";
import { studio } from "@/content/studio";

const KEYS = [process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID, process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID, process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY];

export default function ContactForm() {
  const form = useRef(null);
  const [state, setState] = useState("ready");
  const send = async (e) => {
    e.preventDefault();
    if (state === "sending") return;
    if (KEYS.some((k) => !k)) return setState("off");
    setState("sending");
    try {
      const mail = (await import("@emailjs/browser")).default;
      await mail.sendForm(KEYS[0], KEYS[1], form.current, KEYS[2]);
      form.current.reset();
      setState("sent");
    } catch {
      setState("failed");
    }
  };
  const words = {
    sent: "Sent. We'll write back soon.",
    failed: "That didn't go through. Try again, or ask us on Discord.",
    off: "The mail form isn't connected here yet. You can reach us on Discord.",
  };
  return (
    <form ref={form} onSubmit={send} className="contact-form">
      <label htmlFor="from_email">Your email</label>
      <input id="from_email" name="from_email" type="email" autoComplete="email" required />
      <label htmlFor="message">Your message</label>
      <textarea id="message" name="message" rows={6} required />
      <button className="button big" disabled={state === "sending"}>{state === "sending" ? "Sending" : "Send message"}</button>
      <p role="status">{words[state]}{(state === "failed" || state === "off") && <> <a href={studio.discord} target="_blank" rel="noopener noreferrer">Open Discord</a></>}</p>
    </form>
  );
}
