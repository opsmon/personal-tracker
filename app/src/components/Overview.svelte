<script>
  import WaveField from "./WaveField.svelte";
  import ActivityIcon from "./ActivityIcon.svelte";
  import Stats from "./Stats.svelte";
  export let year;
  export let years;
  export let summary;
  export let total;
  export let selectCategory;
</script>

<section id="overview" aria-labelledby="page-title">
  <div class="hero">
    <WaveField />
    <div class="shell hero-copy">
      <p class="eyebrow">Personal activity tracker <span>·</span>
        <select aria-label="Year" value={year} onchange={event => location.search = `?year=${event.currentTarget.value}`}>
          {#each years as available}
            <option value={available}>{available}</option>
          {/each}
        </select>
      </p>
      <h1 id="page-title"><span>Learning,</span> <span>tracked.</span></h1>
      <p class="lead">{total ? "A year" : "A new year"} of books, courses, in‑person events and webinars.</p>
      {#if total}
        <a class="primary" href="#timeline">Explore timeline <ActivityIcon name="down" /></a>
      {/if}
    </div>
  </div>

  {#if total}
    <Stats {summary} {total} {selectCategory} />
  {/if}
</section>
