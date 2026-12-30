import {defineArrayMember, defineField, defineType, type ConditionalPropertyCallback} from 'sanity'
import {EnvelopeIcon} from '@sanity/icons/Envelope'

// What visitors send through "Suggest an entry" and "Report a change" (docs/data-model.md,
// "Submission"). Seen only in the Studio; the site never shows one.
//
// Privacy: this dataset is public, so anyone can read an ordinary published document without
// logging in. A document whose ID contains a dot is private, so the site creates every
// submission as "submission.<random>". The Studio can't make IDs like that, so sanity.config.ts
// switches off "Create new" and "Duplicate" for this type: a copy would be public.
//
// liveEdit: there is nothing to publish, so changing the status saves straight away.

export const submissionKinds = [
  {title: 'Event', value: 'event'},
  {title: 'Group', value: 'group'},
  {title: 'Place', value: 'place'},
  {title: 'Company', value: 'company'},
  {title: 'Resource', value: 'resource'},
]

const formOptions = [
  {title: 'Suggestion', value: 'suggestion'},
  {title: 'Report', value: 'report'},
]

const statusOptions = [
  {title: 'New', value: 'new'},
  {title: 'Done', value: 'done'},
  {title: 'Not a fit', value: 'not-a-fit'},
]

const titleOf = (options: {title: string; value: string}[], value?: string) =>
  options.find((option) => option.value === value)?.title

// `hidden` rules: each form shows only its own fields.
const onlySuggestions: ConditionalPropertyCallback = ({document}) => document?.form !== 'suggestion'
const onlyReports: ConditionalPropertyCallback = ({document}) => document?.form !== 'report'
const onlySuggestedEvents: ConditionalPropertyCallback = ({document}) =>
  document?.form !== 'suggestion' || document?.kind !== 'event'

export const submission = defineType({
  name: 'submission',
  title: 'Submission',
  type: 'document',
  icon: EnvelopeIcon,
  liveEdit: true,
  fieldsets: [{name: 'sender', title: 'Sender', description: 'Private. Never shown on the site.'}],
  // Everything except the status is what the visitor sent, so it's read-only.
  fields: [
    defineField({
      name: 'status',
      type: 'string',
      description: 'Done: listed or fixed. Delete a submission to remove the sender’s details.',
      options: {list: statusOptions, layout: 'radio', direction: 'horizontal'},
      initialValue: 'new',
    }),
    defineField({name: 'form', type: 'string', options: {list: formOptions}, readOnly: true}),
    defineField({name: 'submittedAt', title: 'Sent', type: 'datetime', readOnly: true}),
    defineField({
      name: 'kind',
      title: 'What is it?',
      type: 'string',
      options: {list: submissionKinds},
      readOnly: true,
    }),

    // Suggest an entry
    defineField({name: 'name', type: 'string', readOnly: true, hidden: onlySuggestions}),
    defineField({name: 'link', type: 'url', readOnly: true, hidden: onlySuggestions}),
    defineField({
      name: 'startDate',
      title: 'Starts',
      type: 'date',
      readOnly: true,
      hidden: onlySuggestedEvents,
    }),
    defineField({
      name: 'endDate',
      title: 'Ends',
      type: 'date',
      readOnly: true,
      hidden: onlySuggestedEvents,
    }),
    defineField({
      name: 'why',
      title: 'Why does it belong here?',
      type: 'text',
      rows: 4,
      description: 'Raw notes. You write the line that goes on the site.',
      readOnly: true,
      hidden: onlySuggestions,
    }),

    // Report a change
    defineField({
      name: 'entry',
      title: 'Reporting on',
      type: 'reference',
      // Weak: a report never stops you deleting the entry it's about.
      weak: true,
      to: submissionKinds.map(({value}) => ({type: value})),
      readOnly: true,
      hidden: onlyReports,
    }),
    defineField({
      name: 'changed',
      title: 'What’s out of date?',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      options: {
        list: [
          {title: 'Date or time', value: 'date'},
          {title: 'Place', value: 'place'},
          {title: 'Link', value: 'link'},
          {title: 'Price', value: 'price'},
          {title: 'It’s cancelled or closed', value: 'closed'},
          {title: 'Something else', value: 'other'},
        ],
      },
      readOnly: true,
      hidden: onlyReports,
    }),
    defineField({
      name: 'correction',
      title: 'What should it say?',
      type: 'text',
      rows: 4,
      readOnly: true,
      hidden: onlyReports,
    }),
    defineField({
      name: 'source',
      title: 'Where did you see this?',
      type: 'url',
      readOnly: true,
      hidden: onlyReports,
    }),

    // About you (both forms, all optional)
    defineField({
      name: 'senderName',
      title: 'Name',
      type: 'string',
      fieldset: 'sender',
      readOnly: true,
    }),
    defineField({
      name: 'senderEmail',
      title: 'Email',
      type: 'string',
      fieldset: 'sender',
      readOnly: true,
    }),
    defineField({
      name: 'mentionMe',
      title: 'OK to mention by name',
      type: 'boolean',
      description: 'If on, you can put the name in the entry’s “Thanks to” field.',
      fieldset: 'sender',
      readOnly: true,
    }),
  ],

  orderings: [
    {
      title: 'Newest first',
      name: 'submittedAtDesc',
      by: [{field: 'submittedAt', direction: 'desc'}],
    },
  ],

  preview: {
    select: {
      form: 'form',
      kind: 'kind',
      name: 'name',
      entryName: 'entry.name',
      status: 'status',
      submittedAt: 'submittedAt',
    },
    prepare({form, kind, name, entryName, status, submittedAt}) {
      const date = submittedAt
        ? new Date(submittedAt).toLocaleDateString('en-US', {month: 'short', day: 'numeric'})
        : undefined
      return {
        title: (form === 'report' ? entryName : name) ?? 'Untitled',
        subtitle: [
          titleOf(statusOptions, status),
          titleOf(formOptions, form),
          titleOf(submissionKinds, kind),
          date,
        ]
          .filter(Boolean)
          .join(' · '),
      }
    },
  },
})
