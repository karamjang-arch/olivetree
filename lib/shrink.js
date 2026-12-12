import sharp from "sharp";

// 노션 원본 그림(포스터는 장당 10MB가 넘기도 한다)을 화면에 맞는 크기의 webp로 줄인다.
// gif·svg이거나 줄이다 실패하면 원본을 그대로 돌려준다.
export async function shrink(res, width) {
  const type = res.headers.get("content-type") || "image/jpeg";
  const buf = Buffer.from(await res.arrayBuffer());
  if (/gif|svg/.test(type)) return { body: buf, type };
  try {
    const out = await sharp(buf, { failOn: "none" }).rotate()
      .resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    return out.length < buf.length ? { body: out, type: "image/webp" } : { body: buf, type };
  } catch { return { body: buf, type }; }
}
