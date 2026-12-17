const input = document.getElementById("qty");
for (const button of document.querySelectorAll(".arrows button")) {
  button.addEventListener("pointerdown", (event) => event.preventDefault());
  button.addEventListener("click", () => {
    input.focus();
    const previous = input.value;
    if (button.classList.contains("down")) input.stepDown();
    else input.stepUp();
    if (input.value !== previous) {
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
}
