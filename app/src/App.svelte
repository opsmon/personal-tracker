<script>
  import { onMount, tick } from "svelte";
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

  function urlYear() {
    const requested = Number(new URLSearchParams(location.search).get("year"));
    return data.years.includes(requested) ? requested : data.year;
  }

  let year = urlYear();
  let switched = false;
  let archiveYear;
  let transition;
  let monthFilter = null;
  let filter = "all";
  let query = "";
  $: activities = data.activities.filter(activity => activity.year === year);
  $: empty = !activities.length && !classic;
  $: summary = summarize(activities);
  $: total = activities.length;
  $: monthTotals = Object.values(groupByMonth(activities)).map((items) => items.length);

  function changeYear(next, url, event) {
    // Preserve normal link behavior for new tabs, downloads and context menus.
    if (event && (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)) return;
    if (next === year) return;
    event?.preventDefault();
    transition?.skipTransition();

    const previous = year;
    const opening = empty;
    archiveYear = opening ? next : previous;
    async function render() {
      if (url) history.pushState(null, "", url);
      switched = true;
      year = next;
      selectCategory("all");
      await tick();
      window.scrollTo({ top: 0, behavior: "instant" });
      if (event?.detail === 0) {
        const target = empty ? `.folder[data-year="${previous}"]` : ".return-year";
        document.querySelector(target)?.focus({ preventScroll: true });
      }
    }

    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return render();
    }
    const root = document.documentElement;
    root.dataset.archive = opening ? "open" : "close";
    const current = document.startViewTransition(render);
    transition = current;
    current.finished.finally(() => {
      if (transition === current) {
        delete root.dataset.archive;
        transition = null;
      }
    });
  }

  onMount(() => {
    if (classic) return;
    const restore = () => changeYear(urlYear());
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  });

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

<Header {empty} {changeYear} homeYear={data.year} />
<main class:switched>
  <Overview {changeYear} {year} years={data.years} {summary} {total} {selectCategory} />
  {#if empty}
    <Archive {archiveYear} {changeYear} years={data.years} activities={data.activities} />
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
