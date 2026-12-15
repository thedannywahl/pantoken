const interactions = document.createElement("script");
interactions.src = new URL("../demos-assets/interactions.iife.js", document.baseURI).href;
interactions.addEventListener("error", () => {
  console.error("Failed to load the tabs interaction bundle.");
});
document.body.append(interactions);
