import {company} from './documents/company'
import {event} from './documents/event'
import {group} from './documents/group'
import {place} from './documents/place'
import {resource} from './documents/resource'
import {stack} from './documents/stack'
import {submission} from './documents/submission'
import {topic} from './documents/topic'

// Only types in this array exist in the Studio and get deployed.
export const schemaTypes = [event, group, place, company, resource, stack, topic, submission]
