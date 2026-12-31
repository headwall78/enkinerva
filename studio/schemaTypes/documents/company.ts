import {defineField, defineType} from 'sanity'
import {CaseIcon} from '@sanity/icons/Case'
import {areaOptions, sharedFields, sharedGroups} from '../shared/shared-fields'

// Bay Area companies where design engineering visibly happens (docs/data-model.md, "Company";
// plan docs/plans/2026-12-22-companies.md). Stricter than the other types, because a listing
// reads as an endorsement (docs/scope.md): every company needs at least one public signal and
// a one-line reason it's listed, and the evidence goes in the source note.

export const companyKindOptions = [
  {title: 'Product company', value: 'product'},
  {title: 'Agency or studio', value: 'agency'},
  // The design or marketing team inside a bigger company (Roy, 2026-12-22).
  {title: 'In-house team', value: 'in-house'},
  {title: 'Startup', value: 'startup'},
  {title: 'Nonprofit', value: 'nonprofit'},
]

// A fixed list rather than a Signal document type: the data model made it a collection only
// because Webflow option fields hold one value, and Sanity can store several from a list.
export const companySignalOptions = [
  {title: 'Hires for these roles', value: 'hires'},
  {title: 'Publishes talks or writing', value: 'publishes'},
  {title: 'Open-source design work', value: 'open-source'},
  {title: 'Notable site', value: 'notable-site'},
  {title: 'Hosts or sponsors events', value: 'hosts-events'},
]

export const companySizeOptions = [
  {title: '1–10', value: '1-10'},
  {title: '11–50', value: '11-50'},
  {title: '51–200', value: '51-200'},
  {title: '201–1000', value: '201-1000'},
  {title: '1000+', value: '1000-plus'},
]

export const companyWorkStyleOptions = [
  {title: 'On site', value: 'on-site'},
  {title: 'Hybrid', value: 'hybrid'},
  {title: 'Remote friendly', value: 'remote-friendly'},
]

export const company = defineType({
  name: 'company',
  type: 'document',
  icon: CaseIcon,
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
      options: {list: companyKindOptions},
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'whyListed',
      title: "Why it's listed",
      type: 'string',
      group: 'content',
      description:
        'The one-line reason, shown prominently on the page. Appreciative and factual, from public evidence only.',
      validation: (rule) => [
        rule.required(),
        rule.max(140).warning('Keep it to one line (140 characters).'),
      ],
    }),

    defineField({
      name: 'neighborhood',
      type: 'string',
      group: 'content',
      description: 'Just the neighborhood, e.g. "SoMa" or "Uptown": the city comes from Area. Leave empty if unknown. Shown under the name in lists.',
    }),

    sharedFields.image,
    sharedFields.description,

    defineField({
      name: 'signals',
      type: 'array',
      group: 'details',
      description:
        'The public evidence it belongs here. At least one is required; note where you saw it in the source note.',
      of: [{type: 'string'}],
      options: {list: companySignalOptions, layout: 'grid'},
      validation: (rule) => rule.required().min(1).unique(),
    }),

    defineField({
      name: 'siteStack',
      type: 'array',
      group: 'details',
      description:
        'What their site is built with, from public evidence (page source, job posts, talks). The first one is the tag in lists.',
      of: [{type: 'reference', to: [{type: 'stack'}]}],
      validation: (rule) => rule.unique(),
    }),

    defineField({
      name: 'siteNotes',
      title: 'Site note',
      type: 'string',
      group: 'details',
      description: 'One line on what is notable about their site, e.g. "Scroll-driven case studies".',
    }),

    defineField({
      name: 'size',
      type: 'string',
      group: 'details',
      description: 'Number of people.',
      options: {list: companySizeOptions, layout: 'radio', direction: 'horizontal'},
    }),

    defineField({
      name: 'workStyle',
      type: 'string',
      group: 'details',
      options: {list: companyWorkStyleOptions, layout: 'radio', direction: 'horizontal'},
    }),

    defineField({
      name: 'careersUrl',
      title: 'Careers URL',
      type: 'url',
      group: 'details',
      description: 'Their careers page. The site links out only; it never lists jobs.',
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
      const kindTitle = companyKindOptions.find((option) => option.value === kind)?.title
      const areaTitle = areaOptions.find((option) => option.value === area)?.title
      return {title, subtitle: [kindTitle, neighborhood ?? areaTitle].filter(Boolean).join(' · '), media}
    },
  },
})
