import {event} from './documents/event'
import {group} from './documents/group'
import {place} from './documents/place'
import {topic} from './documents/topic'

// Only types in this array exist in the Studio and get deployed.
export const schemaTypes = [event, group, place, topic]
