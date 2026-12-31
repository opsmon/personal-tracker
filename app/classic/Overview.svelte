<script>
  import ActivityIcon from "../src/components/ActivityIcon.svelte";
  import { typeCopy, typeKeys } from "../src/lib/catalog.js";
  export let year;
  export let summary;
  export let total;
  export let selectCategory;
</script>

<section class="hero" id="overview" aria-labelledby="page-title">
  <div class="hero-glow" aria-hidden="true"></div>
  <p class="eyebrow">Personal activity tracker · <span>{year}</span></p>
  <h1 id="page-title">Learning,<br><span>tracked.</span></h1>
  <p class="lead">
    Books that shaped my thinking, courses that sharpened my skills,
    offline events and webinars that kept me connected.
  </p>

  <div class="stats" aria-label="Yearly activity summary">
    {#each typeKeys as type}
      <a class="stat" href="#timeline" onclick={() => selectCategory(type)}>
        <span class="stat-icon {type}-icon" aria-hidden="true">
          <ActivityIcon name={typeCopy[type].icon} />
        </span>
        <div><strong>{summary[type] || 0}</strong><span>{typeCopy[type].statLabel}</span></div>
      </a>
    {/each}
    <a class="stat total-stat" href="#timeline" onclick={() => selectCategory("all")}>
      <span class="stat-icon total-icon" aria-hidden="true"><ActivityIcon name="chart" /></span>
      <div><strong>{total}</strong><span>Total activities</span></div>
    </a>
  </div>
</section>
