import type { FeatureCollection, Feature, Point } from 'geojson'

export interface UsgsMetadata {
  generated: number
  url: string
  title: string
  api: string
  status: number
  count: number
}

export interface UsgsProps {
  mag: number | null
  place: string
  time: number           // epoch ms
  updated: number        // epoch ms
  tz?: number | null
  url: string
  detail: string
  felt?: number | null
  cdi?: number | null
  mmi?: number | null
  alert?: string | null
  status: 'automatic' | 'reviewed' | string
  tsunami: number
  sig: number
  net: string
  code: string
  ids: string
  sources: string
  types: string
  nst?: number | null
  dmin?: number | null
  rms?: number | null
  gap?: number | null
  magType?: string | null
  type: 'earthquake' | string
  title: string
}

export type UsgsFeature = Feature<Point, UsgsProps> & { id: string }

export interface UsgsCollection
  extends FeatureCollection<Point, UsgsProps> {
  metadata: UsgsMetadata
  features: UsgsFeature[]
}