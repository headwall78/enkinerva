import type {StructureResolver} from 'sanity/structure'
import {EnvelopeIcon} from '@sanity/icons/Envelope'

const newestFirst = [{field: 'submittedAt', direction: 'desc' as const}]

// The Studio's sidebar: submissions first, since they need an answer, then the content types.
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .id('submissions')
        .title('Submissions')
        .icon(EnvelopeIcon)
        .child(
          S.list()
            .title('Submissions')
            .items([
              S.listItem()
                .id('new')
                .title('New')
                .child(
                  S.documentTypeList('submission')
                    .title('New')
                    .apiVersion('2026-12-01')
                    .filter('_type == "submission" && status == "new"')
                    .defaultOrdering(newestFirst),
                ),
              S.listItem()
                .id('all')
                .title('All')
                .child(S.documentTypeList('submission').title('All').defaultOrdering(newestFirst)),
            ]),
        ),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => item.getId() !== 'submission'),
    ])
