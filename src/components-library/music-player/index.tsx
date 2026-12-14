import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { MusicPlayer, type MusicTrack } from "@/components/ui/music-player"
import type { ComponentShowcaseProps } from "@/components-library/registry"

const DEMO_TRACKS: MusicTrack[] = [
  {
    id: "all-melody",
    artist: "Nils Frahm",
    music: "All Melody",
    isSong: true,
    albumArt:
      "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/82/4f/16/824f16c4-eea7-71ef-ec3b-6b68ad3be0a0/4050486114421_cover.jpg/600x600bb.jpg",
    audioSrc:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b6/29/a0/b629a033-d7eb-3a64-055e-e4f8e7e59dad/mzaf_6530143410365952848.plus.aac.p.m4a",
  },
  {
    id: "three-drums",
    artist: "Four Tet",
    music: "Three Drums",
    isSong: false,
    albumArt:
      "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/a1/2b/ea/a12bea6c-9215-e75c-f3c8-5e18c35c2207/3663729249081_cover.jpg/600x600bb.jpg",
    audioSrc:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/75/e9/8c/75e98cae-7858-7f96-de48-c7c2ec306a1e/mzaf_15132327003379094535.plus.aac.p.m4a",
  },
  {
    id: "key103",
    artist: "Floating Points",
    music: "Key103",
    isSong: true,
    albumArt:
      "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/9d/a5/3f/9da53f24-8e91-bac8-588a-71fbc033ca45/5054429190212.png/600x600bb.jpg",
    audioSrc:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c7/ec/81/c7ec812c-c423-d3c6-da6d-7a44d752a636/mzaf_16778317279848208519.plus.aac.p.m4a",
  },
]

export default function MusicPlayerShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")

  if (view === "blueprint") {
    return (
      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
        <div className="squircle-corners group flex w-full max-w-md items-center justify-center rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-5 sm:p-8">
          <ComponentBlueprint slug={meta.slug} size="lg" />
        </div>
      </div>
    )
  }

  return (
    <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
      <MusicPlayer tracks={DEMO_TRACKS} />
    </div>
  )
}
