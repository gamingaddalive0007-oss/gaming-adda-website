const OWNER = "gamingaddalive0007-oss";
const REPO = "gaming-adda-website";
const API = `https://api.github.com/repos/${OWNER}/${REPO}/releases?per_page=10`;

const downloadButton = document.getElementById("downloadButton");
const updateButton = document.getElementById("updateButton");
const statusMessage = document.getElementById("statusMessage");

document.getElementById("year").textContent = new Date().getFullYear();

let latestApkUrl = "";
let latestReleaseName = "Current available build";

async function findLatestApk() {
  const response = await fetch(API, {
    headers: { Accept: "application/vnd.github+json" },
    cache: "no-store"
  });

  if (!response.ok) throw new Error("Could not check GitHub Releases.");

  const releases = await response.json();
  const release = releases.find(item =>
    !item.prerelease &&
    !item.draft &&
    item.assets?.some(asset => asset.name === "Gaming_Adda.apk")
  );

  if (!release) throw new Error("No APK release was found.");

  const apk = release.assets.find(asset => asset.name === "Gaming_Adda.apk");
  latestApkUrl = apk.browser_download_url;
  latestReleaseName = release.name || release.tag_name;
  return { release, apk };
}

downloadButton.addEventListener("click", async event => {
  event.preventDefault();
  downloadButton.style.opacity = "0.65";
  statusMessage.textContent = "Finding the latest APK...";

  try {
    await findLatestApk();
    window.location.href = latestApkUrl;
    statusMessage.textContent = `Opening ${latestReleaseName}...`;
  } catch (error) {
    statusMessage.textContent = "No official stable APK is available yet. Please check again later.";
  } finally {
    downloadButton.style.opacity = "1";
  }
});

updateButton.addEventListener("click", async () => {
  updateButton.disabled = true;
  statusMessage.textContent = "Checking the latest available APK...";

  try {
    const { release, apk } = await findLatestApk();
    const date = new Date(release.published_at).toLocaleDateString();

    statusMessage.textContent =
      `Latest build: ${release.name || release.tag_name} • ${date} • ${(apk.size / 1048576).toFixed(1)} MB`;

    downloadButton.href = latestApkUrl;
    downloadButton.textContent = "↓  DOWNLOAD LATEST APK";
    updateButton.textContent = "LATEST APK FOUND";

    setTimeout(() => {
      window.location.href = latestApkUrl;
    }, 900);
  } catch (error) {
    statusMessage.textContent = "Unable to check right now. Please try again.";
    updateButton.textContent = "TRY AGAIN";
  } finally {
    updateButton.disabled = false;
  }
});
