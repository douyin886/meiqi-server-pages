const MEIQI_CHANNELS = ["微信", "QQ", "浏览器", "抖音", "微博"];

function parseSingleCard(text) {
  const lines = String(text || "").replaceAll(" ", "\n").split("\n");
  for (const line of lines) {
    const item = line.trim();
    if (item.length >= 10 && item.includes("-")) return item;
  }
  return "";
}

function parseMultiCards(text) {
  const result = [];
  String(text || "").replaceAll(" ", "\n").split("\n").forEach(line => {
    const item = line.trim();
    if (
      item &&
      item.length > 10 &&
      !/^[0-9.,-/:]+$/.test(item) &&
      !/^http+/.test(item) &&
      item.includes("-")
    ) {
      result.push(item);
    }
  });
  return result.join("\n");
}

function channelLabel(codeType) {
  return MEIQI_CHANNELS[Number(codeType)] || "未知";
}

function getChannelTip(codeType) {
  return `当前是【${channelLabel(codeType)}码】,请对应打粉渠道`;
}

async function meiqiRequest(path, data, method = "POST") {
  const options = {
    method,
    headers: { "Content-Type": "application/json;charset=utf-8" }
  };
  if (method !== "GET" && data !== undefined) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(path, options);
  const payload = await response.json();
  return payload;
}

async function getQrCode(payload) {
  return meiqiRequest("/api/query/get-code", payload);
}

async function resetQrCode(payload) {
  return meiqiRequest("/api/query/reset-code", payload);
}

async function resetQrCodeOther(payload) {
  return meiqiRequest("/api/query/reset-code-other", payload);
}

async function batchChange(payload) {
  return meiqiRequest("/api/query/batch-change", payload);
}

async function getCount(payload) {
  return meiqiRequest("/api/query/get-count", payload);
}

async function getResHost() {
  return meiqiRequest("/api/common/resHost", undefined, "GET");
}

function showToast(el, text, isError = false) {
  if (!el) return;
  el.style.display = "block";
  el.className = `mq-toast ${isError ? "is-error" : "is-ok"}`;
  el.textContent = text;
}

function setLoading(mask, visible) {
  if (mask) mask.classList.toggle("is-visible", visible);
}

async function copyText(text) {
  await navigator.clipboard.writeText(text);
}

async function drawQr(canvas, url, logoUrl, size = 360) {
  await QRCode.toCanvas(canvas, url, { width: size, margin: 2, color: { dark: "#000", light: "#fff" } });
  if (!logoUrl) return;

  const ctx = canvas.getContext("2d");
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = logoUrl;
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
  });
  const logoSize = Math.round(size * 0.18);
  const x = (size - logoSize) / 2;
  const y = (size - logoSize) / 2;
  ctx.drawImage(img, x, y, logoSize, logoSize);
}

function buildHeaderDates() {
  const dates = [];
  const now = new Date();
  for (let i = 0; i < 7; i += 1) {
    const day = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const month = String(day.getMonth() + 1).padStart(2, "0");
    const date = String(day.getDate()).padStart(2, "0");
    dates.push(`${month}-${date}`);
  }
  return dates;
}
