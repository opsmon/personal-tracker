<script>
  import ActivityIcon from "./ActivityIcon.svelte";
  import avatar from "../assets/avatar.jpg";
  import { typeCopy, typeKeys } from "../lib/catalog.js";
  export let year;
  export let summary;
  export let total;
  export let selectCategory;
</script>

<section id="overview" aria-labelledby="page-title">
  <div class="hero">
    <div class="shell hero-inner">
      <div class="hero-copy">
        <p class="eyebrow">Sergey Frolov <span>·</span> MLOps Engineer</p>
        <h1 id="page-title">Learning,<br /> tracked.</h1>
        <p class="lead">My {year} log of books, courses, in-person events and webinars.</p>
        <a class="primary" href="#timeline">Explore timeline <ActivityIcon name="down" /></a>
      </div>
      <div class="portrait">
        <img src={avatar} width="460" height="460" fetchpriority="high" alt="" />
      </div>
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
