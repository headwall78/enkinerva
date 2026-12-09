import {defineField, defineType} from 'sanity'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {areaOptions, sharedFields, sharedGroups} from '../shared/shared-fields'

// Big one-off events, announced well in advance (docs/data-model.md, "Event").
// Not yet here: `venue` (→ place) and `organizer` (→ group or company). They are added
// when those types exist; until then `venueText` holds the venue.
export const event = defineType({
  name: 'event',
  type: 'document',
  icon: CalendarIcon,
  groups: sharedGroups,
  fields: [
    sharedFields.name,
    sharedFields.slug,
    sharedFields.summary,

    defineField({
      name: 'kind',
      type: 'string',
      group: 'content',
      description: 'Subcategory in the explorer.',
      options: {
        list: [
          {title: 'Conference', value: 'conference'},
          {title: 'Design week or festival', value: 'design-week'},
          {title: 'Talk', value: 'talk'},
          {title: 'Workshop', value: 'workshop'},
          {title: 'Hackathon', value: 'hackathon'},
          {title: 'Exhibition', value: 'exhibition'},
        ],
      },
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'startDate',
      type: 'datetime',
      group: 'content',
      description: 'Lists sort by this.',
      options: {timeStep: 15},
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'endDate',
      type: 'datetime',
      group: 'content',
      description: 'Multi-day events only. The event drops off the list once this has passed.',
      options: {timeStep: 15},
      validation: (rule) => rule.min(rule.valueOfField('startDate')),
    }),

    defineField({
      name: 'venueText',
      title: 'Venue',
      type: 'string',
      group: 'content',
      description: 'Venue name, e.g. "Yerba Buena Center".',
    }),

    sharedFields.image,
    sharedFields.description,

    defineField({
      name: 'ticketUrl',
      title: 'Ticket URL',
      type: 'url',
      group: 'details',
      description: 'Registration or tickets.',
    }),

    defineField({
      name: 'angle',
      type: 'string',
      group: 'details',
      options: {
        list: [
          {title: 'Design-leaning', value: 'design'},
          {title: 'Build-leaning', value: 'build'},
          {title: 'Both', value: 'both'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),

    defineField({
      name: 'format',
      type: 'string',
      group: 'details',
      options: {
        list: [
          {title: 'In person', value: 'in-person'},
          {title: 'Online', value: 'online'},
          {title: 'Hybrid', value: 'hybrid'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),

    defineField({
      name: 'cost',
      type: 'string',
      group: 'details',
      options: {
        list: [
          {title: 'Free', value: 'free'},
          {title: 'Paid', value: 'paid'},
          {title: 'Mixed', value: 'mixed'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),

    sharedFields.area,
    sharedFields.topics,
    sharedFields.website,
    sharedFields.featured,
    sharedFields.lastChecked,
    sharedFields.sourceNote,
  ],

  orderings: [
    {
      title: 'Start date, soonest first',
      name: 'startDateAsc',
      by: [{field: 'startDate', direction: 'asc'}],
    },
  ],

  preview: {
    select: {title: 'name', startDate: 'startDate', area: 'area', media: 'image'},
    prepare({title, startDate, area, media}) {
      const date = startDate
        ? new Date(startDate).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'})
        : 'No date'
      const areaTitle = areaOptions.find((option) => option.value === area)?.title
      return {title, subtitle: [date, areaTitle].filter(Boolean).join(' · '), media}
    },
  },
})
