import { Image } from "next-sanity/image";
import { PhotoStrip, photoStripImage } from "@/components/PhotoStrip";
import { photoPosition } from "@/lib/photo-position";
import { dataset, projectId } from "@/sanity/env";
import type { EVENT_DETAIL_QUERY_RESULT } from "@/sanity/sanity.types";

/**
 * Entry photo: the photo strip under a detail page's title, from the entry's image in Sanity as
 * uploaded. An entry with no photo shows nothing here, so its page looks finished without one.
 */
type EntryPhotoProps = { image: NonNullable<EVENT_DETAIL_QUERY_RESULT>["image"] };

export function EntryPhoto({ image }: EntryPhotoProps) {
  if (!image?.asset) return null;
  return (
    <PhotoStrip>
      <Image
        {...photoStripImage}
        src={image}
        alt={image.alt ?? ""}
        projectId={projectId}
        dataset={dataset}
        fill
        loading="eager"
        style={{ objectPosition: photoPosition(image.hotspot, image.crop) }}
        placeholder={image.asset.metadata?.lqip ? "blur" : "empty"}
      />
    </PhotoStrip>
  );
}
