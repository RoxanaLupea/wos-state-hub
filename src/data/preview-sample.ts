// On the preview only, Fortress can show made-up alliances (Roxanne, 8 Dec: "on the preview i need you to allow me to
// see the other views too ... it won't be saved, it's just for my use right on this branch"). While they are shown,
// nothing about forts is written to the database: every fort write checks this first.
export const previewSample = { on: false };

export function refuseWhileSampleShown(): void {
  if (previewSample.on) throw new Error('Made-up alliances are shown on the preview: nothing is saved.');
}
