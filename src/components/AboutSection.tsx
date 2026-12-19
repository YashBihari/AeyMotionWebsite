import AeymotionBackground from './AeymotionBackground';

export default function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative scroll-mt-24 pt-[88px] md:pt-[120px] pb-12 md:pb-16 font-sans"
    >
      <AeymotionBackground variant="about" />

      <div className="relative z-10 mx-auto max-w-6xl px-6 md:px-12">
        <div className="grid items-center gap-10 md:grid-cols-12 md:gap-12 lg:gap-16">
          {/* Circular Founder Portrait */}
          <div className="flex justify-center md:col-span-5">
            <div className="relative aspect-square w-full max-w-[300px] overflow-hidden rounded-full border border-neutral-200/80 bg-[#D1D2E7] shadow-sm sm:max-w-[340px] md:max-w-[360px]">
              <img
                src="/assets/aistudio/yash-portrait.png"
                alt="Yash, Founder and Creative Director at AeyMotion"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {/* Editorial Bio Copy */}
          <div className="md:col-span-7">
            <div className="mb-4 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-neutral-400" />
              About
            </div>

            <h2
              id="about-title"
              className="aey-heading text-[1.85rem] leading-[1.12] tracking-[-0.03em] sm:text-[2.25rem] md:text-[2.5rem] lg:text-[2.85rem]"
            >
              <span className="text-neutral-950">I’m Yash.</span>{' '}
              <span className="text-neutral-400">
                I make sure great products don’t get ignored.
              </span>
            </h2>

            <div className="mt-6 max-w-xl space-y-4 text-sm leading-relaxed text-neutral-600 sm:text-[15px] md:text-base">
              <p>
                I’m a self-taught motion and graphic designer with two years of experience turning complex ideas into clear visuals. Too many sharp products launch and disappear simply because nobody understood them in the first few seconds.
              </p>
              <p>
                That’s why I started AeyMotion. You spent months building something real; every frame we craft makes sure people get it immediately.
              </p>
            </div>

            <div className="mt-7">
              <p className="text-sm font-semibold text-neutral-950 sm:text-[15px]">Yash</p>
              <p className="mt-0.5 text-sm text-neutral-500">
                Founder &amp; Creative Director, AeyMotion
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
