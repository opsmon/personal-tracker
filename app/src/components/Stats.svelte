<script>
  import ActivityIcon from "./ActivityIcon.svelte";
  import { typeCopy, typeKeys } from "../lib/catalog.js";
  export let summary;
  export let total;
  export let selectCategory = null;

  function reel(digit) {
    const end = Number(digit);
    return [0, (end + 7) % 10, (end + 8) % 10, (end + 9) % 10].join("\n");
  }
</script>

<div class="shell stats" role="group" aria-label="Yearly activity summary">
  {#each ["all", ...typeKeys] as type, index}
    {@const count = type === "all" ? total : summary[type] || 0}
    {@const label = type === "all" ? "Total activities" : typeCopy[type].statLabel}
    {#snippet metric()}
      <ActivityIcon name={type === "all" ? "chart" : typeCopy[type].icon} />
      <strong aria-hidden={selectCategory ? "true" : undefined}>
        {#each String(count) as digit, place}<b data-reel={reel(digit)} style:--place={place}>{digit}</b>{/each}
      </strong>
      <span>{label}</span>
    {/snippet}
    {#if selectCategory}
      <a class="stat" style:--order={index} style:--metric={`stat-${type}`} href="#timeline" onclick={() => selectCategory(type)}
        aria-label="View {count} {label.toLowerCase()}">
        {@render metric()}
      </a>
    {:else}
      <div class="stat" style:--order={index} style:--metric={`stat-${type}`}>{@render metric()}</div>
    {/if}
  {/each}
</div>
