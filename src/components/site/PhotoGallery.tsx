import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

type Photo = { id: string; image_url: string; caption: string | null };

export function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [active, setActive] = useState<number | null>(null);
  const selected = active === null ? undefined : photos[active];
  function move(offset: number) {
    setActive((current) => current === null ? null : (current + offset + photos.length) % photos.length);
  }
  return (
    <>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {photos.map((photo, index) => (
          <figure key={photo.id} className="group min-w-0">
            <button
              type="button"
              aria-label={`Agrandir : ${photo.caption ?? "photo"}`}
              onClick={() => setActive(index)}
              className="relative block w-full cursor-pointer overflow-hidden border border-[#16130F]/14 bg-[#FAF6EE] p-2 text-left transition-all duration-300 hover:border-[#6E5A35] hover:shadow-elevated"
            >
              <div className="relative overflow-hidden bg-[#E4D8C6]">
                <img
                  src={photo.image_url}
                  alt={photo.caption ?? "Photo du moniteur"}
                  loading="lazy"
                  width={1536}
                  height={1024}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
                <span className="absolute right-2.5 top-2.5 grid size-8 place-items-center bg-[#16130F]/80 text-[#F2ECE1] opacity-0 transition-opacity group-hover:opacity-100">
                  <Expand className="size-3.5" />
                </span>
              </div>
            </button>
            {photo.caption && (
              <figcaption className="mt-2 truncate font-mono text-[11px] uppercase tracking-[0.06em] text-[#54504A]">
                {photo.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      <Dialog open={selected !== undefined} onOpenChange={(open) => { if (!open) setActive(null); }}>
        <DialogContent className="max-w-4xl border-[#F2ECE1]/15 bg-[#16130F] p-5 text-[#F2ECE1]">
          <DialogTitle className="pr-8 font-display text-lg font-extrabold uppercase tracking-[-0.02em] text-[#F2ECE1]">
            {selected?.caption ?? "Galerie du moniteur"}
          </DialogTitle>
          <DialogDescription className="sr-only">Photographie agrandie</DialogDescription>
          {selected && (
            <div className="overflow-hidden border border-[#F2ECE1]/12 bg-[#23201B]">
              <img
                src={selected.image_url}
                alt={selected.caption ?? "Photo du moniteur"}
                width={1536}
                height={1024}
                className="max-h-[65vh] w-full object-contain"
              />
            </div>
          )}
          {photos.length > 1 && (
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="glass"
                size="icon"
                aria-label="Photo précédente"
                onClick={() => move(-1)}
              >
                <ChevronLeft />
              </Button>
              <span className="font-mono text-xs uppercase tracking-[0.09em] text-[#A88A4E]">
                [ {String((active ?? 0) + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")} ]
              </span>
              <Button
                variant="glass"
                size="icon"
                aria-label="Photo suivante"
                onClick={() => move(1)}
              >
                <ChevronRight />
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
