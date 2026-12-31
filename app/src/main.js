import "./styles/main.css";
import App from "./App.svelte";
import Header from "./components/Header.svelte";
import Overview from "./components/Overview.svelte";
import { mount } from "svelte";

const app = mount(App, {
  target: document.getElementById("app"),
  props: { Header, Overview }
});

export default app;
