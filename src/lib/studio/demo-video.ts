// Demo walkthrough video slot (English narration, burned-in subtitles, about 60 s).
// While this is null the landing page shows a
// quiet placeholder (no network request, no external link). To publish the
// video, put the files under public/studio-video/ and set, for example:
//   { src: "/studio-video/walkthrough.mp4", type: "video/mp4", poster: "/studio-video/walkthrough.jpg" }
// Use only a recording of the Studio demo or its Management Console: no client
// data, credentials or real customer names.
export interface DemoVideo {
  src: string;
  type: string;
  poster?: string;
}

export const DEMO_VIDEO: DemoVideo | null = {
  src: "/studio-video/sr-studio-promo-en.mp4",
  type: "video/mp4",
  poster: "/studio-video/sr-studio-promo-en.jpg",
};
