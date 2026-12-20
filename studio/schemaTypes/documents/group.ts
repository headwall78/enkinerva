import {defineField, defineType} from 'sanity'
import {UsersIcon} from '@sanity/icons/Users'
import {areaOptions, sharedFields, sharedGroups} from '../shared/shared-fields'

// Recurring meetups, talk series and communities (docs/data-model.md, "Group";
// plan docs/plans/2026-12-19-groups.md). Not yet here: `usualPlace` (→ place), added when
// Places exist; until then `usualPlaceText` holds where the group usually meets.

export const groupKindOptions = [
  {title: 'Meetup', value: 'meetup'},
  {title: 'Talk series', value: 'talk-series'},
  {title: 'Workshop series', value: 'workshop-series'},
  {title: 'Online community', value: 'online-community'},
  {title: 'Conference', value: 'conference'},
]

export const frequencyOptions = [
  {title: 'Weekly', value: 'weekly'},
  {title: 'Every other week', value: 'every-other-week'},
  {title: 'Monthly', value: 'monthly'},
  {title: 'Quarterly', value: 'quarterly'},
  {title: 'Yearly', value: 'yearly'},
  {title: 'Irregular', value: 'irregular'},
  {title: 'Always on', value: 'always-on'},
]

export const group = defineType({
  name: 'group',
  type: 'document',
  icon: UsersIcon,
  groups: sharedGroups,
  fields: [
    sharedFields.name,
    sharedFields.slug,
    sharedFields.summary,

    defineField({
      name: 'kind',
      type: 'string',
      group: 'content',
      description: 'Subcategory in the explorer. The list is grouped by this.',
      options: {list: groupKindOptions},
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'frequency',
      type: 'string',
      group: 'content',
      description: 'How often it meets. Shown in lists and on the group page.',
      options: {list: frequencyOptions},
    }),

    defineField({
      name: 'usualPlaceText',
      title: 'Usually meets',
      type: 'string',
      group: 'content',
      description: 'Where it usually meets, e.g. "Fort Mason Center". Leave empty for online groups.',
    }),

    sharedFields.image,
    sharedFields.description,

    defineField({
      name: 'joinUrl',
      title: 'Join URL',
      type: 'url',
      group: 'details',
      description: 'Slack or Discord invite, Luma or Meetup page. The "Join the group" button.',
    }),

    defineField({
      name: 'calendarFeedUrl',
      title: 'Calendar feed URL',
      type: 'url',
      group: 'details',
      description:
        'The public calendar (.ics) feed. The site reads the next meetup from it every hour, and the "Subscribe to calendar" button links to it. Leave empty if there is none.',
      validation: (rule) => rule.uri({scheme: ['http', 'https', 'webcal']}),
    }),

    sharedFields.angle,
    sharedFields.format,
    sharedFields.cost,
    sharedFields.area,
    sharedFields.topics,
    sharedFields.website,
    sharedFields.featured,
    sharedFields.lastChecked,
    sharedFields.sourceNote,
  ],

  orderings: [{title: 'Name, A–Z', name: 'nameAsc', by: [{field: 'name', direction: 'asc'}]}],

  preview: {
    select: {title: 'name', kind: 'kind', area: 'area', media: 'image'},
    prepare({title, kind, area, media}) {
      const kindTitle = groupKindOptions.find((option) => option.value === kind)?.title
      const areaTitle = areaOptions.find((option) => option.value === area)?.title
      return {title, subtitle: [kindTitle, areaTitle].filter(Boolean).join(' · '), media}
    },
  },
})
