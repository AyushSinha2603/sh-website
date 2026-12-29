"use client";
import Image from "next/image";
import { useRef, useState } from "react";

export default function Albums({ albums }) {
  const box = useRef(null);
  const [album, setAlbum] = useState(null);
  const [index, setIndex] = useState(0);
  const open = (a) => { setAlbum(a); setIndex(0); box.current.showModal(); };
  const go = (step) => setIndex((i) => (i + step + album.photos.length) % album.photos.length);
  return (
    <>
      <ul className="albums">
        {albums.map((a, i) => (
          <li key={a.title} style={{ "--tilt": `${[-1.6, 1.2, -0.8][i % 3]}deg` }}>
            <button type="button" onClick={() => open(a)}>
              <Image src={a.cover} alt="" width={1280} height={808} sizes="(max-width: 700px) 92vw, 400px" />
              <strong>{a.title}</strong><small>{a.date}, {a.photos.length} {a.photos.length === 1 ? "photo" : "photos"}</small>
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={box} className="viewer" aria-label={album ? `Photos from ${album.title}` : "Photos"} onClick={(e) => e.target === box.current && box.current.close()} onKeyDown={(e) => { if (album && e.key === "ArrowRight") go(1); if (album && e.key === "ArrowLeft") go(-1); }}>
        {album && (
          <>
            <div className="viewer-photo">
              <span aria-hidden="true">Loading</span>
              <Image key={album.photos[index]} src={album.photos[index]} alt={`${album.title}, photo ${index + 1}`} fill sizes="92vw" loading="eager" />
              {/* The next one is fetched early, so it is there at once. */}
              {album.photos.length > 1 && <Image key={`next-${index}`} className="next" src={album.photos[(index + 1) % album.photos.length]} alt="" fill sizes="92vw" loading="eager" />}
            </div>
            <div className="viewer-keys">
              {album.photos.length > 1 && <button type="button" className="button small quiet" onClick={() => go(-1)}>Back</button>}
              <span>{album.title}, {index + 1} of {album.photos.length}</span>
              {album.photos.length > 1 && <button type="button" className="button small quiet" onClick={() => go(1)}>Next</button>}
              <button type="button" className="button small" onClick={() => box.current.close()}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
