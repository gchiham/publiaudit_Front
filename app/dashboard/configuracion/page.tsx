import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { createServerClient } from '@/lib/supabase-server'
import { TopicsEditor } from '@/components/topics-editor'
import { AdsEditor } from '@/components/ads-editor'

type SearchParams = { [key: string]: string | string[] | undefined }

type SourceConfig = {
  id: string
  name: string
  url: string
  active: boolean
  topics?: { temas?: string[]; excluir?: string[] }
  ads?: { anuncios?: Array<{ id: string; nombre: string; descripcion: string; palabras_clave: string[] }> }
}

async function getSources() {
  try {
    const supabase = createServerClient()
    const { data, error } = await supabase
      .from('sources')
      .select('id,name,url,active,topics,ads')
      .order('name')
    if (error || !data) return []
    return data as SourceConfig[]
  } catch {
    return []
  }
}

function normalizeSelectedSourceId(raw: string | string[] | undefined): string | null {
  if (Array.isArray(raw)) return raw[0] ?? null
  return raw ?? null
}

export default async function ConfiguracionPage({ searchParams }: { searchParams?: SearchParams }) {
  const sources = await getSources()
  const selectedSourceId = normalizeSelectedSourceId(searchParams?.sourceId)
  const source =
    sources.find((s) => s.id === selectedSourceId) ??
    sources.find((s) => s.active) ??
    sources[0] ??
    null

  const activeSourcesCount = sources.filter((s) => s.active).length

  const temas: string[] = source?.topics?.temas ?? []
  const excluir: string[] = source?.topics?.excluir ?? []
  const anuncios = source?.ads?.anuncios ?? []

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Configuración</h1>

      {/* Source selector */}
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="text-base">Fuente a configurar</CardTitle>
          <CardDescription>
            Selecciona la fuente sobre la que quieres editar temas y anuncios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sources.length > 0 ? (
            <form method="get" className="flex items-center gap-2">
              <select
                name="sourceId"
                defaultValue={source?.id}
                className="flex-1 border border-slate-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 bg-white"
              >
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.active ? '• activa' : '• inactiva'}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="px-3 py-2 text-sm rounded-md border border-slate-200 bg-white hover:bg-slate-50"
              >
                Cambiar
              </button>
            </form>
          ) : (
            <p className="text-slate-400 italic text-sm">No hay fuentes disponibles para configurar.</p>
          )}
        </CardContent>
      </Card>

      {/* Source info */}
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="text-base">Fuente monitoreada</CardTitle>
          <CardDescription>
            La fuente de audio/video que el pipeline procesa en cada ejecución.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1 text-sm text-slate-600">
          {source ? (
            <>
              <p>
                <span className="font-medium text-slate-700">Nombre:</span>{' '}
                {source.name}
              </p>
              <p className="break-all">
                <span className="font-medium text-slate-700">URL:</span>{' '}
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {source.url}
                </a>
              </p>
            </>
          ) : (
            <p className="text-slate-400 italic">
              No se pudo cargar la fuente. Verifica las variables de entorno de Supabase.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Topics editor */}
      <div className="max-w-xl">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">Temas</h2>
        {source ? (
          <TopicsEditor
            sourceId={source.id}
            sourceName={source.name}
            activeSourcesCount={activeSourcesCount}
            temas={temas}
            excluir={excluir}
          />
        ) : (
          <p className="text-sm text-slate-400 italic">Selecciona una fuente para editar temas.</p>
        )}
      </div>

      {/* Ads editor */}
      <div className="max-w-xl">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">Anuncios monitoreados</h2>
        {source ? (
          <AdsEditor
            sourceId={source.id}
            sourceName={source.name}
            activeSourcesCount={activeSourcesCount}
            anuncios={anuncios}
          />
        ) : (
          <p className="text-sm text-slate-400 italic">Selecciona una fuente para editar anuncios.</p>
        )}
      </div>

      {/* Static config info */}
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="text-base">Otras configuraciones</CardTitle>
          <CardDescription>
            El resto de variables se configuran directamente en el servidor Python.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-600">
          <p>Variables necesarias en el servidor:</p>
          <pre className="bg-slate-100 rounded p-3 text-xs overflow-auto">{`ALERT_EMAIL=tu@email.com\nRESEND_API_KEY=re_...`}</pre>
          <p>
            Los anuncios/temas que guardes aquí se reflejan en la tabla <code className="bg-slate-100 px-1 rounded">sources</code>.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
