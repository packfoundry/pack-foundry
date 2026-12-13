# Pack Foundry

An unofficial, standalone Minecraft pack builder and sample gallery. No account, API key, paid service, or back end is required. Prompts stay in the browser. All site artwork, textures, and generator source in this repository are original. No Minecraft game files, private material, or third-party packs are included.

## Run and publish

Serve the repository directory with any static HTTPS host. For local testing use `python3 -m http.server 8000` and go to `http://localhost:8000/`. For GitHub Pages, publish the repository's root from the selected branch. The relative paths also work under a project subdirectory. Do not open the HTML directly as a `file:` URL.

## Scope

Bedrock: custom blocks, lamps, gems, tokens and charms (up to six entries), or a separate shapeless recipe. Java: cosmetic crosshair, hotbar and first-person sword packs, or a shapeless recipe. Recipes in both editions use supported existing items only. The gallery is a curated set of sample templates generated on demand for the selected edition and version. It does not host user uploads or distribute other creators' files. No server permission or gameplay test is implied. Use a fresh test world when you try a generated pack.

## Compatibility references

- Bedrock packaging: https://learn.microsoft.com/en-us/minecraft/creator/documents/minecraftfileextensions?view=minecraft-bedrock-stable
- Bedrock shapeless recipes: https://learn.microsoft.com/en-us/minecraft/creator/reference/content/recipereference/examples/recipedefinitions/recipe_shapeless?view=minecraft-bedrock-stable
- Java release records: https://feedback.minecraft.net/hc/en-us/sections/360001186971-Release-Changelogs
- Java resource/data pack metadata: https://minecraft.wiki/w/Pack.mcmeta
