(() => {
  "use strict";
  document.documentElement.classList.add("js");
  const menu = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  menu?.addEventListener("click", () => {
    const expanded = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(expanded));
    menu.setAttribute(
      "aria-label",
      expanded ? "Close navigation" : "Open navigation",
    );
    menu.textContent = expanded ? "Close −" : "Menu +";
    nav.classList.toggle("is-open", expanded);
  });
  const filters = document.querySelector(".filters");
  if (filters) {
    filters.hidden = false;
    const cards = [...document.querySelectorAll(".project-card")];
    const count = document.querySelector(".project-count");
    filters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      filters
        .querySelectorAll("button")
        .forEach((item) =>
          item.setAttribute("aria-pressed", String(item === button)),
        );
      cards.forEach((card) => {
        card.hidden =
          button.dataset.filter !== "all" &&
          card.dataset.category !== button.dataset.filter;
      });
      const visible = cards.filter((card) => !card.hidden).length;
      count.textContent = `${visible} ${visible === 1 ? "project" : "projects"} shown`;
    });
  }
  const toggle = document.querySelector(".chat-toggle");
  const panel = document.querySelector(".chat-panel");
  const input = document.querySelector("#chat-input");
  const form = document.querySelector(".chat-form");
  const messages = document.querySelector(".chat-messages");
  const send = form?.querySelector("button");
  let busy = false;
  let history = [];
  const closeChat = () => {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  };
  toggle?.addEventListener("click", () => {
    if (!panel.hidden) {
      closeChat();
      return;
    }
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    input.focus();
  });
  document.querySelector(".chat-close")?.addEventListener("click", closeChat);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!panel.hidden) closeChat();
      if (nav.classList.contains("is-open")) {
        menu.click();
        menu.focus();
      }
    }
  });
  const append = (text, role) => {
    const el = document.createElement("p");
    el.className = `message ${role}`;
    el.textContent = text;
    messages.append(el);
    messages.scrollTop = messages.scrollHeight;
    return el;
  };
  const submit = async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || busy) return;
    busy = true;
    send.disabled = true;
    input.value = "";
    append(message, "user");
    const pending = append("Thinking…", "bot");
    try {
      const response = await fetch(
        "https://ollama.batmap.win/api/portfolio-chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, history }),
          signal: AbortSignal.timeout(45000),
        },
      );
      if (!response.ok) throw new Error("Assistant unavailable");
      const data = await response.json();
      if (typeof data.reply !== "string" || !data.reply.trim())
        throw new Error("Empty reply");
      pending.textContent = data.reply;
      history.push(
        { role: "user", content: message },
        { role: "assistant", content: data.reply },
      );
      history = history.slice(-16);
    } catch {
      pending.textContent =
        "The self-hosted assistant is unavailable right now. You can still explore every project, or email William at will_hall1@baylor.edu.";
    } finally {
      busy = false;
      send.disabled = false;
      messages.scrollTop = messages.scrollHeight;
      if (!panel.hidden) input.focus();
    }
  };
  form?.addEventListener("submit", submit);
  input?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) submit(event);
  });
})();
