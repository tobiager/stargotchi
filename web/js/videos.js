// A film for a step, when there is one. The manual shows it above the drawing, and nothing changes for the steps without one.
//   "camera/print": { src: "videos/print.mp4" }     a file of ours, next to this page (its poster: videos/print.webp)
//   "amoled/wake":  { youtube: "VIDEO_ID" }         or one on YouTube, loaded only when somebody presses play
// "any/metal" is for the steps both stars share.
export const VIDEOS = {};
export const videoFor = (version, step) => VIDEOS[`${version}/${step}`] || VIDEOS[`any/${step}`];
