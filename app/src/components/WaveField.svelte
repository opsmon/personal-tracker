<script>
  import { onMount } from "svelte";

  let field;
  let animate = false;

  // Each strand follows the same closed cycle with a slightly different phase.
  function curve(index, side, t) {
    const phase = t + index * .11;
    const rise = Math.round(68 * Math.sin(phase));
    const fall = Math.round(85 * Math.cos(phase));
    if (side === "left") {
      return `M-60 ${130 + index * 13 + rise}
        C170 ${-140 + index * 24 + fall} 210 ${524 - index * 8 - rise} 510 258`;
    }
    return `M930 220 C1230 ${440 - index * 23 + fall} 1280 ${-140 + index * 12 - rise}
      1500 ${192 + index * 14 - fall}`;
  }

  const strands = ["left", "right"].flatMap(side =>
    Array.from({ length: 16 }, (_, index) => {
      const cycle = Array.from({ length: 25 }, (_, frame) => curve(index, side, frame * Math.PI / 12));
      return { side, index, start: cycle[0], values: cycle.join(";") };
    })
  );

  onMount(() => {
    const preference = matchMedia("(prefers-reduced-motion: no-preference)");
    let visible = false;
    function update() {
      animate = visible && preference.matches && !document.hidden;
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(field);
    preference.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  });
</script>

<svg bind:this={field} class="waves" viewBox="0 0 1440 440" preserveAspectRatio="none" aria-hidden="true">
  <g>
    {#each strands as strand}
      {@const id = `wave-${strand.side}-${strand.index}`}
      <path {id} d={strand.start} pathLength="1">
        {#if animate}
          <animate attributeName="d" values={strand.values} repeatCount="indefinite"
            dur={strand.side === "left" ? "12s" : "15s"} />
        {/if}
      </path>
      {#if animate && (strand.index === 3 || strand.index === 11)}
        <use href="#{id}" class="glint {strand.side}" style:animation-delay={`-${strand.index * .52}s`} />
      {/if}
    {/each}
  </g>
</svg>
