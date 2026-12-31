<script>
  export let name;

  const paths = {
    folder: ["M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z", "M3 10h18"],
    down: ["M12 4v16m-7-7 7 7 7-7"],
    external: ["M5 19 19 5 M6 5h13v13"],
    sun: ["M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0z M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"],
    moon: ["M21 14A9.3 9.3 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z"],
    book: ["M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14"],
    graduation: [
      "m3 9 9-5 9 5-9 5-9-5Z",
      "M7 11.2V16c2.7 2.6 7.3 2.6 10 0v-4.8",
      "M21 9v6"
    ],
    people: [
      "M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
      "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
      "M16 3a4 4 0 0 1 0 8",
      "M22 21v-2a4 4 0 0 0-3-3.87"
    ],
    webinar: [
      "M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
      "m10 8 5 3-5 3V8Z",
      "M12 17v4M8 21h8"
    ],
    chart: [
      "M4 4v16h17",
      "M8 16v-4M13 16V9M18 16V5"
    ]
  };
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.65"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  focusable="false"
>
  {#each paths[name] as path}
    <path d={path} />
  {/each}
</svg>
