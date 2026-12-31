"use client"

import * as React from "react"
import Link from "next/link"

import { useLeaveGuard } from "@/providers/unsaved-changes-provider"

type GuardedLinkProps = Omit<
  React.ComponentProps<typeof Link>,
  "href" | "onNavigate"
> & {
  href: string
}

/** `Link` que pede confirmação quando a página aberta tem alterações não salvas. */
export function GuardedLink({ href, ...props }: GuardedLinkProps) {
  const { interceptLink } = useLeaveGuard()

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        if (interceptLink(href)) {
          event.preventDefault()
        }
      }}
    />
  )
}
