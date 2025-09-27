export async function sendMessage(text, options = {}) {
  const { timeoutMs = 8000, retries = 0 } = options;

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);


  // it is just dummy for now
  try {
    const res = await fetch("/hello", {
      method: "POST",
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });
    await new Promise((r) => setTimeout(r, 400 + Math.random() * 400));
    clearTimeout(id);
    return { text: `AI Assistant : ${text}` };
  } catch (err) {
    clearTimeout(id);
    if (retries > 0) {
      return sendMessage(text, { timeoutMs, retries: retries - 1 });
    }
    throw err;
  }
}

export default { sendMessage };
