import {defineArrayMember, defineField} from 'sanity'

// Fields every content collection has (docs/data-model.md, "Shared fields").
// Same names on Event, Group, Place, Company and Resource, so search and topic pages
// can filter across types. Exported one by one so each type can order them.

export const areaOptions = [
  {title: 'SF', value: 'sf'},
  {title: 'East Bay', value: 'east-bay'},
  {title: 'Peninsula', value: 'peninsula'},
  {title: 'South Bay', value: 'south-bay'},
  {title: 'North Bay', value: 'north-bay'},
  {title: 'Online', value: 'online'},
]

export const sharedFields = {
  name: defineField({
    name: 'name',
    type: 'string',
    group: 'content',
    validation: (rule) => rule.required(),
  }),

  slug: defineField({
    name: 'slug',
    type: 'slug',
    group: 'content',
    description: 'The item page URL. Generate it from the name.',
    options: {source: 'name', maxLength: 96},
    validation: (rule) => rule.required(),
  }),

  summary: defineField({
    name: 'summary',
    type: 'string',
    group: 'content',
    description: 'One line shown in lists.',
    validation: (rule) => rule.max(160).warning('Keep it to one line (160 characters).'),
  }),

  description: defineField({
    name: 'description',
    type: 'array',
    group: 'content',
    description: 'Shown on the item page and when a row is expanded.',
    of: [defineArrayMember({type: 'block'})],
  }),

  area: defineField({
    name: 'area',
    type: 'string',
    group: 'details',
    options: {list: areaOptions},
  }),

  topics: defineField({
    name: 'topics',
    type: 'array',
    group: 'details',
    description: 'The one filter that works across every content type.',
    of: [defineArrayMember({type: 'reference', to: [{type: 'topic'}]})],
    validation: (rule) => rule.unique(),
  }),

  website: defineField({
    name: 'website',
    type: 'url',
    group: 'details',
  }),

  image: defineField({
    name: 'image',
    type: 'image',
    group: 'content',
    options: {hotspot: true},
    fields: [
      defineField({
        name: 'alt',
        title: 'Alternative text',
        type: 'string',
        description: 'What the image shows, for screen readers.',
        validation: (rule) =>
          rule.custom((alt, context) => {
            const image = context.parent as {asset?: unknown} | undefined
            return image?.asset && !alt ? 'Alt text is required.' : true
          }),
      }),
    ],
  }),

  featured: defineField({
    name: 'featured',
    type: 'boolean',
    group: 'details',
    description: 'Pin to the top of lists.',
    initialValue: false,
  }),

  lastChecked: defineField({
    name: 'lastChecked',
    type: 'date',
    group: 'internal',
    description: 'When you last checked this by hand. Shown publicly as "Checked Dec 2026".',
    initialValue: () => new Date().toISOString().slice(0, 10),
  }),

  sourceNote: defineField({
    name: 'sourceNote',
    type: 'string',
    group: 'internal',
    description: 'Where the information came from. Not shown on the site.',
  }),
}

// Editor tabs shared by every content type.
export const sharedGroups = [
  {name: 'content', title: 'Content', default: true},
  {name: 'details', title: 'Details'},
  {name: 'internal', title: 'Internal'},
]
