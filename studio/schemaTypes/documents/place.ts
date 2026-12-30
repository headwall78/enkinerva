import {defineField, defineType} from 'sanity'
import {PinIcon} from '@sanity/icons/Pin'
import {areaOptions, sharedFields, sharedGroups} from '../shared/shared-fields'

// Coworking, maker spaces, laptop-friendly cafés and event venues (docs/data-model.md,
// "Place"; plan docs/plans/2026-12-19-places.md). Events point here through `venue`,
// groups through `usualPlace`, so a place page can list what happens there.

export const placeKindOptions = [
  {title: 'Coworking', value: 'coworking'},
  {title: 'Maker space', value: 'maker-space'},
  {title: 'Café', value: 'cafe'},
  {title: 'Event venue', value: 'event-venue'},
  {title: 'Library', value: 'library'},
]

// What it costs to spend time there. Not the Free/Paid/Mixed list Event and Group share:
// a place's question is "can I just walk in?", so the options say how.
export const placeCostOptions = [
  {title: 'Free', value: 'free'},
  {title: 'Day pass', value: 'day-pass'},
  {title: 'Membership', value: 'membership'},
  {title: 'Buy something', value: 'buy-something'},
]

export const place = defineType({
  name: 'place',
  type: 'document',
  icon: PinIcon,
  groups: sharedGroups,
  fields: [
    sharedFields.name,
    sharedFields.slug,
    sharedFields.summary,

    defineField({
      name: 'kind',
      type: 'string',
      group: 'content',
      description: 'Subcategory in the explorer. The phone list filters by this.',
      options: {list: placeKindOptions},
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'neighborhood',
      type: 'string',
      group: 'content',
      description: 'e.g. "Marina", "Temescal". Shown under the name in lists.',
    }),

    defineField({
      name: 'address',
      type: 'string',
      group: 'content',
      description: 'Street address. Shown above the map and used for "Get directions".',
    }),

    defineField({
      name: 'location',
      type: 'geopoint',
      group: 'content',
      description:
        'Where the map pin goes. In Google Maps, right-click the spot and click the numbers at the top to copy them: the first is latitude, the second longitude.',
    }),

    sharedFields.image,
    sharedFields.description,

    defineField({
      name: 'cost',
      type: 'string',
      group: 'details',
      description: 'What it takes to spend time there. Shown as the tag in lists.',
      options: {list: placeCostOptions, layout: 'radio', direction: 'horizontal'},
    }),

    defineField({
      name: 'laptopFriendly',
      title: 'Laptop-friendly',
      type: 'boolean',
      group: 'details',
      description: 'Fine to sit and work for a few hours.',
      initialValue: false,
    }),

    defineField({
      name: 'hostsEvents',
      title: 'Hosts events',
      type: 'boolean',
      group: 'details',
      description: 'Talks, meetups or workshops happen here.',
      initialValue: false,
    }),

    defineField({
      name: 'nearestTransit',
      title: 'Nearest transit',
      type: 'string',
      group: 'details',
      description: 'e.g. "16th St Mission BART, 4 min walk".',
    }),

    sharedFields.area,
    sharedFields.topics,
    sharedFields.website,
    sharedFields.featured,
    sharedFields.thanksTo,
    sharedFields.lastChecked,
    sharedFields.sourceNote,
  ],

  orderings: [{title: 'Name, A–Z', name: 'nameAsc', by: [{field: 'name', direction: 'asc'}]}],

  preview: {
    select: {title: 'name', kind: 'kind', neighborhood: 'neighborhood', area: 'area', media: 'image'},
    prepare({title, kind, neighborhood, area, media}) {
      const kindTitle = placeKindOptions.find((option) => option.value === kind)?.title
      const areaTitle = areaOptions.find((option) => option.value === area)?.title
      return {title, subtitle: [kindTitle, neighborhood ?? areaTitle].filter(Boolean).join(' · '), media}
    },
  },
})
