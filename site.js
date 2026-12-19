const repo = "helpsidegreg/playboard-obs";
const patterns = {
  windows: /windows-x64\.zip$/,
  macos: /macos-universal\.pkg$/,
  flatpak: /\.flatpak$/,
  deb: /\.deb$/,
  source: /source\.tar\.(gz|xz)$/,
};
const megabytes = (bytes) => `${(bytes / 1048576).toFixed(1)} MB`;
const links = document.querySelectorAll("[data-asset]");

fetch(`https://api.github.com/repos/${repo}/releases/latest`)
  .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
  .then((release) => {
    document.getElementById("version").textContent = `Free · ${release.tag_name} · Windows · macOS · Linux`;
    for (const link of links) {
      const kind = link.dataset.asset;
      const asset = release.assets.find((a) => patterns[kind].test(a.name));
      if (!asset) {
        link.setAttribute("aria-disabled", "true");
        continue;
      }
      link.href = asset.browser_download_url;
      link.textContent = "Download";
      link.classList.add("ready");
      const file = document.querySelector(`[data-file="${kind}"]`);
      if (file) file.textContent = `${asset.name} · ${megabytes(asset.size)}`;
    }
    const source = release.assets.find((a) => patterns.source.test(a.name));
    if (source) {
      const link = document.createElement("a");
      link.href = source.browser_download_url;
      link.textContent = "Source code";
      document.getElementById("source-link").append(link, ".");
    }
  })
  .catch(() => {
    for (const link of links) link.setAttribute("aria-disabled", "true");
  });
