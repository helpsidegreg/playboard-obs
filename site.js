const repo = "gregoirembv/playboard-obs";
const patterns = {
  windows: /windows-x64\.zip$/,
  macos: /macos-universal\.pkg$/,
  flatpak: /\.flatpak$/,
  deb: /x86_64\.deb$/,
  source: /source\.tar\.(gz|xz)$/,
};
const megabytes = (bytes) => `${(bytes / 1048576).toFixed(1)} MB`;

fetch(`https://api.github.com/repos/${repo}/releases/latest`)
  .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
  .then((release) => {
    document.getElementById("version").textContent = `Version ${release.tag_name} · Windows · macOS · Linux`;
    for (const link of document.querySelectorAll("[data-asset]")) {
      const asset = release.assets.find((a) => patterns[link.dataset.asset].test(a.name));
      if (!asset) {
        link.textContent = "Not in this version";
        link.setAttribute("aria-disabled", "true");
        continue;
      }
      link.href = asset.browser_download_url;
      link.textContent = `Download ${release.tag_name}`;
      const size = document.createElement("span");
      size.className = "size";
      size.textContent = `${asset.name} · ${megabytes(asset.size)}`;
      link.after(size);
    }
    const source = release.assets.find((a) => patterns.source.test(a.name));
    if (source) {
      const link = document.createElement("a");
      link.href = source.browser_download_url;
      link.textContent = "Source code of this version";
      document.getElementById("source-link").append(link, ".");
    }
  })
  .catch(() => {
    for (const link of document.querySelectorAll("[data-asset]")) link.setAttribute("aria-disabled", "true");
  });
