export const web = ["https://*/*", "http://*/*"];
export function pattern(url = "") {
  if (!/^https?:\/\//.test(url)) return "";
  const u = new URL(url);
  return u.hostname === "chromewebstore.google.com"
    ? ""
    : u.protocol + "//" + u.hostname + "/*";
}
export async function grants() {
  return (
    (await chrome.permissions.getAll()).origins?.filter((x) =>
      /^https?:/.test(x),
    ) ?? []
  );
}
export function covers(origins: string[], site: string) {
  return (
    !!site &&
    (origins.includes(site) || origins.includes(site.split("//")[0] + "//*/*"))
  );
}
