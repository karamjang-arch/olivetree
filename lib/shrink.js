import sharp from "sharp";
import decodeHeic from "heic-decode";

// 아이폰 원본(HEIC)은 크롬·안드로이드에서 열리지 않고 sharp도 읽지 못하므로 먼저 풀어 준다
const isHeic = (buf) => buf.length > 12 && buf.toString("latin1", 4, 8) === "ftyp" && /^(heic|heix|hevc|heim|heis|mif1|msf1)$/.test(buf.toString("latin1", 8, 12));

// 노션 원본 그림(포스터는 장당 10MB가 넘기도 한다)을 화면에 맞는 크기의 webp로 줄인다.
// gif·svg이거나 줄이다 실패하면 원본을 그대로 돌려준다.
export async function shrink(res, width) {
  const type = res.headers.get("content-type") || "image/jpeg";
  const buf = Buffer.from(await res.arrayBuffer());
  if (/gif|svg/.test(type)) return { body: buf, type };
  try {
    let src;
    if (isHeic(buf)) {
      const { width: w, height: h, data } = await decodeHeic({ buffer: buf });
      src = sharp(Buffer.from(data.buffer, data.byteOffset, data.byteLength), { raw: { width: w, height: h, channels: 4 } }).removeAlpha();
    } else src = sharp(buf, { failOn: "none" }).rotate();
    const out = await src
      .resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    return out.length < buf.length || isHeic(buf) ? { body: out, type: "image/webp" } : { body: buf, type };
  } catch (e) { console.error("shrink", e?.message); return { body: buf, type }; }
}
