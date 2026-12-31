<script>
  import data from "./generated/activities.json";
  import Header from "./components/Header.svelte";
  import Overview from "./components/Overview.svelte";
  import MonthlyChart from "./components/MonthlyChart.svelte";
  import Glossary from "./components/Glossary.svelte";
  import Timeline from "./components/Timeline.svelte";
  import Footer from "./components/Footer.svelte";
  import { groupByMonth, summarize } from "./lib/catalog.js";

  let year = data.year;
  let monthFilter = null;
  let filter = "all";
  let query = "";
  $: activities = data.activities.filter((activity) => activity.year === Number(year));
  $: summary = summarize(activities);
  $: total = activities.length;
  $: monthTotals = Object.values(groupByMonth(activities)).map((items) => items.length);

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

<Header />
<main>
  <Overview {year} {summary} {total} {selectCategory} />
  <div class="shell">
    <MonthlyChart {monthTotals} {monthFilter} onToggleMonth={toggleMonth}>
      {#if data.years.length > 1}
        <select aria-label="Year" bind:value={year} onchange={() => monthFilter = null}>
          {#each data.years as availableYear}
            <option value={availableYear}>{availableYear}</option>
          {/each}
        </select>
      {:else}
        <span>{year}</span>
      {/if}
    </MonthlyChart>
    <Glossary />
    <Timeline {activities} {summary} {total} bind:filter bind:query bind:monthFilter />
  </div>
</main>
<Footer />
