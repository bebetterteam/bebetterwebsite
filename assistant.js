/* The server supplies replies and catalog links. This layer owns the conversation UI. */
(() => {
  const root = document.getElementById("bebetter-chat");
  const intro = root.querySelector(".bb-intro");
  const chatBar = root.querySelector(".bb-chat-bar");
  const log = root.querySelector(".bb-thread");
  const examples = root.querySelector(".bb-examples");
  const form = root.querySelector(".bb-composer");
  const input = root.querySelector("#bb-chat-problem");
  const send = root.querySelector(".bb-send");
  const arrow = send.querySelector(".bb-send-arrow");
  const stopIcon = send.querySelector(".bb-stop-icon");
  const reset = root.querySelector(".bb-reset");
  const status = root.querySelector(".bb-status");
  const mode = root.querySelector(".bb-mode");
  const template = root.querySelector(".bb-match-template");
  const handoffTemplate = root.querySelector(".bb-handoff-template");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(LANG, { granularity: "word" }) : null;
  const bookingUrl = document.documentElement.dataset.base ? `${document.documentElement.dataset.base}book` : `book.html?lang=${LANG}`;
  // The LINE chat URL with draft text works in the iOS and Android apps.
  const mobileLine = /Android|iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const actionLabels = {
    order_line: "Start order on LINE",
    talk_line: "Continue on LINE",
    book_call: "Book a free 15-minute call",
  };
  const starterMessages = {
    replies: "Customers message us with the same questions every day.",
    search: "Customers search for my shop on Google and can’t find it.",
    links: "I want to put my shop and social links in one place.",
  };
  const history = [];
  let current = null;

  function nearEnd() {
    return document.documentElement.scrollHeight - window.scrollY - window.innerHeight < 110;
  }

  function scrollToEnd() {
    window.scrollTo(0, document.documentElement.scrollHeight);
  }

  function message(role, content) {
    const bubble = document.createElement("p");
    bubble.className = `bb-bubble bb-${role}`;
    const speaker = document.createElement("span");
    speaker.className = "sr-only";
    speaker.textContent = `${tr(role === "user" ? "You" : "Bebetter Assistant")} `;
    bubble.append(speaker);
    if (role === "assistant") {
      const avatar = document.createElement("span");
      avatar.className = "bb-avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = "✦";
      bubble.append(avatar);
    }
    const text = document.createElement("span");
    text.className = "bb-message-text";
    text.textContent = content;
    bubble.append(text);
    log.append(bubble);
    return { bubble, text };
  }

  function button(label, className, action) {
    const control = document.createElement("button");
    control.type = "button";
    control.className = className;
    control.textContent = label;
    control.addEventListener("click", action);
    return control;
  }

  function link(label, href, className) {
    const control = document.createElement("a");
    const url = new URL(href, location.href);
    control.className = className;
    control.textContent = tr(label);
    control.href = url.href;
    if (url.origin !== location.origin) {
      control.target = "_blank";
      control.rel = "noopener noreferrer";
    }
    return control;
  }

  function addHandoff(card, actions, action) {
    const booking = action.type === "book_call";
    const label = actionLabels[action.type];
    if (!label) return;

    const panel = handoffTemplate.content.firstElementChild.cloneNode(true);
    const note = panel.querySelector("textarea");
    panel.querySelector("label span").textContent = tr("Brief for the Bebetter team");
    note.value = action.brief;
    const hint = panel.querySelector(".bb-handoff-hint");
    hint.textContent = tr(booking ? "Your brief will go into the booking form."
      : mobileLine ? "LINE opens with your draft. You send it when you’re ready."
      : "Copy the brief to paste into your LINE conversation.");

    const onward = link(booking ? "Choose a time" : "Open LINE", booking || mobileLine ? action.href : action.desktopHref, "bb-action-primary");
    const panelActions = panel.querySelector(".bb-actions");
    panelActions.append(onward);
    let copy;
    if (!booking) {
      const copyStatus = panel.querySelector(".bb-handoff-status");
      copy = button(tr("Copy brief"), "bb-action-secondary", async () => {
        try {
          await navigator.clipboard.writeText(note.value.trim());
          copyStatus.textContent = tr("Brief copied");
          copy.textContent = tr("Brief copied");
        } catch {
          note.focus();
          note.select();
          copyStatus.textContent = tr("Copy the selected brief.");
        }
      });
      panelActions.append(copy);
    }

    function updateDestination() {
      const text = note.value.trim().toWellFormed();
      if (booking) {
        const url = new URL(action.href, location.href);
        if (text) url.hash = new URLSearchParams({ "assistant-note": text }).toString();
        onward.href = url.href;
      } else {
        if (mobileLine) onward.href = text ? `${action.href}?${encodeURIComponent(text)}` : action.href;
        copy.disabled = !text;
        copy.textContent = tr("Copy brief");
      }
    }

    note.addEventListener("input", updateDestination);
    updateDestination();
    const choose = button(tr(label), "bb-action-primary", () => {
      panel.hidden = !panel.hidden;
      choose.setAttribute("aria-expanded", String(!panel.hidden));
      if (!panel.hidden) note.focus();
    });
    choose.setAttribute("aria-expanded", "false");
    actions.prepend(choose);
    card.append(panel);
  }

  function showPrice(card, pricing) {
    if (!pricing) return;
    const panel = card.querySelector(".bb-pricing");
    const amount = panel.querySelector(".bb-price-amount");
    const unit = panel.querySelector(".bb-price-unit");
    panel.querySelector("dt").textContent = tr("Price");
    if (pricing.kind === "fixed") {
      amount.textContent = pricing.amount;
      unit.textContent = pricing.unit;
      unit.hidden = false;
    } else {
      amount.textContent = tr(pricing.kind === "free" ? "Free to use" : "Quoted to scope");
    }
    panel.dataset.kind = pricing.kind;
    panel.hidden = false;
  }

  function actionsFor(reply) {
    const offer = reply.recommendation;
    const action = reply.action;
    if (offer || action) {
      const card = offer ? template.content.firstElementChild.cloneNode(true) : document.createElement("div");
      if (!offer) {
        card.className = "bb-fallback";
        const actions = document.createElement("div");
        actions.className = "bb-actions";
        card.append(actions);
      }
      const actions = card.querySelector(".bb-actions");
      if (offer) {
        card.dataset.category = offer.category || "product";
        card.querySelector("h2").textContent = offer.name;
        showPrice(card, offer.pricing);
        if (offer.image?.src) {
          const media = card.querySelector(".bb-product-media");
          const image = media.querySelector("img");
          image.alt = offer.image.alt || "";
          image.addEventListener("error", () => { media.hidden = true; }, { once: true });
          media.hidden = false;
          image.src = offer.image.src;
        }
        const label = offer.kind === "product" ? "View product" : "View service";
        actions.append(link(label, offer.href, action?.type === "open_product" ? "bb-action-primary" : "bb-action-secondary"));
      }
      if (action && action.type !== "open_product") addHandoff(card, actions, action);
      log.append(card);
    }
    if (reply.suggestions?.length) {
      const row = document.createElement("div");
      row.className = "bb-prompts bb-choices";
      row.setAttribute("role", "group");
      row.setAttribute("aria-label", tr("Example replies"));
      for (const text of reply.suggestions) row.append(button(text, "bb-chip", () => submit(text)));
      log.append(row);
    }
  }

  function setGenerating(generating) {
    send.classList.toggle("bb-generating", generating);
    send.type = generating ? "button" : "submit";
    send.setAttribute("aria-label", tr(generating ? "Stop response" : "Send message"));
    arrow.hidden = generating;
    stopIcon.hidden = !generating;
    log.setAttribute("aria-busy", String(generating));
  }

  function showThinking(text) {
    const indicator = document.createElement("span");
    indicator.className = "bb-thinking";
    indicator.setAttribute("aria-hidden", "true");
    const dots = document.createElement("span");
    dots.className = "bb-thinking-dots";
    for (let i = 0; i < 3; i++) dots.append(document.createElement("i"));
    indicator.append(tr("Thinking"), dots);
    text.append(indicator);
  }

  function finish(turn, reply) {
    const follow = nearEnd();
    turn.text.classList.remove("bb-streaming");
    history.push({ role: "assistant", content: reply.text });
    actionsFor(reply);
    current = null;
    setGenerating(false);
    status.textContent = "";
    if (follow) scrollToEnd();
  }

  function display(turn, reply) {
    turn.text.replaceChildren();
    turn.started = true;
    if (reducedMotion.matches) {
      turn.text.textContent = reply.text;
      finish(turn, reply);
      return;
    }

    status.textContent = tr("Bebetter Assistant is replying");
    turn.text.classList.add("bb-streaming");
    const parts = segmenter ? Array.from(segmenter.segment(reply.text), (item) => item.segment) : Array.from(reply.text);
    const step = Math.max(1, Math.ceil(parts.length / 45));
    let position = 0;
    function typeNext() {
      const follow = nearEnd();
      turn.text.append(parts.slice(position, position + step).join(""));
      position += step;
      if (position < parts.length) turn.timer = setTimeout(typeNext, 36);
      else finish(turn, reply);
      if (follow) scrollToEnd();
    }
    typeNext();
  }

  function stopReply() {
    if (!current) return;
    const turn = current;
    current = null;
    turn.controller.abort();
    clearTimeout(turn.timer);
    if (turn.started) turn.text.classList.remove("bb-streaming");
    else turn.bubble.remove();
    setGenerating(false);
    status.textContent = tr("Response stopped");
  }

  function showError(turn, code) {
    current = null;
    const copy = code === "rate" ? "There are too many messages right now. Please try again in a moment."
      : code === "unavailable" ? "The assistant is unavailable right now. You can still book a call with the team."
      : "I couldn’t get a reply just now. You can try again or book a call with the team.";
    turn.text.textContent = tr(copy);
    const row = document.createElement("div");
    row.className = "bb-actions bb-fallback bb-retry";
    if (code !== "unavailable") row.append(button(tr("Try again"), "bb-action-secondary", () => {
      row.remove();
      turn.bubble.remove();
      requestReply();
      input.focus({ preventScroll: true });
    }));
    row.append(link("Book a free 15-minute call", bookingUrl, "bb-action-primary"));
    log.append(row);
    setGenerating(false);
    status.textContent = "";
  }

  async function requestReply() {
    const startedAt = performance.now();
    setGenerating(true);
    status.textContent = tr("Bebetter Assistant is thinking");
    const turn = { ...message("assistant", ""), controller: new AbortController(), started: false, timer: null };
    current = turn;
    showThinking(turn.text);
    const timeout = setTimeout(() => turn.controller.abort(), 26_000);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang: LANG, messages: history.slice(-13) }),
        signal: turn.controller.signal,
      });
      const reply = await response.json();
      if (current !== turn) return;
      if (!response.ok || typeof reply.text !== "string") {
        showError(turn, reply.error);
        return;
      }
      const wait = reducedMotion.matches ? 0 : Math.max(0, 420 - (performance.now() - startedAt));
      turn.timer = setTimeout(() => display(turn, reply), wait);
    } catch {
      if (current === turn) showError(turn);
    } finally {
      clearTimeout(timeout);
    }
  }

  function setStarted(started) {
    root.classList.toggle("bb-active", started);
    chatBar.hidden = !started;
    intro.hidden = started;
    examples.hidden = started;
    input.placeholder = tr(started ? "Type a follow-up…" : "Describe your business problem…");
  }

  function submit(content) {
    if (current) return;
    const text = content.trim();
    if (!text) {
      input.setCustomValidity(tr("Enter a message first."));
      input.reportValidity();
      return;
    }
    input.setCustomValidity("");
    input.value = "";
    setStarted(true);
    log.querySelectorAll(".bb-choices, .bb-retry").forEach((row) => row.remove());
    message("user", text);
    history.push({ role: "user", content: text });
    requestReply();
    input.focus({ preventScroll: true });
    scrollToEnd();
  }

  examples.addEventListener("click", (event) => {
    const example = event.target.closest("[data-example]");
    if (example) submit(tr(starterMessages[example.dataset.example]));
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submit(input.value);
  });
  send.addEventListener("click", (event) => {
    if (!current) return;
    event.preventDefault();
    stopReply();
    input.focus({ preventScroll: true });
  });
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    if (!current) submit(input.value);
  });
  input.addEventListener("input", () => input.setCustomValidity(""));
  reset.addEventListener("click", () => {
    stopReply();
    status.textContent = "";
    history.length = 0;
    log.replaceChildren();
    input.value = "";
    input.setCustomValidity("");
    setStarted(false);
    window.scrollTo(0, 0);
    input.focus({ preventScroll: true });
  });
  setStarted(false);

  const siteHeader = root.querySelector(".hdr");
  if (siteHeader) {
    // Leave the same space when the fixed header shrinks on scroll.
    const reserveHeaderSpace = () => {
      if (!siteHeader.classList.contains("is-solid")) {
        root.style.setProperty("--bb-nav-height", `${siteHeader.offsetHeight}px`);
      }
    };
    reserveHeaderSpace();
    new ResizeObserver(reserveHeaderSpace).observe(siteHeader);
    if (typeof boot === "function" && globalThis.gsap && globalThis.ScrollTrigger) {
      boot();
      // Chat replies change the page height after the navigation mounts.
      new ResizeObserver(() => ScrollTrigger.refresh(true)).observe(root);
    }
  }

  fetch("/api/assistant").then((response) => response.json()).then((data) => {
    if (data.mode === "demo") mode.textContent = tr("Local demo · Example responses");
    if (data.mode === "unavailable") mode.textContent = tr("AI chat is currently unavailable");
  }).catch(() => {});
})();
