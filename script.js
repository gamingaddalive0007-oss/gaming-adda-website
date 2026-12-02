const APK_URL = "./Gaming_Adda.apk";
const RELEASE_NAME = "GAMING ADDA v1.4 Stable";
const RELEASE_DATE = "2 December 2026";
const APK_SIZE = "17.3 MB";

const downloadButton = document.getElementById("downloadButton");
const updateButton = document.getElementById("updateButton");
const statusMessage = document.getElementById("statusMessage");

document.getElementById("year").textContent = new Date().getFullYear();

downloadButton.href = APK_URL;
downloadButton.setAttribute("download", "Gaming_Adda.apk");

downloadButton.addEventListener("click", () => {
  statusMessage.textContent = `Downloading ${RELEASE_NAME}...`;
});

updateButton.addEventListener("click", () => {
  statusMessage.textContent =
    `Latest build: ${RELEASE_NAME} • ${RELEASE_DATE} • ${APK_SIZE}`;

  updateButton.textContent = "LATEST APK FOUND";
  downloadButton.href = APK_URL;
  downloadButton.setAttribute("download", "Gaming_Adda.apk");

  window.location.assign(APK_URL);
});
