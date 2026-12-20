import {event} from './documents/event'
import {group} from './documents/group'
import {topic} from './documents/topic'

// Only types in this array exist in the Studio and get deployed.
export const schemaTypes = [event, group, topic]
