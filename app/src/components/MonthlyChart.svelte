<script>
  import { monthNames, pluralize } from "../lib/catalog.js";
  export let monthTotals;
  export let classic = false;
  export let monthFilter;
  export let onToggleMonth;
  function revealChart(node) {
    if (classic || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.classList.add("entered");
      observer.disconnect();
    }, { threshold: .15 });
    observer.observe(node);
    return { destroy: () => observer.disconnect() };
  }

  const shortMonths = monthNames.map((month) => month.slice(0, 3));
  $: maxMonthTotal = Math.max(...monthTotals, 1);
  $: activeMonthCount = monthTotals.filter((count) => count > 0).length;
  $: activeMonthsLabel = monthFilter
    ? `Showing ${monthFilter}: ${monthTotals[monthNames.indexOf(monthFilter)] || 0} ${pluralize("activity", monthTotals[monthNames.indexOf(monthFilter)] || 0)}`
    : `${activeMonthCount} active ${pluralize("month", activeMonthCount)}`;
</script>

<section id="activity" class="pulse" aria-labelledby="pulse-title">
  <div class="section-heading">
    <div>
      {#if classic}<p class="section-kicker">Year at a glance</p>{/if}
      <h2 id="pulse-title">{classic ? "A steady learning pulse." : "Monthly activity"}</h2>
    </div>
    <div class="period">
      <span>{activeMonthsLabel}</span>
      <slot />
    </div>
  </div>
  <div class="chart" use:revealChart role="group" aria-label="Activities per month">
    {#each monthNames as month, index}
      {@const totalForMonth = monthTotals[index]}
      {@const isActive = monthFilter === month}
      <button
        class:is-active={isActive}
        class="chart-column"
        style:--order={index}
        type="button"
        aria-pressed={isActive}
        aria-label="{isActive ? 'Clear' : 'Show'} {month} filter, {totalForMonth} {pluralize('activity', totalForMonth)}"
        title="{month}: {totalForMonth}"
        onclick={() => onToggleMonth(month)}
      >
        <span class="chart-track">
          <span class="bar" style:height={`${(totalForMonth / maxMonthTotal) * 100}%`}>
            <span class="chart-value">{totalForMonth}</span>
          </span>
        </span>
        <small>{shortMonths[index]}</small>
      </button>
    {/each}
  </div>
</section>
