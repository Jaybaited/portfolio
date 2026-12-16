import Image from "next/image";
import type { Project } from "@/lib/content";

/** A project screenshot with browser chrome cropped out. */
export function Shot({
  image,
  sizes,
  className = "",
}: {
  image: NonNullable<Project["image"]>;
  sizes: string;
  className?: string;
}) {
  const crop = image.cropTop ?? 0;
  const visibleH = image.h - crop;
  const visibleW = image.w - (image.cropRight ?? 0);
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ aspectRatio: `${visibleW} / ${visibleH}` }}>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.w}
        height={image.h}
        sizes={sizes}
        className="absolute left-0 w-full max-w-none transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        style={{ top: `-${(crop / visibleH) * 100}%`, width: `${100 * image.w / visibleW}%`, height: "auto" }}
      />
    </div>
  );
}
