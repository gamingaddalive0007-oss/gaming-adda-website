const OWNER = "gamingaddalive0007-oss";
const REPO = "gaming-adda-website";
const API = `https://api.github.com/repos/${OWNER}/${REPO}/releases?per_page=100`;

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

  if (!response.ok) {
    throw new Error(`GitHub Releases error: ${response.status}`);
  }

  const releases = await response.json();

  const release = releases.find(item =>
    !item.prerelease &&
    !item.draft &&
    Array.isArray(item.assets) &&
    item.assets.some(asset =>
      asset.name === "Gaming_Adda.apk" &&
      asset.state === "uploaded" &&
      asset.browser_download_url
    )
  );

  if (!release) {
    throw new Error("No official stable APK release was found.");
  }

  const apk = release.assets.find(asset =>
    asset.name === "Gaming_Adda.apk" &&
    asset.state === "uploaded" &&
    asset.browser_download_url
  );

  latestApkUrl = apk.browser_download_url;
  latestReleaseName = release.name || release.tag_name || "Latest stable build";

  return { release, apk };
}

downloadButton.addEventListener("click", async event => {
  event.preventDefault();

  if (latestApkUrl) {
    window.location.assign(latestApkUrl);
    return;
  }

  downloadButton.style.opacity = "0.65";
  statusMessage.textContent = "Finding the latest official APK...";

  try {
    await findLatestApk();
    statusMessage.textContent = `Opening ${latestReleaseName}...`;
    window.location.assign(latestApkUrl);
  } catch (error) {
    statusMessage.textContent =
      "No official stable APK is available yet. Please check again later.";
  } finally {
    downloadButton.style.opacity = "1";
  }
});

updateButton.addEventListener("click", async () => {
  updateButton.disabled = true;
  statusMessage.textContent = "Checking the latest official APK...";

  try {
    const { release, apk } = await findLatestApk();
    const date = release.published_at
      ? new Date(release.published_at).toLocaleDateString()
      : "Date unavailable";

    statusMessage.textContent =
      `Latest build: ${latestReleaseName} • ${date} • ${(apk.size / 1048576).toFixed(1)} MB`;

    downloadButton.href = latestApkUrl;
    downloadButton.textContent = "↓  DOWNLOAD LATEST APK";
    updateButton.textContent = "LATEST APK FOUND";

    window.setTimeout(() => {
      window.location.assign(latestApkUrl);
    }, 900);
  } catch (error) {
    statusMessage.textContent =
      "Unable to find an official stable APK. Please try again later.";
    updateButton.textContent = "TRY AGAIN";
  } finally {
    updateButton.disabled = false;
  }
});
