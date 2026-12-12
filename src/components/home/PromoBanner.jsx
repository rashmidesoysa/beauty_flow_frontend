import { useState } from "react";
import toast from "react-hot-toast";

export default function PromoBanner() {
  const [email, setEmail] = useState("");

  const subscribe = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Please enter a valid email address");
    toast.success("You're on the list. Welcome to Beauty Flow!");
    setEmail("");
  };

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-ink text-white grid lg:grid-cols-2">
          <div className="relative z-10 p-10 md:p-16">
            <p className="text-[11px] uppercase tracking-[0.28em] text-pink-300 mb-4">The Beauty Flow letter</p>
            <h2 className="text-4xl md:text-5xl font-semibold leading-tight">
              Glow notes, <span className="italic text-pink-300">first.</span>
            </h2>
            <p className="text-white/70 mt-4 max-w-md font-light">
              New arrivals, restocks and gentle skincare advice. One thoughtful email a month, never spam.
            </p>
            <form onSubmit={subscribe} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                aria-label="Newsletter email"
                className="flex-1 px-5 py-3.5 rounded-full bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
              <button className="bg-pink-300 text-ink px-7 py-3.5 rounded-full text-sm uppercase tracking-[0.18em] font-medium hover:bg-white transition">Subscribe</button>
            </form>
          </div>
          <div className="relative min-h-64">
            <img
              src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80"
              alt="Makeup essentials"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/30 to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}
