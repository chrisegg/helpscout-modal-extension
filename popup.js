// Get elements
const autoExpandReplyBoxCheckbox = document.getElementById("autoExpandReplyBox");
const modalDarkModeCheckbox = document.getElementById("modalDarkMode");

// Load saved settings
chrome.storage.sync.get({ autoExpandReplyBox: true, modalDarkMode: true }, (data) => {
  autoExpandReplyBoxCheckbox.checked = data.autoExpandReplyBox;
  modalDarkModeCheckbox.checked = data.modalDarkMode;
});

// Save settings when toggled
autoExpandReplyBoxCheckbox.addEventListener("change", () => {
  const autoExpandReplyBox = autoExpandReplyBoxCheckbox.checked;
  chrome.storage.sync.set({ autoExpandReplyBox }, () => {
	console.log("Setting saved:", autoExpandReplyBox);
  });
});

modalDarkModeCheckbox.addEventListener("change", () => {
  const modalDarkMode = modalDarkModeCheckbox.checked;
  chrome.storage.sync.set({ modalDarkMode }, () => {
	console.log("Setting saved:", modalDarkMode);
  });
});
