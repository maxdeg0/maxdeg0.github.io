document.querySelectorAll(".copy").forEach(function (button) {
  button.hidden = false;
  button.setAttribute("aria-label", "Copy " + button.dataset.label);
  button.addEventListener("click", async function () {
    var code = button.closest(".command").querySelector("pre code");
    var status = document.getElementById("copy-status");
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = "Copied";
      status.textContent = "Copied to clipboard.";
    } catch (error) {
      var range = document.createRange();
      range.selectNodeContents(code);
      var selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      var copied = false;
      try { copied = document.execCommand("copy"); } catch (e) {}
      button.textContent = copied ? "Copied" : "Selected";
      status.textContent = copied ? "Copied to clipboard." : "Text selected. Copy it manually.";
    }
    clearTimeout(button.resetTimer);
    button.resetTimer = setTimeout(function () {
      button.textContent = "Copy";
    }, 1600);
  });
});
