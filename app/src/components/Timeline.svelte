<script>
  import { onMount } from "svelte";
  import ActivityCard from "./ActivityCard.svelte";
  import { monthNames, typeCopy, typeKeys, filterActivities, groupByMonth } from "../lib/catalog.js";

  export let activities;
  export let classic = false;
  export let summary;
  export let total;
  export let monthFilter;
  const filters = ["all", ...typeKeys];
  export let filter;
  export let query;
  let searchInput;

  $: filteredActivities = filterActivities(activities, { filter, query, month: monthFilter });
  $: activitiesByMonth = groupByMonth(filteredActivities);

  function badgeFor(type) {
    return type === "all" ? total : summary[type] || 0;
  }

  function revealResults(node) {
    if (classic) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    let animations = [];

    function stop() {
      cancelAnimationFrame(frame);
      animations.forEach(animation => animation.cancel());
      animations = [];
    }

    function update() {
      stop();
      if (reduce.matches) return;
      frame = requestAnimationFrame(() => {
        // Only animate the first screen of results, never the entire year.
        for (const row of node.querySelectorAll(".activity-card")) {
          const box = row.getBoundingClientRect();
          if (box.top >= innerHeight || animations.length === 7) break;
          if (box.bottom <= 0) continue;
          animations.push(row.animate(
            [{ opacity: .2, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
            { duration: 360, delay: animations.length * 38, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }
          ));
        }
      });
    }

    reduce.addEventListener("change", stop);
    return {
      update,
      destroy() {
        stop();
        reduce.removeEventListener("change", stop);
      }
    };
  }

  onMount(() => {
    function handleKeydown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput?.focus();
      }
    }
    document.addEventListener("keydown", handleKeydown);
    return () => document.removeEventListener("keydown", handleKeydown);
  });
</script>

<section class="timeline-section" id="timeline" aria-labelledby="timeline-title">
  <div class="section-heading">
    <h2 id="timeline-title">Timeline</h2>
    <label class="search">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="6.75"></circle>
        <path d="m16 16 4.25 4.25"></path>
      </svg>
      <span class="sr-only">Search activities</span>
      <input bind:this={searchInput} bind:value={query} type="search" placeholder="Search activities…" autocomplete="off">
    </label>
  </div>

  <div class="filters" role="group" aria-label="Filter activities">
    {#each filters as filterName}
      <button
        class:is-active={filter === filterName}
        class="filter"
        type="button"
        aria-pressed={filter === filterName}
        onclick={() => filter = filterName}
      >
        {filterName === "all" ? "All" : typeCopy[filterName].label}
        <span>{badgeFor(filterName)}</span>
      </button>
    {/each}
  </div>

  {#if monthFilter}
    <button type="button" class="month-reset" onclick={() => monthFilter = null} aria-label="Remove {monthFilter} filter">
      {monthFilter} <span aria-hidden="true">×</span>
    </button>
  {/if}
  <div class="timeline" aria-live="polite" use:revealResults={[filter, monthFilter]}>
    {#each monthNames as month}
      {@const activities = activitiesByMonth[month]}
      {#if activities.length}
        <section class="month-group" id="month-{month.toLowerCase()}">
          <div class="month-label">
            <span>{month}</span>
            <small>{activities.length}</small>
          </div>
          <div class="month-items">
            {#each activities as activity}
              <ActivityCard {activity} />
            {/each}
          </div>
        </section>
      {/if}
    {/each}
  </div>
  {#if filteredActivities.length === 0}
    <p class="empty">{total ? "No matching activities found." : "This year has no entries yet."}</p>
  {/if}
</section>
