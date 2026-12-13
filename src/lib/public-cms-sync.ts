const CHANNEL_NAME = "janta-public-cms-sync";

export function announcePublicCmsChange() {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(CHANNEL_NAME);
  channel.postMessage({ type: "cms-updated" });
  channel.close();
}

export function subscribeToPublicCmsChanges(onChange: () => void): () => void {
  if (typeof BroadcastChannel === "undefined") return () => {};

  const channel = new BroadcastChannel(CHANNEL_NAME);
  const handleMessage = (event: MessageEvent<unknown>) => {
    const data: unknown = event.data;
    if (typeof data === "object" && data !== null && "type" in data && data.type === "cms-updated") {
      onChange();
    }
  };
  channel.addEventListener("message", handleMessage);

  return () => {
    channel.removeEventListener("message", handleMessage);
    channel.close();
  };
}
