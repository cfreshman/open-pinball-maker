import * as table from './table'
import {nativeAdvance} from './field'
import {FlightRules} from './flight-rules'
import {observatory} from './orbital-hardware'
import {felt,painter} from './paint'
import {marquee} from './attract'

// Every call is a new seat. This module may be imported by several seats at once.
// Constants may be shared. Any stateful objects must be created per call/scene.
export default function createCartridge(){
 return {
    api:1,id:table.slug,title:table.name,table,
    trim:0xff9024,coat:0x342345,
    art:new URL('./assets/print.png',import.meta.url).href,
    credits:new URL('./credits.html',import.meta.url).href,
    byline:'Cyrus Freshman',dataCredit:'Open Cadet data / MIT physics',
    creditLine:'Original Deep Space artwork',
    launchY:1378.311,pullTravel:62,
    createRules:()=>new FlightRules(),advanceBall:nativeAdvance,
    build:observatory,paint:felt,paintFallback:painter,marquee
 }
}
