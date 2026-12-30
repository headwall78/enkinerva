import {defineField, defineType} from 'sanity'
import {TagIcon} from '@sanity/icons/Tag'

// Shared tags across types (Webflow, React, motion, accessibility...).
// docs/data-model.md lists an optional `color`; left out until a design uses it.
export const topic = defineType({
  name: 'topic',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      description: 'Topic page URL: /topics/<slug>',
      options: {source: 'name', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      type: 'string',
      description:
        'One line under the topic’s name on its page, and the text search engines show. Hidden when empty.',
      validation: (rule) => rule.max(160).warning('Keep it to one line (160 characters).'),
    }),
  ],
})
