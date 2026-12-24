import {defineField, defineType} from 'sanity'
import {StackIcon} from '@sanity/icons/Stack'

// The tools a site is built with: Webflow, Next.js, Framer, Astro (docs/data-model.md,
// "Taxonomy collections"). A document rather than a fixed list so an editor can add a tool
// without a code change. Companies use it for `siteStack`; Resources will reuse it.
export const stack = defineType({
  name: 'stack',
  title: 'Stack',
  type: 'document',
  icon: StackIcon,
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      description: 'As the tool writes it: "Next.js", "Webflow".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'name', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'website',
      type: 'url',
      description: "The tool's own site.",
    }),
  ],
  orderings: [{title: 'Name, A–Z', name: 'nameAsc', by: [{field: 'name', direction: 'asc'}]}],
})
