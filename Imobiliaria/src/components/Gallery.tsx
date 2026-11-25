/**
 * Galeria de fotos da página do imóvel (Client Component: troca a foto principal ao
 * clicar na miniatura). Sem fotos, mostra a imagem padrão. Fotos de terceiros mostram o
 * crédito (autor/licença) logo abaixo da foto principal.
 */
"use client";

import { useState } from "react";
import { PLACEHOLDER_IMAGE } from "@/components/PropertyCard";
import { PhotoCredit } from "@/components/PhotoCredit";

type Photo = { url: string; alt: string; credit?: string | null; creditUrl?: string | null };

export function Gallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [current, setCurrent] = useState(0);
  const main = photos[current];

  return (
    <div data-testid="gallery" className="grid gap-3">
      <div className="aspect-[4/3] overflow-hidden rounded-card bg-page sm:aspect-[16/10]">
        {/* eslint-disable-next-line @next/next/no-img-element -- URLs do Storage variam por instalação */}
        <img
          data-testid="gallery-main"
          src={main?.url ?? PLACEHOLDER_IMAGE}
          alt={main?.alt ?? `${title} – sem foto`}
          className="h-full w-full object-cover"
        />
      </div>
      <PhotoCredit credit={main?.credit} url={main?.creditUrl} className="-mt-1 text-ink-muted" />
      {photos.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((p, i) => (
            <li key={p.url + i} className="shrink-0">
              <button
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`Foto ${i + 1} de ${photos.length}`}
                aria-current={i === current}
                className={`press block h-16 w-24 overflow-hidden rounded-control ring-2 ring-offset-2 ring-offset-page ${
                  i === current ? "ring-brand" : "ring-transparent opacity-75 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- miniatura */}
                <img src={p.url} alt="" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
