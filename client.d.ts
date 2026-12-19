import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-connection/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'

/** Required browser services. */
export declare const inject: string[]

/** Registers the Antigravity Settings tab while this client plugin is active. */
export declare function apply(ctx: ClientContext): void
