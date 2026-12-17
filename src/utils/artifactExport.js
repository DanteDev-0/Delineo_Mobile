import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import * as Print from "expo-print";

const sanitizeFileName = (name) =>
  (name || "delineo-cizim")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "") || "delineo-cizim";

const cleanSvgForExport = (svgContent) =>
  svgContent.replace(/\s*vector-effect="non-scaling-stroke"/g, "");

const buildA4PrintHtml = (svgContent, title) => `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 210mm;
      height: 297mm;
      background: #ffffff;
      overflow: hidden;
    }
    svg {
      display: block;
      width: 210mm;
      height: 297mm;
    }
  </style>
</head>
<body>
  ${cleanSvgForExport(svgContent)}
</body>
</html>`;

async function writeCacheFile(fileName, content) {
  // Expo SDK 54+ yeni File/Paths API'si varsa onu, yoksa klasik API'yi kullan
  if (FileSystem.File && FileSystem.Paths) {
    const file = new FileSystem.File(FileSystem.Paths.cache, fileName);
    if (file.exists) {
      file.delete();
    }
    file.write(content);
    return file.uri;
  }

  const uri = `${FileSystem.cacheDirectory}${fileName}`;
  await FileSystem.writeAsStringAsync(uri, content, {
    encoding: FileSystem.EncodingType?.UTF8 ?? "utf8",
  });
  return uri;
}

/** Ham .svg dosyasını yazar ve paylaşım/kaydetme menüsünü açar */
export async function exportArtifactSvg(artifact) {
  if (!artifact?.svgContent) {
    throw new Error("Dışa aktarılacak SVG çizimi bulunamadı.");
  }

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error("Bu cihazda dosya paylaşımı desteklenmiyor.");
  }

  const fileName = `${sanitizeFileName(artifact.inventoryCode)}.svg`;
  const fileUri = await writeCacheFile(
    fileName,
    cleanSvgForExport(artifact.svgContent),
  );

  await Sharing.shareAsync(fileUri, {
    mimeType: "image/svg+xml",
    dialogTitle: `${artifact.inventoryCode} - SVG Kaydet / Paylaş`,
    UTI: "public.svg-image",
  });
}

/** Sistem A4 yazdırma ekranını açar (doğrudan yazıcı veya PDF olarak kaydet) */
export async function printArtifactA4(artifact) {
  if (!artifact?.svgContent) {
    throw new Error("Yazdırılacak SVG çizimi bulunamadı.");
  }

  const html = buildA4PrintHtml(
    artifact.svgContent,
    artifact.inventoryCode || "Delineo Teknik Çizim",
  );

  await Print.printAsync({ html });
}

/** A4 boyutunda PDF üretir ve doğrudan paylaşım menüsünü açar */
export async function shareArtifactPdf(artifact) {
  if (!artifact?.svgContent) {
    throw new Error("Paylaşılacak SVG çizimi bulunamadı.");
  }

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error("Bu cihazda dosya paylaşımı desteklenmiyor.");
  }

  const html = buildA4PrintHtml(
    artifact.svgContent,
    artifact.inventoryCode || "Delineo Teknik Çizim",
  );

  // 595 x 842 pt = tam A4 (210mm x 297mm @ 72dpi)
  const { uri } = await Print.printToFileAsync({
    html,
    width: 595,
    height: 842,
  });

  await Sharing.shareAsync(uri, {
    mimeType: "application/pdf",
    dialogTitle: `${artifact.inventoryCode} - A4 PDF Paylaş`,
    UTI: "com.adobe.pdf",
  });
}
