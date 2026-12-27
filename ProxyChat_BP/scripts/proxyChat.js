import { world, system } from "@minecraft/server";

// ---------------------------------------------------------------------------
// Proxy Chat configuration
// ---------------------------------------------------------------------------
const COMMAND_PREFIX = ".p";
const CHAT_FORMAT = "§8[§bProxy§8] §f<{name}> §7{message}";
const JOIN_FORMAT = "§8[§a+§8] §7{name} joined";
const LEAVE_FORMAT = "§8[§c-§8] §7{name} left";
const SPAM_COOLDOWN_MS = 1000;
const MUTED_PROP_PREFIX = "proxychat:muted:";

const lastChatTime = new Map();

function getMutedIds(viewer) {
  try {
    const raw = viewer.getDynamicProperty(MUTED_PROP_PREFIX + "list");
    if (typeof raw === "string" && raw.length > 0) {
      return new Set(raw.split("|"));
    }
  } catch (e) {
    // Dynamic property unavailable, treat as empty mute list.
  }
  return new Set();
}

function setMutedIds(viewer, ids) {
  viewer.setDynamicProperty(MUTED_PROP_PREFIX + "list", Array.from(ids).join("|"));
}

function findPlayerByName(name) {
  const lower = name.toLowerCase();
  return world.getAllPlayers().find((p) => p.name.toLowerCase() === lower);
}

function reply(player, text) {
  player.sendMessage(text);
}

function showHelp(player) {
  reply(player, "§b--- Proxy Chat commands ---");
  reply(player, "§f" + COMMAND_PREFIX + " mute <player> §7- hide a player's chat");
  reply(player, "§f" + COMMAND_PREFIX + " unmute <player> §7- show a player's chat again");
  reply(player, "§f" + COMMAND_PREFIX + " mutelist §7- list players you muted");
  reply(player, "§7Chat is relayed automatically; you type normally.");
}

function handleCommand(sender, args) {
  const sub = (args[0] || "").toLowerCase();

  if (sub === "help" || sub === "") {
    showHelp(sender);
    return;
  }

  if (sub === "mutelist") {
    const mutedIds = getMutedIds(sender);
    if (mutedIds.size === 0) {
      reply(sender, "§7You have not muted anyone.");
      return;
    }
    const names = [];
    for (const player of world.getAllPlayers()) {
      if (mutedIds.has(player.id)) names.push(player.name);
    }
    reply(sender, "§7Muted: §f" + (names.length > 0 ? names.join(", ") : "some offline players"));
    return;
  }

  if (sub === "mute" || sub === "unmute") {
    const targetName = args.slice(1).join(" ");
    if (!targetName) {
      reply(sender, "§cUsage: " + COMMAND_PREFIX + " " + sub + " <player>");
      return;
    }
    const target = findPlayerByName(targetName);
    if (!target) {
      reply(sender, "§cPlayer not found: " + targetName);
      return;
    }
    if (target.id === sender.id) {
      reply(sender, "§cYou cannot " + sub + " yourself.");
      return;
    }
    const mutedIds = getMutedIds(sender);
    if (sub === "mute") {
      mutedIds.add(target.id);
      setMutedIds(sender, mutedIds);
      reply(sender, "§7Muted §f" + target.name + "§7. Their chat is now hidden.");
    } else {
      mutedIds.delete(target.id);
      setMutedIds(sender, mutedIds);
      reply(sender, "§7Unmuted §f" + target.name + "§7.");
    }
    return;
  }

  reply(sender, "§cUnknown subcommand. Try " + COMMAND_PREFIX + " help");
}

world.beforeEvents.chatSend.subscribe((event) => {
  const { sender, message } = event;
  const trimmed = message.trim();

  // Command handling: cancel so commands never show as chat.
  if (trimmed.startsWith(COMMAND_PREFIX)) {
    event.cancel = true;
    const args = trimmed.slice(COMMAND_PREFIX.length).trim().split(/\s+/).filter(Boolean);
    system.run(() => handleCommand(sender, args));
    return;
  }

  if (trimmed.length === 0) {
    event.cancel = true;
    return;
  }

  // Basic anti-spam: one chat message per cooldown window.
  const now = Date.now();
  const last = lastChatTime.get(sender.id) || 0;
  if (now - last < SPAM_COOLDOWN_MS) {
    event.cancel = true;
    system.run(() => reply(sender, "§cYou are chatting too fast. Slow down."));
    return;
  }
  lastChatTime.set(sender.id, now);

  // Relay the message ourselves as proxy chat.
  event.cancel = true;
  const formatted = CHAT_FORMAT
    .replace("{name}", sender.name)
    .replace("{message}", trimmed);

  system.run(() => {
    for (const viewer of world.getAllPlayers()) {
      const mutedIds = getMutedIds(viewer);
      if (mutedIds.has(sender.id)) continue;
      viewer.sendMessage(formatted);
    }
  });
});

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (initialSpawn) {
    system.run(() => {
      player.sendMessage("§bProxy Chat§7 is active. Type §f" + COMMAND_PREFIX + " help§7 for commands.");
      for (const viewer of world.getAllPlayers()) {
        if (viewer.id === player.id) continue;
        viewer.sendMessage(JOIN_FORMAT.replace("{name}", player.name));
      }
    });
  }
});

world.afterEvents.playerLeave.subscribe(({ playerName }) => {
  system.run(() => {
    for (const viewer of world.getAllPlayers()) {
      viewer.sendMessage(LEAVE_FORMAT.replace("{name}", playerName));
    }
  });
});
