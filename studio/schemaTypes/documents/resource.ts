import {defineArrayMember, defineField, defineType} from 'sanity'
import {BookIcon} from '@sanity/icons/Book'
import {sharedFields, sharedGroups} from '../shared/shared-fields'

// Tools to use and things to read (docs/data-model.md, "Resource"; plan
// docs/plans/2026-12-23-resources.md). Not limited to the Bay Area. A field note is Roy
// saying he tried something, so it always carries the date he tested it.

// The site groups these seven under six headings: tools and libraries share one.
export const resourceKindOptions = [
  {title: 'Tool', value: 'tool'},
  {title: 'Library or framework', value: 'library'},
  {title: 'Article or guide', value: 'article'},
  {title: 'Course', value: 'course'},
  {title: 'Newsletter', value: 'newsletter'},
  {title: 'Podcast or video', value: 'podcast-video'},
  {title: 'Book', value: 'book'},
]

export const resourcePricingOptions = [
  {title: 'Free', value: 'free'},
  {title: 'Free tier', value: 'free-tier'},
  {title: 'Paid', value: 'paid'},
  {title: 'Open source', value: 'open-source'},
]

export const resource = defineType({
  name: 'resource',
  type: 'document',
  icon: BookIcon,
  groups: sharedGroups,
  fields: [
    sharedFields.name,
    sharedFields.slug,
    sharedFields.summary,

    defineField({
      name: 'kind',
      type: 'string',
      group: 'content',
      description: 'Sets the heading it appears under. Tools and libraries share one heading.',
      options: {list: resourceKindOptions},
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'detail',
      type: 'string',
      group: 'content',
      description: 'A few words shown in list rows, e.g. "12 min read", "Browser extension", "Weekly".',
      validation: (rule) => rule.max(40).warning('Keep it to a few words (40 characters).'),
    }),

    sharedFields.image,
    sharedFields.description,

    defineField({
      name: 'testedNote',
      title: 'Field note',
      type: 'text',
      rows: 4,
      group: 'content',
      description:
        'Your own note, highlighted on the page. Only for things you have used yourself. Leave empty if you have not.',
    }),

    defineField({
      name: 'testedOn',
      type: 'date',
      group: 'content',
      description: 'When you tried it. Shown as "Tested Dec 2026". Required when there is a field note.',
      validation: (rule) =>
        rule.custom((testedOn, context) =>
          context.document?.testedNote && !testedOn ? 'Add the date you tested it.' : true,
        ),
    }),

    defineField({
      name: 'resourceUrl',
      title: 'Resource URL',
      type: 'url',
      group: 'details',
      description: 'The article, tool or course itself. The "Open resource" button.',
      validation: (rule) => rule.required(),
    }),

    defineField({
      ...sharedFields.website,
      description: 'The maker\'s own site, if it is different from the resource. The "Website" button.',
    }),

    defineField({
      name: 'pricing',
      type: 'string',
      group: 'details',
      options: {list: resourcePricingOptions, layout: 'radio', direction: 'horizontal'},
    }),

    sharedFields.angle,

    defineField({
      name: 'author',
      type: 'string',
      group: 'details',
      description: 'The person or organization behind it.',
    }),

    defineField({
      name: 'authorNote',
      type: 'string',
      group: 'details',
      description: 'One line for the author card, e.g. "Writes about design engineering".',
    }),

    defineField({
      name: 'worksWith',
      type: 'array',
      group: 'details',
      description: 'Tools and frameworks it is for. The same entries companies use for their site stack.',
      of: [defineArrayMember({type: 'reference', to: [{type: 'stack'}]})],
      validation: (rule) => rule.unique(),
    }),

    defineField({
      name: 'worksWithNote',
      type: 'string',
      group: 'details',
      description: 'One line for the stack card, e.g. "Variables, CSS custom properties, Tailwind v4".',
    }),

    defineField({
      ...sharedFields.area,
      description: 'Leave empty unless it is specific to the Bay Area.',
    }),

    sharedFields.topics,
    sharedFields.featured,
    sharedFields.thanksTo,
    sharedFields.lastChecked,
    sharedFields.sourceNote,
  ],

  orderings: [{title: 'Name, A–Z', name: 'nameAsc', by: [{field: 'name', direction: 'asc'}]}],

  preview: {
    select: {title: 'name', kind: 'kind', detail: 'detail', media: 'image'},
    prepare({title, kind, detail, media}) {
      const kindTitle = resourceKindOptions.find((option) => option.value === kind)?.title
      return {title, subtitle: [kindTitle, detail].filter(Boolean).join(' · '), media}
    },
  },
})
