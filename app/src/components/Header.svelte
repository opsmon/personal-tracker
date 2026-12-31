<script>
  import { onMount } from "svelte";
  import BrandMark from "./BrandMark.svelte";
  import ActivityIcon from "./ActivityIcon.svelte";

  const sections = ["Overview", "Activity", "Timeline"];
  let current = "overview";
  let light = document.documentElement.dataset.theme === "light";

  function toggleTheme() {
    light = !light;
    const theme = light ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("opsmon-log-theme", theme); } catch { /* Storage is optional. */ }
  }

  onMount(() => {
    const anchors = sections.map(name => document.getElementById(name.toLowerCase()));
    function update() {
      current = anchors.filter(section => section.getBoundingClientRect().top <= 125).at(-1)?.id || "overview";
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  });
</script>

<header class="topbar">
  <div class="shell header-inner">
    <a class="brand" href="#overview" aria-label="opsmon, Reading Log home">
      <BrandMark />opsmon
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
