<script>
  import WaveField from "./WaveField.svelte";
  import ActivityIcon from "./ActivityIcon.svelte";
  import { typeCopy, typeKeys } from "../lib/catalog.js";
  export let year;
  export let summary;
  export let total;
  export let selectCategory;

  function reel(digit) {
    const end = Number(digit);
    return [0, (end + 7) % 10, (end + 8) % 10, (end + 9) % 10].join("\n");
  }

  function followPointer(event) {
    if (event.pointerType !== "mouse" || !motion.matches) return;
    const hero = event.currentTarget;
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    hero.style.setProperty("--drift", `${x * 28}px ${y * 42}px`);
  }

  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
</script>

<section id="overview" aria-labelledby="page-title">
  <div class="hero" role="presentation" onpointermove={followPointer}
    onpointerleave={event => event.currentTarget.style.removeProperty("--drift")}>
    <WaveField />
    <div class="shell hero-copy">
      <p class="eyebrow">Personal activity tracker <span>·</span> {year}</p>
      <h1 id="page-title"><span>Learning,</span> <span>tracked.</span></h1>
      <p class="lead">A year of books, courses, in‑person events and webinars.</p>
      <a class="primary" href="#timeline">Explore timeline <ActivityIcon name="down" /></a>
    </div>
  </div>

  <div class="shell stats" role="group" aria-label="Yearly activity summary">
    {#each ["all", ...typeKeys] as type, index}
      {@const count = type === "all" ? total : summary[type] || 0}
      {@const label = type === "all" ? "Total activities" : typeCopy[type].statLabel}
      <a class="stat" style:--order={index} href="#timeline" onclick={() => selectCategory(type)} aria-label="View {count} {label.toLowerCase()}">
        <ActivityIcon name={type === "all" ? "chart" : typeCopy[type].icon} />
        <strong aria-hidden="true">
          {#each String(count) as digit, place}<b data-reel={reel(digit)} style:--place={place}>{digit}</b>{/each}
        </strong>
        <span>{label}</span>
      </a>
    {/each}
  </div>
</section>
