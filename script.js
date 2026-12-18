const OWNER = "gamingaddalive0007-oss";
const REPO = "gaming-adda-website";
const API = `https://api.github.com/repos/${OWNER}/${REPO}/releases?per_page=100`;

const downloadButton = document.getElementById("downloadButton");
const updateButton = document.getElementById("updateButton");
const statusMessage = document.getElementById("statusMessage");

document.getElementById("year").textContent = new Date().getFullYear();

let latestApkUrl = "";
let latestReleaseName = "";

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
    throw new Error("No stable APK release found.");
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

  try {
    if (!latestApkUrl) {
      statusMessage.textContent = "Finding latest official APK...";
      await findLatestApk();
    }

    window.location.assign(latestApkUrl);
  } catch (error) {
    statusMessage.textContent = "Unable to find the latest APK. Please try again.";
  }
});

updateButton.addEventListener("click", async () => {
  updateButton.disabled = true;
  statusMessage.textContent = "Checking latest official APK...";

  try {
    const { release, apk } = await findLatestApk();

    const date = release.published_at
      ? new Date(release.published_at).toLocaleDateString()
      : "Date unavailable";

    statusMessage.textContent =
      `Latest build: ${latestReleaseName} • ${date} • ${(apk.size / 1048576).toFixed(1)} MB`;

    downloadButton.href = latestApkUrl;
    downloadButton.textContent = "↓ DOWNLOAD LATEST APK";
    updateButton.textContent = "LATEST APK FOUND";

    window.setTimeout(() => {
      window.location.assign(latestApkUrl);
    }, 900);
  } catch (error) {
    statusMessage.textContent = "Unable to find an official stable APK. Please try again.";
    updateButton.textContent = "TRY AGAIN";
  } finally {
    updateButton.disabled = false;
  }
});
