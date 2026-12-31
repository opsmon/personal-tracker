<script>
  import { onMount } from "svelte";

  let field;
  let light;
  let animate = false;
  const strands = ["left", "right"].flatMap(side =>
    Array.from({ length: 16 }, (_, index) => ({
      side, index, id: `wave-${side}-${index}`,
      x: 720, y: 220, strength: 0
    }))
  );

  function cubic(a, b, c, d, t) {
    const u = 1 - t;
    return u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d;
  }

  // Sample the original flowing curves, bending only the region near the pointer.
  const samples = Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    return { t, left: cubic(-60, 170, 210, 510, t), right: cubic(930, 1230, 1280, 1500, t) };
  });

  function curve(strand, seconds) {
    const { side, index, strength } = strand;
    const left = side === "left";
    const phase = seconds * 2 * Math.PI / (left ? 12 : 15) + index * .11;
    // A broader, slower pull keeps both sides responsive over the title.
    const pull = (strand.y - 220) * strength * .21;
    const rise = 68 * Math.sin(phase);
    const fall = 85 * Math.cos(phase);
    const a = left ? 130 + index * 13 + rise : 220;
    const b = (left ? -140 + index * 24 + fall : 440 - index * 23 + fall) + pull;
    const c = (left ? 524 - index * 8 - rise : -140 + index * 12 - rise) + pull;
    const d = left ? 258 : 192 + index * 14 - fall;
    if (strength < .001 || (left ? strand.x > 880 : strand.x < 560)) {
      return left ? `M-60 ${a}C170 ${b} 210 ${c} 510 ${d}`
                  : `M930 ${a}C1230 ${b} 1280 ${c} 1500 ${d}`;
    }

    // Quadratics joined at midpoints keep the tangent continuous as the field moves.
    let path = "", px, py;
    for (const sample of samples) {
      const x = sample[side];
      let y = cubic(a, b, c, d, sample.t);
      const dy = strand.y - y;
      const distance = ((x - strand.x) / 154) ** 2 + (dy / 205) ** 2;
      y += strength * Math.exp(-distance) * (dy * .74 + (index - 7.5) * 1.6);
      if (sample.t > 0) {
        path += `${px.toFixed(1)} ${py.toFixed(1)} ${((px + x) / 2).toFixed(1)} ${((py + y) / 2).toFixed(1)} `;
      } else {
        path = `M${x} ${y}Q`;
      }
      px = x;
      py = y;
    }
    return path + `${px} ${py} ${px} ${py}`;
  }

  onMount(() => {
    const hero = field.parentElement;
    const preference = matchMedia("(prefers-reduced-motion: no-preference)");
    let visible = false;
    let frame, previous, pointer;
    let elapsed = 0;

    function follow(event) {
      if (!animate || event.pointerType !== "mouse") return;
      const bounds = field.getBoundingClientRect();
      pointer = {
        x: (event.clientX - bounds.left) * 1440 / bounds.width,
        y: (event.clientY - bounds.top) * 440 / bounds.height
      };
      hero.style.setProperty("--drift", `${(pointer.x / 1440 - .5) * 28}px ${(pointer.y / 440 - .5) * 42}px`);
    }

    function release() {
      pointer = null;
      hero.style.removeProperty("--drift");
    }

    function draw(now) {
      const dt = Math.max(0, Math.min(64, now - previous));
      previous = now;
      elapsed += dt / 1000;
      for (const strand of strands) {
        // Slightly different response times give quick gestures a soft trailing edge.
        const ease = 1 - Math.exp(-dt / (65 + strand.index * 7));
        if (pointer) {
          const weight = strand.strength < .001 ? 1 : ease;
          strand.x += (pointer.x - strand.x) * weight;
          strand.y += (pointer.y - strand.y) * weight;
          strand.strength += (1 - strand.strength) * ease;
        } else {
          strand.strength *= Math.exp(-dt / 160);
        }
        strand.path.setAttribute("d", curve(strand, elapsed));
      }
      const center = strands[6];
      light.setAttribute("cx", center.x);
      light.setAttribute("cy", center.y);
      light.setAttribute("r", 1 + 204 * center.strength);
      frame = requestAnimationFrame(draw);
    }

    function update() {
      animate = visible && preference.matches && !document.hidden;
      cancelAnimationFrame(frame);
      if (animate) {
        previous = performance.now();
        frame = requestAnimationFrame(draw);
      } else {
        release();
        light.setAttribute("cx", 720);
        for (const strand of strands) {
          strand.strength = 0;
          strand.path.setAttribute("d", curve(strand, elapsed));
        }
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(field);
    hero.addEventListener("pointermove", follow);
    hero.addEventListener("pointerleave", release);
    window.addEventListener("blur", release);
    preference.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      hero.removeEventListener("pointermove", follow);
      hero.removeEventListener("pointerleave", release);
      window.removeEventListener("blur", release);
      preference.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  });
</script>

<svg bind:this={field} class="waves" viewBox="0 0 1440 440" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <radialGradient id="wave-light" bind:this={light} gradientUnits="userSpaceOnUse" cx="720" cy="220" r="185">
      <stop stop-color="var(--text)" />
      <stop offset="1" stop-color="var(--muted)" />
    </radialGradient>
  </defs>
  <g stroke="url(#wave-light)">
    {#each strands as strand}
      <path bind:this={strand.path} id={strand.id} d={curve(strand, 0)} pathLength="1" />
      {#if animate && (strand.index === 3 || strand.index === 11)}
        <use href="#{strand.id}" class="glint {strand.side}" style:animation-delay={`-${strand.index * .52}s`} />
      {/if}
    {/each}
  </g>
</svg>
