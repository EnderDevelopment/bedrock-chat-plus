# BedrockChatPlus (Minecraft Bedrock Add-on)

BedrockChatPlus is a built-in proxy chat add-on for Minecraft Bedrock Edition. It intercepts all vanilla player chat and relays it itself with a clean, colored format, per-player muting, basic anti-spam protection, and custom join and leave messages. Everything runs locally through the `@minecraft/server` Script API, so no external server or proxy service is needed; players just type in chat as usual and messages appear in a consistent format like `§8[§bProxy§8] §f<PlayerName> §7message`.

## Features
- Cancels vanilla chat and re-sends every message through its own formatted relay
- Per-player mute list: hide chat from any player, per viewer
- Anti-spam: at most one chat message per second per player
- Relay notices when players join and leave
- Command system typed directly in normal chat (`.p` prefix)
- No experimental toggles required

## Commands
Typed in normal chat:

| Command | Effect |
| --- | --- |
| `.p help` | Show the command list |
| `.p mute <player>` | Hide that player's chat for you only |
| `.p unmute <player>` | Show that player's chat again |
| `.p mutelist` | List the players you muted |

## Install
1. Open the generated `.mcaddon` file on a device with Minecraft Bedrock Edition (Windows, Android, iOS, or console with import support).
2. Minecraft imports the behavior pack automatically.
3. Create or edit a world and enable the pack under Add-Ons / Behavior Packs.
4. No experimental toggles are required. The add-on requires Minecraft Bedrock 1.26.40 or newer.

## Use
1. Join the world; you will see a welcome message confirming Proxy Chat is active.
2. Chat normally — every message is relayed in the `[Proxy] <Name> message` format.
3. Use `.p help` to see all commands.
4. Use `.p mute <player>` to hide a player's chat for yourself only, `.p unmute <player>` to restore it, and `.p mutelist` to check your mute list.
5. Mute lists are stored per player as dynamic properties and persist between sessions.

## Notes
- Everything runs locally through the `@minecraft/server` Script API (version 2.9.0); no external server is contacted.
- This relays chat inside one world. Cross-server proxying would need an external relay service, which is not part of this add-on.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/d8fbc11e-92e4-4f60-873e-fa20b01fcce1?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=d8fbc11e-92e4-4f60-873e-fa20b01fcce1
