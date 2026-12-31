<script>
  import ActivityIcon from "./ActivityIcon.svelte";
  import { typeCopy, typeKeys } from "../lib/catalog.js";
  export let year;
  export let summary;
  export let total;
  export let selectCategory;
</script>

<section id="overview" aria-labelledby="page-title">
  <div class="hero">
    <svg class="waves" viewBox="0 0 1440 440" preserveAspectRatio="none" aria-hidden="true">
      {#each Array(16) as _, i}
        <path d={`M-60 ${130 + i * 13} C170 ${-140 + i * 24} 210 ${524 - i * 8} 510 258
          M930 220 C1230 ${440 - i * 23} 1280 ${-140 + i * 12} 1500 ${192 + i * 14}`} />
      {/each}
    </svg>
    <div class="shell hero-copy">
      <p class="eyebrow">Personal activity tracker <span>·</span> {year}</p>
      <h1 id="page-title">Learning,<br /> <span>tracked.</span></h1>
      <p class="lead">A year of books, courses, in‑person events and webinars.</p>
      <a class="primary" href="#timeline">Explore timeline <ActivityIcon name="down" /></a>
    </div>
  </div>

  <div class="shell stats" role="group" aria-label="Yearly activity summary">
    {#each ["all", ...typeKeys] as type}
      {@const count = type === "all" ? total : summary[type] || 0}
      {@const label = type === "all" ? "Total activities" : typeCopy[type].statLabel}
      <a class="stat" href="#timeline" onclick={() => selectCategory(type)} aria-label="View {count} {label.toLowerCase()}">
        <ActivityIcon name={type === "all" ? "chart" : typeCopy[type].icon} />
        <strong>{count}</strong>
        <span>{label}</span>
      </a>
    {/each}
  </div>
</section>
