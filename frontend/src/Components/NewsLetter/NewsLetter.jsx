import React, { useState } from "react";

function NewsLetter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubscribed(true);
    setEmail("");
  };

  return (
    <section className="w-full bg-[#FAF9F6] py-12 sm:py-20 px-4 sm:px-6 lg:px-12">
      <div className="max-w-5xl mx-auto rounded-[2.5rem] bg-white border border-[#E7E5E4] shadow-sm px-6 sm:px-12 py-14 sm:py-20 text-center relative overflow-hidden">
        {/* Subtle Warm Accent */}
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-[#C2410C]/10 blur-3xl" />

        <div className="relative z-10 max-w-2xl mx-auto space-y-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C]">
            Join the List
          </p>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#18181B] leading-tight">
            Get Exclusive Offers On Your Email
          </h2>

          <p className="text-sm sm:text-base text-[#52525B] max-w-lg mx-auto leading-relaxed">
            Subscribe to our newsletter for early access to new drops, seasonal edits, and subscriber-only discounts.
          </p>

          {subscribed ? (
            <div className="mt-6 inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold">
              <span>✓</span>
              <span>You’re subscribed! Watch your inbox for exclusive offers.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-[#FAF9F6] border border-[#E7E5E4] focus-within:border-[#18181B] rounded-2xl sm:rounded-full p-2 max-w-xl mx-auto transition-colors"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setError("");
                  setEmail(e.target.value);
                }}
                placeholder="Enter your email address"
                className="flex-1 bg-transparent px-4 py-3 sm:py-0 text-sm text-[#18181B] placeholder:text-[#A1A1AA] outline-none"
              />
              <button
                type="submit"
                className="px-8 py-3.5 rounded-xl sm:rounded-full bg-[#18181B] hover:bg-[#C2410C] text-[#FAF9F6] text-sm font-semibold tracking-wide transition-colors duration-300 cursor-pointer whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          )}

          {error && (
            <p className="text-xs font-medium text-red-600">{error}</p>
          )}

          <p className="text-xs text-[#A1A1AA] pt-2">
            No spam, ever. Unsubscribe anytime with one click.
          </p>
        </div>
      </div>
    </section>
  );
}

export default NewsLetter;
