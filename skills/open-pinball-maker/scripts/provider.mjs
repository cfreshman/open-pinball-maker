import assert from 'node:assert/strict'
export function generator(name){
 const provider=typeof name==='string'?name.trim():''
 const plain=provider.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
 assert(provider&&!/[\r\n\x00]/.test(provider)&&!/(?:^| )(?:no|none|neither|nothing|never|refuse|disabled|omit|without|opt out|skip|disable[ds]?|manual|provided|supplied|decline[ds]?|unavailable|offline|tbd|unknown|pending|default|placeholder|false|null|n a|do not|don t|not now|existing|only use my)(?: |$)/i.test(plain)&&!/^([0-9 ]+|yes|tool|generator|art|later|images?)$/.test(plain),'A maker-selected image generator is required. Pause art and ask. Never substitute.')
 return provider
}
export function checkProvider(meta){
 const name=generator(meta?.choice)
 assert(meta.available===true&&meta.authorized===true,'Confirm actual tool availability and authorized scope before generating art. Ask if blocked.')
 return name
}
