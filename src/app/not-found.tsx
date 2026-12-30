import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ROUTES } from "@/lib/constants"

export const metadata: Metadata = {
  title: "Página não encontrada | SINAN",
}

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-muted/30 px-4 py-10">
      <Image
        className="h-24 w-auto max-w-full object-contain"
        alt="SINAN"
        src="/SINAN.png"
        width={1758}
        height={498}
        priority
      />
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center gap-4 py-4 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Página não encontrada
          </h1>
          <p className="text-sm text-muted-foreground">
            O endereço acessado não existe ou foi alterado.
          </p>
          <Button size="lg" asChild>
            <Link href={ROUTES.home}>Ir para o início</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  )
}
