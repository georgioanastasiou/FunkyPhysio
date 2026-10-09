import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'
import { SanityImageSource } from '@sanity/image-url/lib/types/types'

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  useCdn: false,
  apiVersion: '2023-12-16', // Match the version that CLI uses
  token: process.env.SANITY_API_TOKEN,
  // Dev-only: prefer the draft version of a document when one exists (and
  // show draft-only documents that were never published at all). This is
  // what lets a brand-new post reviewed only on localhost stay invisible on
  // the live site — production always queries with the default 'published'
  // perspective, which drafts never satisfy.
  perspective: process.env.NODE_ENV === 'development' ? 'drafts' : 'published',
})

const builder = imageUrlBuilder(client)

export const urlFor = (source: SanityImageSource) => builder.image(source)