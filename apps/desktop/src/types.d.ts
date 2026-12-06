declare module "wavesurfer.js" {
  export default class WaveSurfer {
    static create(options: any): WaveSurfer;
    on(event: string, cb: (...args: any[]) => void): void;
    playPause(): Promise<void>;
    destroy(): void;
    getDuration(): number;
    seekTo(progress: number): void;
  }
}
