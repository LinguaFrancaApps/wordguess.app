(function () {
  "use strict";

  const LANG_NAMES = { en: "English", de: "German", fr: "French", es: "Spanish", zh: "Chinese" };

  // Language names localized into each UI language (for the dropdowns + level label).
  const LANG_I18N = {
    en: { en: "English", de: "German", fr: "French", es: "Spanish", zh: "Chinese" },
    de: { en: "Englisch", de: "Deutsch", fr: "Französisch", es: "Spanisch", zh: "Chinesisch" },
    fr: { en: "Anglais", de: "Allemand", fr: "Français", es: "Espagnol", zh: "Chinois" },
    es: { en: "Inglés", de: "Alemán", fr: "Francés", es: "Español", zh: "Chino" },
    zh: { en: "英语", de: "德语", fr: "法语", es: "西班牙语", zh: "中文" },
  };

  // UI strings per language. Keys match data-i18n in index.html.
  const WG_I18N = {
    en: { app_name: "WordGuess", native_label: "Native", banner_prompter: "You are the PROMPTER. Give hints in {lang} without saying the word.", banner_guesser: "You are the GUESSER. Guess in {target} for full points, or in {native} for half.", warn_taboo: "Give hints without ever saying this word (or its translation)!", guesses_left: "{n} guesses left", ph_hint: "Type a hint in {lang}…", ph_guess: "Type your guess…", send: "Send", sb_you: "You", sb_partner: "Partner", not_quite: "Not quite. {n} guesses left.", p_dropped: "Partner disconnected — waiting for them to reconnect…", p_back: "Partner reconnected!", save_details: "Save details", edit: "Edit", partner_skill: "Your partner's skill level in {lang} is {level}.", tagline: "Guess the word your partner is hinting at — in the language you're learning.",
      install: "📲 Install app", your_details: "Your details", your_name: "Your name", name_ph: "e.g. Alice",
      confident_in: "I'm confident in", learning: "I'm learning", level_in: "My level in {lang}", to_learn: "To learn", native_tongue: "Native tongue", difficulty: "Difficulty level",
      lvl_beginner: "Beginner", lvl_intermediate: "Intermediate", lvl_advanced: "Advanced",
      create_title: "Create a room", create_hint: "Start a new game, then share the code with a friend.", create_btn: "Create new room",
      join_title: "Join a room", join_hint: "Got a code from a friend? Enter it to join their game.",
      invited_title: "You've been invited!", invited_hint: "Confirm your details above, then join the room.",
      room_code: "Room code", join_btn: "Join room",
      invite_label: "Invite a friend — send them this link:", copy: "Copy", copied: "Copied!",
      footer: "Free & open source · non-commercial",
      must_differ: "Your confident language and learning language must differ.",
      enter_code: "Enter a room code to join.", waiting: "Waiting for a partner to join room {code}…", partner_left: "Your partner disconnected. Refresh to start a new game." },
    de: { app_name: "Wortraten", native_label: "Muttersprache", banner_prompter: "Du bist der HINWEISGEBER. Gib Hinweise auf {lang}, ohne das Wort zu nennen.", banner_guesser: "Du bist der RATER. Rate auf {target} für volle Punkte oder auf {native} für die Hälfte.", warn_taboo: "Gib Hinweise, ohne dieses Wort (oder seine Übersetzung) zu nennen!", guesses_left: "{n} Versuche übrig", ph_hint: "Gib einen Hinweis auf {lang} ein…", ph_guess: "Gib deine Antwort ein…", send: "Senden", sb_you: "Du", sb_partner: "Partner", not_quite: "Nicht ganz. {n} Versuche übrig.", p_dropped: "Partner getrennt – warte auf die Rückkehr…", p_back: "Partner ist zurück!", save_details: "Angaben speichern", edit: "Ändern", partner_skill: "Das Können deines Partners in {lang} ist {level}.", tagline: "Errate das Wort, das dein Partner umschreibt – in der Sprache, die du lernst.",
      install: "📲 App installieren", your_details: "Deine Angaben", your_name: "Dein Name", name_ph: "z. B. Alice",
      confident_in: "Ich spreche sicher", learning: "Ich lerne", level_in: "Mein Niveau in {lang}", to_learn: "Zu lernen", native_tongue: "Muttersprache", difficulty: "Schwierigkeitsgrad",
      lvl_beginner: "Anfänger", lvl_intermediate: "Mittelstufe", lvl_advanced: "Fortgeschritten",
      create_title: "Raum erstellen", create_hint: "Starte ein neues Spiel und teile den Code mit einem Freund.", create_btn: "Neuen Raum erstellen",
      join_title: "Raum beitreten", join_hint: "Hast du einen Code von einem Freund? Gib ihn ein, um mitzuspielen.",
      invited_title: "Du wurdest eingeladen!", invited_hint: "Bestätige oben deine Angaben und tritt dem Raum bei.",
      room_code: "Raumcode", join_btn: "Beitreten",
      invite_label: "Lade einen Freund ein – schick ihm diesen Link:", copy: "Kopieren", copied: "Kopiert!",
      footer: "Kostenlos & Open Source · nicht-kommerziell",
      must_differ: "Deine sichere Sprache und deine Lernsprache müssen unterschiedlich sein.",
      enter_code: "Gib einen Raumcode ein, um beizutreten.", waiting: "Warte auf einen Partner im Raum {code} …", partner_left: "Dein Partner hat die Verbindung getrennt. Lade neu für ein neues Spiel." },
    fr: { app_name: "Devine-Mot", native_label: "natif", banner_prompter: "Tu es le GUIDE. Donne des indices en {lang} sans dire le mot.", banner_guesser: "Tu DEVINES. Devine en {target} pour tous les points, ou en {native} pour la moitié.", warn_taboo: "Donne des indices sans jamais dire ce mot (ni sa traduction) !", guesses_left: "{n} essais restants", ph_hint: "Écris un indice en {lang}…", ph_guess: "Écris ta réponse…", send: "Envoyer", sb_you: "Toi", sb_partner: "Partenaire", not_quite: "Pas tout à fait. {n} essais restants.", p_dropped: "Partenaire déconnecté — en attente de son retour…", p_back: "Partenaire reconnecté !", save_details: "Enregistrer", edit: "Modifier", partner_skill: "Le niveau de ton partenaire en {lang} est {level}.", tagline: "Devine le mot que ton partenaire te fait deviner — dans la langue que tu apprends.",
      install: "📲 Installer l'appli", your_details: "Tes informations", your_name: "Ton nom", name_ph: "p. ex. Alice",
      confident_in: "Je maîtrise", learning: "J'apprends", level_in: "Mon niveau en {lang}", to_learn: "À apprendre", native_tongue: "Langue maternelle", difficulty: "Niveau de difficulté",
      lvl_beginner: "Débutant", lvl_intermediate: "Intermédiaire", lvl_advanced: "Avancé",
      create_title: "Créer une salle", create_hint: "Lance une partie, puis partage le code avec un ami.", create_btn: "Créer une salle",
      join_title: "Rejoindre une salle", join_hint: "Tu as un code d'un ami ? Saisis-le pour rejoindre sa partie.",
      invited_title: "Tu as été invité !", invited_hint: "Confirme tes informations ci-dessus, puis rejoins la salle.",
      room_code: "Code de la salle", join_btn: "Rejoindre",
      invite_label: "Invite un ami — envoie-lui ce lien :", copy: "Copier", copied: "Copié !",
      footer: "Gratuit et open source · non commercial",
      must_differ: "Ta langue maîtrisée et ta langue apprise doivent être différentes.",
      enter_code: "Saisis un code de salle pour rejoindre.", waiting: "En attente d'un partenaire dans la salle {code}…", partner_left: "Ton partenaire s'est déconnecté. Actualise pour une nouvelle partie." },
    es: { app_name: "Adivina-Palabra", native_label: "nativo", banner_prompter: "Eres quien da PISTAS. Da pistas en {lang} sin decir la palabra.", banner_guesser: "Tú ADIVINAS. Adivina en {target} para puntos completos, o en {native} para la mitad.", warn_taboo: "¡Da pistas sin decir nunca esta palabra (ni su traducción)!", guesses_left: "{n} intentos restantes", ph_hint: "Escribe una pista en {lang}…", ph_guess: "Escribe tu respuesta…", send: "Enviar", sb_you: "Tú", sb_partner: "Compañero", not_quite: "Casi. {n} intentos restantes.", p_dropped: "Compañero desconectado: esperando su regreso…", p_back: "¡Compañero reconectado!", save_details: "Guardar datos", edit: "Editar", partner_skill: "El nivel de tu compañero en {lang} es {level}.", tagline: "Adivina la palabra que tu compañero describe, en el idioma que estás aprendiendo.",
      install: "📲 Instalar app", your_details: "Tus datos", your_name: "Tu nombre", name_ph: "p. ej. Alice",
      confident_in: "Domino el", learning: "Estoy aprendiendo", level_in: "Mi nivel de {lang}", to_learn: "Para aprender", native_tongue: "Lengua materna", difficulty: "Nivel de dificultad",
      lvl_beginner: "Principiante", lvl_intermediate: "Intermedio", lvl_advanced: "Avanzado",
      create_title: "Crear una sala", create_hint: "Empieza una partida y comparte el código con un amigo.", create_btn: "Crear sala",
      join_title: "Unirse a una sala", join_hint: "¿Tienes un código de un amigo? Introdúcelo para unirte.",
      invited_title: "¡Te han invitado!", invited_hint: "Confirma tus datos arriba y únete a la sala.",
      room_code: "Código de sala", join_btn: "Unirse",
      invite_label: "Invita a un amigo: envíale este enlace:", copy: "Copiar", copied: "¡Copiado!",
      footer: "Gratis y de código abierto · no comercial",
      must_differ: "Tu idioma dominado y el que aprendes deben ser distintos.",
      enter_code: "Introduce un código de sala para unirte.", waiting: "Esperando a un compañero en la sala {code}…", partner_left: "Tu compañero se ha desconectado. Actualiza para una nueva partida." },
    zh: { app_name: "猜词", native_label: "母语", banner_prompter: "你是提示者。用{lang}给出提示，但不能说出这个词。", banner_guesser: "你是猜词者。用{target}猜得满分，用{native}猜得一半分。", warn_taboo: "给出提示，但千万不要说出这个词（或它的翻译）！", guesses_left: "还剩 {n} 次猜测", ph_hint: "用{lang}输入提示……", ph_guess: "输入你的猜测……", send: "发送", sb_you: "你", sb_partner: "搭档", not_quite: "还不对。还剩 {n} 次。", p_dropped: "搭档已断开——正在等待重新连接……", p_back: "搭档已重新连接！", save_details: "保存信息", edit: "修改", partner_skill: "你搭档的{lang}水平是{level}。", tagline: "猜出搭档暗示的词——用你正在学习的语言。",
      install: "📲 安装应用", your_details: "你的信息", your_name: "你的名字", name_ph: "例如 Alice",
      confident_in: "我擅长", learning: "我在学", level_in: "我的{lang}水平", to_learn: "要学习", native_tongue: "母语", difficulty: "难度",
      lvl_beginner: "初级", lvl_intermediate: "中级", lvl_advanced: "高级",
      create_title: "创建房间", create_hint: "开始新游戏，然后把房间码分享给朋友。", create_btn: "创建新房间",
      join_title: "加入房间", join_hint: "有朋友给你的房间码吗？输入它即可加入。",
      invited_title: "你被邀请了！", invited_hint: "确认上方的信息，然后加入房间。",
      room_code: "房间码", join_btn: "加入",
      invite_label: "邀请朋友——把这个链接发给他们：", copy: "复制", copied: "已复制！",
      footer: "免费开源 · 非商业",
      must_differ: "你擅长的语言和学习的语言必须不同。",
      enter_code: "请输入房间码以加入。", waiting: "正在等待搭档加入房间 {code}……", partner_left: "你的搭档已断开连接。刷新以开始新游戏。" },
  };

  let uiLang = "en";
  const t = (key) => (WG_I18N[uiLang] && WG_I18N[uiLang][key]) || WG_I18N.en[key] || key;

  const socket = io();

  // Stable per-tab identity so a dropped socket can rejoin the same game slot.
  const playerToken = (function () {
    try {
      let tk = sessionStorage.getItem("wg_token");
      if (!tk) {
        tk = (self.crypto && crypto.randomUUID) ? crypto.randomUUID() : ("t" + Date.now() + Math.random());
        sessionStorage.setItem("wg_token", tk);
      }
      return tk;
    } catch (e) { return "t" + Date.now() + Math.random(); }
  })();

  const el = (id) => document.getElementById(id);
  const lobby = el("lobby");
  const game = el("game");
  const statusMessage = el("status-message");
  const roomCodeBadge = el("room-code-badge");
  const scoreboard = el("scoreboard");
  const roleBanner = el("role-banner");
  const wordCard = el("word-card");
  const secretWordEl = el("secret-word");
  const guesserStatus = el("guesser-status");
  const chatLog = el("chat-log");
  const chatInput = el("chat-input");
  const sendBtn = el("send-btn");

  let currentRole = null; // "prompter" | "guesser"
  let currentRoomCode = null;
  let roundCount = 0;
  let currentTargetLang = null;
  let currentGuesserNativeLang = null;

  function showStatus(message) {
    statusMessage.textContent = message || "";
  }

  function collectProfile() {
    return {
      name: el("name").value.trim() || "Player",
      native_lang: el("native-lang").value,
      target_lang: el("target-lang").value,
      level: el("level").value,
      token: playerToken,
    };
  }

  // On a reconnect (network blip, server back up), rejoin the same room/slot.
  socket.on("connect", () => {
    if (currentRoomCode) socket.emit("rejoin_room", { code: currentRoomCode, token: playerToken });
  });
  socket.on("partner_disconnected", () => addSystemMessage(t("p_dropped")));
  socket.on("partner_reconnected", () => addSystemMessage(t("p_back")));

  // The Create button is absent on an invite page (join-only view), so guard it.
  const createRoomBtn = el("create-room-btn");
  if (createRoomBtn) {
    createRoomBtn.addEventListener("click", () => {
      const profile = collectProfile();
      if (profile.native_lang === profile.target_lang) {
        showStatus(t("must_differ"));
        return;
      }
      showStatus("");
      socket.emit("create_room", profile);
    });
  }

  // ---- i18n: "I'm confident in" drives the whole UI language ----
  function updateLevelLabel() {
    const lbl = el("level-label"), sel = el("target-lang");
    if (!lbl || !sel) return;
    const name = (LANG_I18N[uiLang] || LANG_I18N.en)[sel.value] || sel.value;
    lbl.textContent = t("level_in").replace("{lang}", name);
  }
  function applyLang(lang) {
    uiLang = WG_I18N[lang] ? lang : "en";
    document.documentElement.lang = uiLang;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      node.textContent = t(node.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((node) => {
      node.setAttribute("placeholder", t(node.getAttribute("data-i18n-ph")));
    });
    document.querySelectorAll("[data-lang-select] option").forEach((opt) => {
      const name = (LANG_I18N[uiLang] || LANG_I18N.en)[opt.value];
      if (name) opt.textContent = name;
    });
    // Invite-detail language names (To learn / Native tongue).
    document.querySelectorAll("[data-lang-name]").forEach((node) => {
      const name = (LANG_I18N[uiLang] || LANG_I18N.en)[node.getAttribute("data-lang-name")];
      if (name) node.textContent = name;
    });
    const skill = document.getElementById("invite-skill");
    if (skill) {
      const lang = (LANG_I18N[uiLang] || LANG_I18N.en)[skill.getAttribute("data-skill-lang")] || "";
      const lvl = t("lvl_" + skill.getAttribute("data-skill-level"));
      skill.textContent = t("partner_skill").replace("{lang}", lang).replace("{level}", lvl);
    }
    updateLevelLabel();
  }
  const nativeSel = el("native-lang");
  if (nativeSel) nativeSel.addEventListener("change", () => applyLang(nativeSel.value));
  const targetSel = el("target-lang");
  if (targetSel) targetSel.addEventListener("change", updateLevelLabel);
  applyLang(nativeSel ? nativeSel.value : "en");

  // ---- Save / edit your details: collapse the panel to a "this is you" line ----
  const detailsEdit = el("details-edit"), detailsSummary = el("details-summary");
  const summaryTextEl = el("details-summary-text");
  const DETAILS_KEY = "wg_details";
  const FLAGS = { en: "🇺🇸", de: "🇩🇪", fr: "🇫🇷", es: "🇪🇸", zh: "🇨🇳" };
  function showSummary() {
    if (!detailsEdit || !detailsSummary) return;
    const p = collectProfile();
    const names = LANG_I18N[uiLang] || LANG_I18N.en;
    const rest = ` · ${FLAGS[p.native_lang] || ""} ${names[p.native_lang]} (${t("native_label")})`
      + ` → ${FLAGS[p.target_lang] || ""} ${names[p.target_lang]} (${t("lvl_" + p.level)})`;
    summaryTextEl.textContent = "";
    const nameB = document.createElement("b");     // only the name is bold
    nameB.textContent = "👤 " + p.name;
    summaryTextEl.appendChild(nameB);
    summaryTextEl.appendChild(document.createTextNode(rest));
    detailsEdit.hidden = true; detailsSummary.hidden = false;
  }
  const saveDetailsBtn = el("save-details-btn"), editDetailsBtn = el("edit-details-btn");
  if (saveDetailsBtn) saveDetailsBtn.addEventListener("click", () => {
    const p = collectProfile();
    if (p.native_lang === p.target_lang) { showStatus(t("must_differ")); return; }
    showStatus("");
    try { localStorage.setItem(DETAILS_KEY, JSON.stringify(p)); } catch (e) {}
    showSummary();
  });
  if (editDetailsBtn) editDetailsBtn.addEventListener("click", () => {
    detailsEdit.hidden = false; detailsSummary.hidden = true;
  });
  // Restore saved details on load (normal mode only — these elements exist then).
  if (detailsEdit) {
    try {
      const saved = JSON.parse(localStorage.getItem(DETAILS_KEY) || "null");
      if (saved && saved.name && saved.native_lang !== saved.target_lang) {
        if (el("name")) el("name").value = saved.name;
        if (nativeSel) nativeSel.value = saved.native_lang;
        if (targetSel) targetSel.value = saved.target_lang;
        if (el("level")) el("level").value = saved.level;
        applyLang(saved.native_lang);
        showSummary();
      }
    } catch (e) {}
  }

  el("join-room-btn").addEventListener("click", () => {
    const profile = collectProfile();
    const code = el("join-code").value.trim().toUpperCase();
    if (!code) {
      showStatus(t("enter_code"));
      return;
    }
    if (profile.native_lang === profile.target_lang) {
      showStatus(t("must_differ"));
      return;
    }
    showStatus("");
    socket.emit("join_room", { ...profile, code });
  });

  socket.on("error", (data) => {
    showStatus(data.message || "Something went wrong.");
  });

  socket.on("joined", (data) => {
    currentRoomCode = data.code;
    roomCodeBadge.textContent = data.code;
    // Reflect the room in the address bar (creator and joiner alike) so it's
    // shareable/bookmarkable and refresh re-enters the same room link.
    try { history.replaceState(null, "", "/room/" + data.code); } catch (e) {}
    if (data.players.length < 2) {
      lobby.classList.add("hidden");
      game.classList.remove("hidden");
      // One-click shareable invite link to this room.
      const share = el("room-share"), link = el("room-link");
      if (link) link.value = `${location.origin}/room/${data.code}`;
      if (share) share.classList.remove("hidden");
      addSystemMessage(t("waiting").replace("{code}", data.code));
    }
  });

  const copyBtn = el("copy-link-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const link = el("room-link");
      try {
        await navigator.clipboard.writeText(link.value);
        copyBtn.textContent = t("copied");
      } catch (e) {
        link.select();  // fallback: select so the user can copy manually
        copyBtn.textContent = "Press ⌘/Ctrl+C";
      }
      setTimeout(() => { copyBtn.textContent = t("copy"); }, 2000);
    });
  }

  // Clicking the invite link selects all + copies to the clipboard.
  const roomLink = el("room-link");
  if (roomLink) {
    roomLink.addEventListener("click", async () => {
      roomLink.select();
      try {
        await navigator.clipboard.writeText(roomLink.value);
        if (copyBtn) { copyBtn.textContent = t("copied"); setTimeout(() => { copyBtn.textContent = t("copy"); }, 2000); }
      } catch (e) { /* selection still lets the user copy manually */ }
    });
  }

  socket.on("round_started", (data) => {
    lobby.classList.add("hidden");
    game.classList.remove("hidden");
    const share = el("room-share");
    if (share) share.classList.add("hidden");   // partner joined -> hide invite
    currentRole = data.role;
    roundCount += 1;

    if (roundCount > 1) {
      addDivider();
    }

    renderScoreboard(data.scores);
    currentTargetLang = data.target_lang;
    currentGuesserNativeLang = data.guesser_native_lang || null;

    const names = LANG_I18N[uiLang] || LANG_I18N.en;
    setGuessesTop(data.guesses_remaining);

    if (data.role === "prompter") {
      roleBanner.textContent = t("banner_prompter").replace("{lang}", names[data.target_lang]);
      roleBanner.className = "role-prompter";
      wordCard.classList.remove("hidden");
      guesserStatus.classList.add("hidden");
      secretWordEl.textContent = data.secret_word;
      chatInput.placeholder = t("ph_hint").replace("{lang}", names[data.target_lang]);
    } else {
      roleBanner.textContent = t("banner_guesser")
        .replace("{target}", names[data.target_lang])
        .replace("{native}", names[data.guesser_native_lang]);
      roleBanner.className = "role-guesser";
      wordCard.classList.add("hidden");
      guesserStatus.classList.remove("hidden");
      chatInput.placeholder = t("ph_guess");
    }

    chatInput.disabled = false;
    sendBtn.disabled = false;
    chatInput.value = "";
    chatInput.focus();
  });

  socket.on("hint", (data) => {
    addChatMessage(data.from_name, data.text, data.from_sid === socket.id);
  });

  socket.on("hint_rejected", (data) => {
    addRejectedMessage(data.message);
  });

  socket.on("guess", (data) => {
    addChatMessage(data.from_name, data.text, data.from_sid === socket.id);
  });

  function setGuessesTop(n) {
    const g = el("guesses-top");
    if (g) g.textContent = (n || n === 0) ? t("guesses_left").replace("{n}", n) : "";
  }

  socket.on("guess_result", (data) => {
    if (!data.correct) {
      addSystemMessage(t("not_quite").replace("{n}", data.remaining));
      setGuessesTop(data.remaining);
    }
  });

  socket.on("round_result", (data) => {
    const revealed = Object.entries(data.revealed_word)
      .map(([lang, text]) => `${LANG_NAMES[lang] || lang}: ${text}`)
      .join(" · ");
    if (data.correct) {
      addSystemMessage(`🎉 ${data.winner_name} guessed it! (+${data.score_awarded} pts) — ${revealed}`, "win");
    } else {
      addSystemMessage(`😢 Out of guesses! — ${revealed}`, "lose");
    }
    renderScoreboard(data.scores);
  });

  socket.on("opponent_left", () => {
    addSystemMessage(t("partner_left"));
    chatInput.disabled = true;
    sendBtn.disabled = true;
  });

  function sendCurrentInput() {
    const text = chatInput.value.trim();
    if (!text || !currentRole) return;
    if (currentRole === "prompter") {
      socket.emit("send_hint", { text });
    } else {
      socket.emit("send_guess", { text });
    }
    chatInput.value = "";
    chatInput.focus();
  }

  sendBtn.addEventListener("click", sendCurrentInput);
  chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendCurrentInput();
  });

  function renderScoreboard(scores) {
    scoreboard.innerHTML = "";
    Object.entries(scores || {}).forEach(([sid, info]) => {
      const chip = document.createElement("span");
      chip.className = "score-chip";
      const label = sid === socket.id ? t("sb_you") : t("sb_partner");
      chip.textContent = `${label}: ${info.score}`;
      scoreboard.appendChild(chip);
    });
  }

  function addChatMessage(fromName, text, mine) {
    const wrap = document.createElement("div");
    wrap.className = `msg ${mine ? "mine" : "theirs"}`;
    const nameEl = document.createElement("div");
    nameEl.className = "msg-name";
    nameEl.textContent = mine ? t("sb_you") : fromName;
    const textEl = document.createElement("div");
    textEl.textContent = text;
    wrap.appendChild(nameEl);
    wrap.appendChild(textEl);
    chatLog.appendChild(wrap);
    scrollChatToBottom();
  }

  function addRejectedMessage(message) {
    const wrap = document.createElement("div");
    wrap.className = "msg rejected";
    wrap.textContent = `⚠️ ${message}`;
    chatLog.appendChild(wrap);
    scrollChatToBottom();
  }

  function addSystemMessage(text, kind) {
    const wrap = document.createElement("div");
    wrap.className = `msg system${kind ? " " + kind : ""}`;
    wrap.textContent = text;
    chatLog.appendChild(wrap);
    scrollChatToBottom();
  }

  function addDivider() {
    const wrap = document.createElement("div");
    wrap.className = "msg system";
    wrap.textContent = "— next word —";
    chatLog.appendChild(wrap);
    scrollChatToBottom();
  }

  function scrollChatToBottom() {
    chatLog.scrollTop = chatLog.scrollHeight;
  }
})();
