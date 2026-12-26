// The smallest MP4 there is: one film, no sound. Takes what the browser's encoder gives (H.264) and wraps it, so nothing has to be uploaded or installed.
const bytes = (...p) => { const a = p.map((x) => (typeof x === "string" ? Uint8Array.from(x, (c) => c.charCodeAt(0)) : x instanceof Uint8Array ? x : Uint8Array.from(x))), out = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of a) { out.set(x, o); o += x.length; } return out; };
const u32 = (...v) => v.flatMap((n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]), u16 = (...v) => v.flatMap((n) => [(n >>> 8) & 255, n & 255]), box = (name, ...p) => { const d = bytes(...p); return bytes(u32(d.length + 8), name, d); }, full = (name, flags, ...p) => box(name, u32(flags), ...p);
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000), CODE = { bt709: 1, bt470bg: 5, smpte170m: 6, "iec61966-2-1": 13, rgb: 0, "bt2020-ncl": 9 };
/** frames: [{ data: Uint8Array, key: boolean }], one after the other at fps. avcC: how to read them, from the encoder. space: its colours. */
export function mp4({ width: w, height: h, fps, avcC, frames, space }) {
  const n = frames.length, tick = 1000, scale = fps * tick, long = n * tick, ms = Math.round(n / fps * 1000), sizes = frames.map((f) => f.data.length), keys = frames.flatMap((f, i) => (f.key ? [i + 1] : []));
  const colr = space?.matrix ? box("colr", "nclx", u16(CODE[space.primaries] ?? 1, CODE[space.transfer] ?? 1, CODE[space.matrix] ?? 1), [space.fullRange ? 128 : 0]) : [];
  const head = (at) => box("moov",
    full("mvhd", 0, u32(0, 0, 1000, ms, 0x10000), u16(0x100, 0), u32(0, 0), MATRIX, u32(0, 0, 0, 0, 0, 0, 2)),
    box("trak", full("tkhd", 3, u32(0, 0, 1, 0, ms, 0, 0), u16(0, 0, 0, 0), MATRIX, u32(w * 65536, h * 65536)),
      box("mdia", full("mdhd", 0, u32(0, 0, scale, long), u16(0x55c4, 0)), full("hdlr", 0, u32(0), "vide", u32(0, 0, 0), "stargotchi\0"),
        box("minf", full("vmhd", 1, u16(0, 0, 0, 0)), box("dinf", full("dref", 0, u32(1), full("url ", 1))),
          box("stbl",
            full("stsd", 0, u32(1), box("avc1", [0, 0, 0, 0, 0, 0], u16(1), new Uint8Array(16), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), new Uint8Array(32), u16(24, 0xffff), box("avcC", avcC), colr)),
            full("stts", 0, u32(1, n, tick)), full("stss", 0, u32(keys.length, ...keys)), full("stsc", 0, u32(1, 1, n, 1)), full("stsz", 0, u32(0, n, ...sizes)), full("stco", 0, u32(1, at)))))));
  const type = box("ftyp", "isom", u32(512), "isomiso2avc1mp41"), at = type.length + head(0).length + 8;
  return new Blob([type, head(at), bytes(u32(sizes.reduce((a, b) => a + b, 8)), "mdat"), ...frames.map((f) => f.data)], { type: "video/mp4" });
}
