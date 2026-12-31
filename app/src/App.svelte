<script>
  import data from "./generated/activities.json";
  import MonthlyChart from "./components/MonthlyChart.svelte";
  import Archive from "./components/Archive.svelte";
  import Glossary from "./components/Glossary.svelte";
  import Timeline from "./components/Timeline.svelte";
  import Footer from "./components/Footer.svelte";
  import { groupByMonth, summarize } from "./lib/catalog.js";

  export let Header;
  export let Overview;
  export let classic = false;

  const requested = Number(new URLSearchParams(location.search).get("year"));
  const year = data.years.includes(requested) ? requested : data.year;
  const activities = data.activities.filter(activity => activity.year === year);
  const empty = !activities.length && !classic;
  let monthFilter = null;
  let filter = "all";
  let query = "";
  const summary = summarize(activities);
  const total = activities.length;
  const monthTotals = Object.values(groupByMonth(activities)).map((items) => items.length);

  function selectCategory(category) {
    filter = category;
    query = "";
    monthFilter = null;
  }

  function toggleMonth(month) {
    monthFilter = monthFilter === month ? null : month;
    document.querySelector("#timeline")?.scrollIntoView();
  }
</script>

<Header {empty} />
<main>
  <Overview {year} years={data.years} {summary} {total} {selectCategory} />
  {#if empty}
    <Archive years={data.years} activities={data.activities} />
  {:else}
    <div class="shell">
      <MonthlyChart {classic} {monthTotals} {monthFilter} onToggleMonth={toggleMonth}>
        {#if classic && data.years.length > 1}
          <select aria-label="Year" value={year} onchange={event => location.search = `?year=${event.currentTarget.value}`}>
            {#each data.years as availableYear}
              <option value={availableYear}>{availableYear}</option>
            {/each}
          </select>
        {:else}
          <span>{year}</span>
        {/if}
      </MonthlyChart>
      <Glossary />
      <Timeline {classic} {activities} {summary} {total} bind:filter bind:query bind:monthFilter />
    </div>
  {/if}
</main>
<Footer {classic} {year} />
