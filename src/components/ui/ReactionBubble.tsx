// A companion's speech bubble — a white, black-bordered box with a small tail.
// `tail` says where the nub points: "left" toward a portrait on the left (party
// strip / character panel), "down" toward a portrait below (battle screen), or
// "up" toward a portrait above (recruit refusals). For up/down tails,
// `tailLeftPx` places the nub horizontally (so a bubble nudged to stay on-screen
// still points at its portrait). Pops in/out via .reaction-pop; `delayMs` staggers.
export function ReactionBubble({
  text,
  tail = "left",
  delayMs = 0,
  maxWClass,
  tailLeftPx,
}: {
  text: string;
  tail?: "left" | "down" | "up";
  delayMs?: number;
  maxWClass?: string;
  tailLeftPx?: number;
}) {
  const width = maxWClass ?? (tail === "left" ? "max-w-[13rem]" : "max-w-[12rem]");
  const origin = tail === "left" ? "left center" : tail === "up" ? "top center" : "bottom center";
  const popClass = tail === "left" ? "reaction-pop-left" : "reaction-pop-down";
  return (
    <div
      className={`${popClass} ${width} relative w-max rounded border border-black bg-white px-2 py-0.5 text-base font-medium uppercase leading-snug text-black shadow-lg`}
      style={{
        // Casual speech-bubble face. Bundled Comic Neue (Latin) leads so every
        // platform matches; Comic Sans MS next carries Cyrillic on Windows. Never
        // the generic `cursive` (an ornate curly script on Android) — a clean
        // system sans is the last resort for glyphs none of the above cover.
        fontFamily: '"Comic Neue", "Comic Sans MS", "Comic Sans", "Chalkboard SE", system-ui, sans-serif',
        transformOrigin: origin,
        // Two animations run (pop-in, then delayed pop-out). A stagger must push
        // BOTH — in by delayMs, out by delayMs + the shared linger delay — so an
        // inline delay never clobbers the out-timing. Absent stagger, the class's
        // own delays (0 / var(--reaction-out-delay)) stand.
        animationDelay: delayMs
          ? `${delayMs}ms, calc(${delayMs}ms + var(--reaction-out-delay, 1660ms))`
          : undefined,
      }}
    >
      {text}
      {tail === "left" ? (
        <span className="absolute -left-[4px] top-1/2 size-2 -translate-y-1/2 rotate-45 border-b border-l border-black bg-white" />
      ) : tail === "up" ? (
        <span
          className="absolute -top-[4px] size-2 border-l border-t border-black bg-white"
          style={{ left: tailLeftPx != null ? `${tailLeftPx}px` : "50%", transform: "translateX(-50%) rotate(45deg)" }}
        />
      ) : (
        <span
          className="absolute -bottom-[4px] size-2 border-b border-r border-black bg-white"
          style={{ left: tailLeftPx != null ? `${tailLeftPx}px` : "50%", transform: "translateX(-50%) rotate(45deg)" }}
        />
      )}
    </div>
  );
}
