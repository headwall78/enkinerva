import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {structure} from './structure'

export default defineConfig({
  name: 'default',
  title: 'enkinerva',
  projectId: 'v9wr53lp',
  dataset: 'production',
  plugins: [structureTool({structure}), visionTool()],
  schema: {
    types: schemaTypes,
  },
  // Submissions come only from the site's forms, which give them private IDs. One made or
  // duplicated here would get an ordinary ID, and this dataset's ordinary documents are public.
  document: {
    newDocumentOptions: (prev) => prev.filter((item) => item.templateId !== 'submission'),
    actions: (prev, {schemaType}) =>
      schemaType === 'submission' ? prev.filter(({action}) => action !== 'duplicate') : prev,
  },
})
