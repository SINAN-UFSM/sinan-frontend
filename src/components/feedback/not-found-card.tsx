import { Card, CardContent } from "@/components/ui/card"

type NotFoundCardProps = {
  /** Registro procurado, com artigo: "um paciente". */
  record: string
}

export function NotFoundCard({ record }: NotFoundCardProps) {
  return (
    <Card>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Não localizamos {record} com esse identificador.
        </p>
      </CardContent>
    </Card>
  )
}
