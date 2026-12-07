"use client";

import { useState } from "react";
import toast from "react-hot-toast";

/** UI only for now: validates the email but does not store it anywhere yet. */
export default function Newsletter() {
  const [email, setEmail] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("Thanks for subscribing!");
    setEmail("");
  };

  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-10 sm:px-6 md:flex-row md:justify-between lg:px-8">
        <div className="text-center md:text-left">
          <h2 className="text-2xl font-semibold sm:text-3xl">
            Join Our Fashion Community
          </h2>
          <p className="mt-1 text-sm text-white/75">
            Get exclusive offers, style tips and more.
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          noValidate
          className="flex w-full max-w-md overflow-hidden rounded-lg bg-white"
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="h-12 min-w-0 flex-1 px-4 text-sm text-foreground outline-none"
          />
          <button
            type="submit"
            className="h-12 shrink-0 bg-gold px-6 text-sm font-semibold text-white transition-colors hover:bg-gold-hover"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}
