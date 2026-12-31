<script>
  import { onMount, tick } from "svelte";
  import ActivityIcon from "./ActivityIcon.svelte";

  export let empty = false;
  export let homeYear;
  export let changeYear;
  $: sections = empty ? ["Overview", "Archive"] : ["Overview", "Activity", "Timeline"];
  let current = "overview";
  let light = document.documentElement.dataset.theme === "light";

  function applyTheme() {
    light = !light;
    const theme = light ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("opsmon-log-theme", theme); } catch { /* Storage is optional. */ }
  }

  function toggleTheme(event) {
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyTheme();
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const root = document.documentElement;
    root.style.setProperty("--origin", `${x}px ${y}px`);
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--radius", `${Math.ceil(radius)}px`);
    document.startViewTransition(() => {
      applyTheme();
      return tick();
    });
  }

  onMount(() => {
    function update() {
      const anchors = sections.map(name => document.getElementById(name.toLowerCase()));
      current = anchors.filter(section => section.getBoundingClientRect().top <= 125).at(-1)?.id || "overview";
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  });
</script>

<header class="topbar">
  <div class="shell header-inner">
    <a class="brand" href="./" onclick={event => changeYear(homeYear, event.currentTarget.href, event)} aria-label="Reading Log home">
      <span class="brand-mark"><ActivityIcon name="book" /></span>Reading Log
    </a>
    <nav aria-label="Primary navigation">
      {#each sections as name}
        <a href="#{name.toLowerCase()}" aria-current={current === name.toLowerCase() ? "location" : undefined}>{name}</a>
      {/each}
    </nav>
    <div class="tools">
      <a class="github-link" href="https://github.com/opsmon/personal-tracker" target="_blank" rel="noreferrer">
        GitHub <ActivityIcon name="external" />
      </a>
      <button class="theme" type="button" aria-label="Use {light ? 'dark' : 'light'} theme" onclick={toggleTheme}>
        <ActivityIcon name={light ? "moon" : "sun"} />
      </button>
    </div>
  </div>
</header>
