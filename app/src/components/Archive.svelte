<script>
  import ActivityIcon from "./ActivityIcon.svelte";
  import Stats from "./Stats.svelte";
  import { summarize } from "../lib/catalog.js";
  export let changeYear;
  export let archiveYear;
  export let years;
  export let activities;
</script>

<section class="shell archive" id="archive" aria-label="Archive">
  {#each years as year}
    {@const entries = activities.filter(item => item.year === year)}
    {#if entries.length}
      <a class="folder" class:transitioning={year === archiveYear} data-year={year} href="?year={year}"
        onclick={event => changeYear(year, event.currentTarget.href, event)}
        aria-label="Open {year} archive" aria-describedby="summary-{year}">
        <div class="folder-tab"><ActivityIcon name="folder" /> {year}</div>
        <div class="folder-body">
          <div class="folder-caption"><h2>Year in review</h2><span>Open archive <ActivityIcon name="external" /></span></div>
          <div id="summary-{year}"><Stats summary={summarize(entries)} total={entries.length} /></div>
        </div>
      </a>
    {/if}
  {/each}
</section>
