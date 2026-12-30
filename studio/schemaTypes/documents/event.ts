import {defineField, defineType} from 'sanity'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {areaOptions, sharedFields, sharedGroups} from '../shared/shared-fields'

// One-off events, announced well in advance (docs/data-model.md, "Event").
// `venue` points to a Place; `venueText` stays for venues without their own entry.
// `organizer` points to the Group or Company that runs it (one field, two types).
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
      name: 'timeNotAnnounced',
      title: 'Time not announced',
      type: 'boolean',
      group: 'content',
      description:
        'Switch on when only the dates are known. Pick any time above: the site shows just the dates, and lists the event until its last day is over. Switch off once you enter the real time.',
      initialValue: false,
    }),

    defineField({
      name: 'venue',
      type: 'reference',
      group: 'content',
      description: 'The place it happens, if the place has its own entry. Links the event to the place page.',
      to: [{type: 'place'}],
    }),

    defineField({
      name: 'venueText',
      title: 'Venue (text)',
      type: 'string',
      group: 'content',
      description:
        'Venue name when it has no place entry, e.g. "Yerba Buena Center". Ignored when Venue is set.',
    }),

    sharedFields.image,
    sharedFields.description,

    defineField({
      name: 'organizer',
      type: 'reference',
      group: 'details',
      description:
        'The group or company that runs it. Shown on that group or company page as an upcoming event.',
      to: [{type: 'group'}, {type: 'company'}],
    }),

    defineField({
      name: 'ticketUrl',
      title: 'Ticket URL',
      type: 'url',
      group: 'details',
      description: 'Registration or tickets.',
    }),

    sharedFields.angle,
    sharedFields.format,
    sharedFields.cost,

    sharedFields.area,
    sharedFields.topics,
    sharedFields.website,
    sharedFields.featured,
    sharedFields.thanksTo,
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
