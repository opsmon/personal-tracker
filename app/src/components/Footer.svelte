<script>
  export let classic;
</script>

<footer class="shell">
  <p>Reading Log · <a href="https://github.com/opsmon/personal-tracker" target="_blank" rel="noreferrer">GitHub</a></p>
  <a href={classic ? "../" : "./classic/"}>{classic ? "Default view" : "Classic view"}</a>
  <a href="#overview">Back to top ↑</a>
</footer>
