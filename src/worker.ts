import { transact, type Command } from "./ledger";
import { protocol, validRequest } from "./protocol";
import { grants, covers, pattern } from "./access";

async function broadcast(op: string) {
  const tabs = await chrome.tabs.query({});
  await Promise.allSettled(
    tabs
      .filter((t) => t.id)
      .map((t) =>
        chrome.tabs.sendMessage(t.id!, { op, protocol }, { frameId: 0 }),
      ),
  );
}
async function register() {
  const matches = await grants();
  const id = "travel";
  const [old] = await chrome.scripting.getRegisteredContentScripts({
    ids: [id],
  });
  if (!matches.length) {
    if (old) await chrome.scripting.unregisterContentScripts({ ids: [id] });
  } else {
    const config = { id, matches, js: ["collector.js"] };
    if (old) await chrome.scripting.updateContentScripts([config]);
    else await chrome.scripting.registerContentScripts([config]);
  }
  await broadcast("refresh");
}
let queue = Promise.resolve();
function reconcile() {
  queue = queue.catch(() => {}).then(register);
  return queue;
}
chrome.runtime.onInstalled.addListener(() => void reconcile());
chrome.runtime.onStartup.addListener(() => void reconcile());
chrome.permissions.onAdded.addListener(() => void reconcile());
chrome.permissions.onRemoved.addListener(() => void reconcile());

async function handle(
  cmd: Command | { op: "register" },
  sender: chrome.runtime.MessageSender,
) {
  if (sender.id !== chrome.runtime.id) return { denied: true };
  if (sender.url === chrome.runtime.getURL("popup.html")) {
    if (cmd.op === "register") {
      await reconcile();
      return { ok: true };
    }
    if (cmd.op === "travel" || cmd.op === "hello") return { denied: true };
    const response = await transact(cmd);
    if (["pause", "clear", "effects"].includes(cmd.op))
      await broadcast("refresh");
    return response;
  }
  if (
    (cmd.op !== "hello" && cmd.op !== "travel") ||
    sender.frameId !== 0 ||
    !sender.tab ||
    !sender.documentId ||
    !covers(await grants(), pattern(sender.url))
  )
    return { denied: true };
  const response = await transact(cmd, sender.documentId);
  if (cmd.op === "travel")
    void chrome.runtime
      .sendMessage({ op: "changed", protocol })
      .catch(() => {});
  return response;
}
chrome.runtime.onMessage.addListener((cmd, sender, reply) => {
  if (!validRequest(cmd)) {
    reply({ denied: true });
    return false;
  }
  handle(cmd, sender).then(reply, () => reply({ error: true }));
  return true;
});
