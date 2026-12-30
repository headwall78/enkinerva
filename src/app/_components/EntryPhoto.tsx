import { Image } from "next-sanity/image";
import { HalftonePhoto } from "@/components/HalftonePhoto";
import { photoPosition } from "@/lib/photo-position";
import { dataset, projectId } from "@/sanity/env";
import type { EVENT_DETAIL_QUERY_RESULT } from "@/sanity/sanity.types";

/**
 * Entry photo: the strip under a detail page's title, as a line halftone. Wide on desktop so the
 * facts stay on the first screen; 16:9 on phones, where a strip would be a sliver. An entry with
 * no photo shows nothing here, so its page looks finished without one.
 *
 * Photos come from Sanity as uploaded. The lift (more contrast, a little lighter) stands in for
 * preparing each one by hand: without it, hazy or dark photos print as an even grey.
 */
type EntryPhotoProps = { image: NonNullable<EVENT_DETAIL_QUERY_RESULT>["image"] };

export function EntryPhoto({ image }: EntryPhotoProps) {
  if (!image?.asset) return null;
  return (
    <div className="relative aspect-video overflow-hidden border-default border-border-primary @xl:aspect-[21/9]">
      <HalftonePhoto>
        <Image
          src={image}
          alt={image.alt ?? ""}
          projectId={projectId}
          dataset={dataset}
          fill
          sizes="(min-width: 64rem) 58rem, 100vw"
          loading="eager"
          className="object-cover brightness-115 contrast-130 grayscale"
          style={{ objectPosition: photoPosition(image.hotspot, image.crop) }}
          placeholder={image.asset.metadata?.lqip ? "blur" : "empty"}
        />
      </HalftonePhoto>
    </div>
  );
}
