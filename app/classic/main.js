import "./styles/main.css";
import { mount } from "svelte";
import App from "../src/App.svelte";
import Header from "./Header.svelte";
import Overview from "./Overview.svelte";

mount(App, {
  target: document.getElementById("app"),
  props: { Header, Overview, classic: true }
});
