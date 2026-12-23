import { ShowcaseStage } from "../showcase-stage"
import type { ComponentShowcaseProps } from "../registry"
import { Table } from "@/components/ui/table"

const tracks = [
  { title: "Window Seat", artist: "Mira Lane", genre: "Indie", seconds: 185 },
  { title: "Low Tide", artist: "Glass Harbor", genre: "Ambient", seconds: 242 },
  { title: "After Hours", artist: "June Vale", genre: "Jazz", seconds: 217 },
  { title: "Paper Maps", artist: "Cedar Hill", genre: "Folk", seconds: 198 },
  { title: "Blue Static", artist: "Vela North", genre: "Electronic", seconds: 275 },
  { title: "First Light", artist: "Mira Lane", genre: "Indie", seconds: 203 },
]

const total = tracks.reduce((sum, track) => sum + track.seconds, 0)

function formatDuration(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}

export default function TableShowcase({ meta }: ComponentShowcaseProps) {
  return (
    <ShowcaseStage slug={meta.slug}>
      <div className="w-full max-w-xl">
        <Table aria-label="Studio playlist">
          <thead>
            <tr>
              <th scope="col">Track</th>
              <th scope="col">Artist</th>
              <th scope="col">Genre</th>
              <th scope="col" className="text-right">Length</th>
            </tr>
          </thead>
          <tbody>
            {tracks.map(({ title, artist, genre, seconds }) => (
              <tr key={title}>
                <th scope="row">{title}</th>
                <td>{artist}</td>
                <td>{genre}</td>
                <td className="text-right tabular-nums">{formatDuration(seconds)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={3}>Total length</th>
              <td className="text-right tabular-nums">{formatDuration(total)}</td>
            </tr>
          </tfoot>
        </Table>
      </div>
    </ShowcaseStage>
  )
}
