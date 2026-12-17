export const BASE_URL = "http://10.177.40.22:5129";

const API_URL = `${BASE_URL}/api/Artifact`;

const formatDate = (isoString) => {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
};

export const getFullMediaUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const cleanPath = path.replace(/^wwwroot[\\/]/i, "").replace(/\\/g, "/");
  return `${BASE_URL}/${cleanPath.replace(/^\/+/, "")}`;
};

async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    console.warn("API bağlantı hatası:", url, err.message);
    throw new Error("Sunucuya bağlanılamadı. Lütfen tekrar dene.");
  } finally {
    clearTimeout(timer);
  }
}
// Backend DTO'sunu ekranların beklediği tek forma çevirir
export const normalizeArtifact = (raw) => {
  if (!raw) return null;
  return {
    ...raw,
    id: raw.id,
    inventoryCode: raw.inventoryCode ?? "İsimsiz",
    createdAtFormatted: formatDate(raw.createdAt),
    svgContent: raw.svgContent ?? null,
    originalPhotoUrl: getFullMediaUrl(
      raw.originalPhotoUrl || raw.originalPhotoPath || raw.photoPath,
    ),
    outerHeightMm: raw.outerHeightMm ?? null,
    rimDiameterMm: raw.rimDiameterMm ?? null,
    maxBellyDiameterMm: raw.maxBellyDiameterMm ?? null,
    baseDiameterMm: raw.baseDiameterMm ?? null,
    innerHeightMm: raw.innerHeightMm ?? null,
    scale: raw.scale ?? "1:2",
  };
};

export function validateFrame(photoUri) {
  return new Promise((resolve, reject) => {
    const uri = photoUri.startsWith("file://")
      ? photoUri
      : `file://${photoUri}`;

    const formData = new FormData();
    formData.append("photo", {
      uri,
      name: "frame.jpg",
      type: "image/jpeg",
    });

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_URL}/validate-frame`);

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          reject(new Error("Geçersiz JSON yanıtı"));
        }
      } else {
        reject(
          new Error(`validate-frame HTTP ${xhr.status}: ${xhr.responseText}`),
        );
      }
    };

    xhr.onerror = () => reject(new Error("validate-frame ağ hatası"));
    xhr.send(formData);
  });
}

async function parseResponse(response) {
  const text = await response.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const message =
      (typeof data === "object" &&
        (data?.message || data?.title || data?.error)) ||
      (typeof data === "string" && data) ||
      `Sunucu hatası (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export async function getArtifacts() {
  const res = await fetchWithTimeout(API_URL, {
    method: "GET",
    headers: { Accept: "application/json" },
  });
  const data = await parseResponse(res);
  const list = Array.isArray(data) ? data : data?.data || [];
  return list.map(normalizeArtifact);
}

export async function getArtifactById(id) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });
  const data = await parseResponse(res);
  return normalizeArtifact(data?.data || data);
}

export async function createArtifact(payload, photo, fieldOfView) {
  const formData = new FormData();

  const uri = photo.uri;
  const filename = photo.fileName || uri.split("/").pop() || "ceramic.jpg";
  const ext = filename.split(".").pop()?.toLowerCase();
  const mimeType =
    photo.mimeType || (ext === "png" ? "image/png" : "image/jpeg");

  // NOT: C# DTO'ndaki IFormFile property adı "Photo" değilse ("Image" veya "File" gibi) burayı değiştir
  formData.append("Photo", {
    uri,
    name: filename,
    type: mimeType,
  });

  formData.append("InventoryCode", payload.inventoryCode);
  formData.append("InnerHeightMm", String(payload.innerHeightMm));
  formData.append("RimThicknessMm", String(payload.rimThicknessMm));
  if (payload.neckThicknessMm != null) {
    formData.append("NeckThicknessMm", String(payload.neckThicknessMm));
  }
  if (payload.bellyThicknessMm != null) {
    formData.append("BellyThicknessMm", String(payload.bellyThicknessMm));
  }
  formData.append("IsFlatBase", String(payload.isFlatBase));

  if (fieldOfView != null) {
    formData.append("FieldOfView", String(fieldOfView));
  }
  // Content-Type header'ını ELLE VERME; fetch multipart boundary'yi kendi ekler
  const res = await fetch(API_URL, {
    method: "POST",
    body: formData,
    headers: {
      Accept: "application/json",
    },
  });

  const data = await parseResponse(res);
  return normalizeArtifact(data?.data || data);
}

export async function deleteArtifact(id) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: { Accept: "application/json" },
  });
  return parseResponse(res);
}
