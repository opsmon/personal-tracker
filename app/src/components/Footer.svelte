<script>
  export let classic;
  export let year;
</script>

<footer class="shell">
  <p>Reading Log · <a href="https://github.com/opsmon/personal-tracker" target="_blank" rel="noreferrer">GitHub</a></p>
  <a href="{classic ? "../" : "./classic/"}?year={year}">{classic ? "Default view" : "Classic view"}</a>
  <a href="#overview">Back to top ↑</a>
</footer>
