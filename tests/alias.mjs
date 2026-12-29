// 자동 시험에서 '@/...'와 확장자 없는 주소를 읽게 한다
import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'

const root = new URL('../', import.meta.url)
registerHooks({
  resolve(specifier, context, next) {
    const local = specifier.startsWith('@/') ? new URL(specifier.slice(2), root) : /^\.\.?\//.test(specifier) && context.parentURL ? new URL(specifier, context.parentURL) : null
    if (local && existsSync(new URL(`${local.href}.ts`))) return next(`${local.href}.ts`, context)
    return next(specifier, context)
  },
})
